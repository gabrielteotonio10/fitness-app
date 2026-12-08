"""Packaged-food lookups through Open Food Facts (MX-002).

The app never calls Open Food Facts directly: this module caches answers, keeps us under the
documented limits (15 product reads and 10 searches per minute per IP), sends an identifying
User-Agent, validates every value, and returns records in the shared FoodRecord shape.

Values are never invented. A product without energy, protein, carbohydrate or fat per 100 g is
reported as incomplete instead of being logged with guesses. Energy given only in kJ is converted
to kcal (1 kcal = 4.184 kJ), which is a unit conversion, not an estimate.
"""

from __future__ import annotations

import json
import logging
import re
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import OrderedDict
from collections.abc import Callable
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Any

logger = logging.getLogger("kinelo_api.foods")

BARCODE_RE = re.compile(r"^\d{8,14}$")
OFF_FIELDS = (
    "code,product_name,generic_name,brands,nutriments,serving_size,serving_quantity,"
    "serving_quantity_unit,nutrition_data_per"
)
SEARCH_LANGS = ("en", "pt", "es", "fr", "de", "it")
# ISO 3166-1 alpha-2 codes accepted from the app, mapped to Open Food Facts country tags. An
# allowlist, so user input never reaches the upstream query syntax.
COUNTRY_TAGS = {
    "br": "en:brazil",
    "pt": "en:portugal",
    "es": "en:spain",
    "mx": "en:mexico",
    "ar": "en:argentina",
    "co": "en:colombia",
    "cl": "en:chile",
    "pe": "en:peru",
    "uy": "en:uruguay",
    "us": "en:united-states",
    "ca": "en:canada",
    "gb": "en:united-kingdom",
    "fr": "en:france",
    "de": "en:germany",
    "it": "en:italy",
}
SEARCH_PAGE_SIZE = 30
SEARCH_MAX_ITEMS = 20


def off_fields(lang: str) -> str:
    """Base fields plus the localised name fields for `lang` (validated against SEARCH_LANGS)."""
    if lang == "en" or lang not in SEARCH_LANGS:
        return OFF_FIELDS
    return f"{OFF_FIELDS},product_name_{lang},generic_name_{lang}"


KJ_PER_KCAL = 4.184

# Same bounds as the shared zod schema: a value outside them is a unit bug upstream.
_MAX_PER_100G = {"kcal": 1000.0, "proteinG": 100.0, "carbsG": 100.0, "fatG": 100.0}

Fetcher = Callable[[str], Any]


class UpstreamError(Exception):
    """Open Food Facts failed, timed out, or our own rate limit is exhausted."""


class RateLimiter:
    """Token bucket: `per_minute` requests, refilled continuously. Thread-safe."""

    def __init__(self, per_minute: int, clock: Callable[[], float] = time.monotonic) -> None:
        self.capacity = float(max(1, per_minute))
        self.tokens = self.capacity
        self.rate = self.capacity / 60.0
        self.clock = clock
        self.last = clock()
        self.lock = threading.Lock()

    def try_acquire(self) -> bool:
        with self.lock:
            now = self.clock()
            self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
            self.last = now
            if self.tokens >= 1:
                self.tokens -= 1
                return True
            return False


class TtlCache:
    """Small LRU cache with a time-to-live per entry. Thread-safe."""

    def __init__(
        self, ttl_seconds: float, max_items: int = 2000, clock: Callable[[], float] = time.monotonic
    ) -> None:
        self.ttl = ttl_seconds
        self.max_items = max_items
        self.clock = clock
        self.items: OrderedDict[str, tuple[float, Any]] = OrderedDict()
        self.lock = threading.Lock()

    def get(self, key: str) -> tuple[bool, Any]:
        with self.lock:
            hit = self.items.get(key)
            if hit is None:
                return False, None
            expires, value = hit
            if expires < self.clock():
                del self.items[key]
                return False, None
            self.items.move_to_end(key)
            return True, value

    def set(self, key: str, value: Any) -> None:
        with self.lock:
            self.items[key] = (self.clock() + self.ttl, value)
            self.items.move_to_end(key)
            while len(self.items) > self.max_items:
                self.items.popitem(last=False)


def urllib_fetcher(user_agent: str, timeout: float = 6.0) -> Fetcher:
    """GET a JSON document; 404 returns None, anything else unusual raises UpstreamError."""

    def fetch(url: str) -> Any:
        if not url.startswith("https://"):
            raise UpstreamError("refusing a non-https upstream URL")
        req = urllib.request.Request(  # noqa: S310 (https enforced above)
            url, headers={"User-Agent": user_agent, "Accept": "application/json"}
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as res:  # noqa: S310
                raw = res.read(2_000_000)
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            raise UpstreamError(f"upstream HTTP {e.code}") from e
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            raise UpstreamError("upstream unreachable") from e
        try:
            return json.loads(raw)
        except ValueError as e:
            raise UpstreamError("upstream sent invalid JSON") from e

    return fetch


def _field(body: Any, key: str) -> Any:
    """`body[key]` when body is a JSON object, else None (keeps strict typing at the boundary)."""
    if isinstance(body, dict):
        obj: dict[str, Any] = body  # pyright: ignore[reportUnknownVariableType]
        return obj.get(key)
    return None


def _num(value: Any) -> float | None:
    if isinstance(value, bool):
        return None
    if isinstance(value, int | float):
        v = float(value)
    elif isinstance(value, str):
        try:
            v = float(value.replace(",", "."))
        except ValueError:
            return None
    else:
        return None
    if v != v or v < 0 or v == float("inf"):  # NaN, negative, infinite
        return None
    return v


def _round(v: float, digits: int = 2) -> float:
    return round(v, digits)


def _text(value: Any, limit: int) -> str | None:
    if not isinstance(value, str):
        return None
    cleaned = " ".join(value.split())[:limit]
    return cleaned or None


def normalize_product(product: Any, retrieved_at: str, lang: str = "en") -> dict[str, Any] | None:
    """Map an Open Food Facts product to a FoodRecord dict, or None when core facts are missing.

    The name is the one written in `lang` when the product has it (e.g. `product_name_pt` for a
    Brazilian product), else the product's main name. Values with `nutrition_data_per` "100ml"
    are per 100 ml, so the record's amount unit becomes ml instead of pretending they are grams.
    """
    if not isinstance(product, dict):
        return None
    p: dict[str, Any] = product  # pyright: ignore[reportUnknownVariableType]
    code = str(p.get("code") or "")
    if not BARCODE_RE.match(code):
        return None
    localized = lang != "en" and lang in SEARCH_LANGS
    name = (
        (_text(p.get(f"product_name_{lang}"), 300) if localized else None)
        or _text(p.get("product_name"), 300)
        or (_text(p.get(f"generic_name_{lang}"), 300) if localized else None)
        or _text(p.get("generic_name"), 300)
    )
    if not name:
        return None
    n_raw = p.get("nutriments")
    n: dict[str, Any] = n_raw if isinstance(n_raw, dict) else {}  # pyright: ignore[reportUnknownVariableType]
    kcal = _num(n.get("energy-kcal_100g"))
    if kcal is None:
        kj = _num(n.get("energy-kj_100g"))
        kcal = kj / KJ_PER_KCAL if kj is not None else None
    core = {
        "kcal": kcal,
        "proteinG": _num(n.get("proteins_100g")),
        "carbsG": _num(n.get("carbohydrates_100g")),
        "fatG": _num(n.get("fat_100g")),
    }
    if any(v is None for v in core.values()):
        return None
    per100g: dict[str, float] = {}
    for key, value in core.items():
        assert value is not None  # checked just above  # noqa: S101
        if value > _MAX_PER_100G[key]:
            return None
        per100g[key] = _round(value, 0 if key == "kcal" else 2)
    fiber = _num(n.get("fiber_100g"))
    sugar = _num(n.get("sugars_100g"))
    sodium_g = _num(n.get("sodium_100g"))
    if fiber is not None and fiber <= 100:
        per100g["fiberG"] = _round(fiber)
    if sugar is not None and sugar <= 100:
        per100g["sugarG"] = _round(sugar)
    if sodium_g is not None and sodium_g <= 100:
        per100g["sodiumMg"] = _round(sodium_g * 1000, 0)

    per_ml = p.get("nutrition_data_per") == "100ml"
    amount_unit = "ml" if per_ml else "g"
    portions: list[dict[str, Any]] = []
    serving = _num(p.get("serving_quantity"))
    unit = p.get("serving_quantity_unit")
    # A serving is usable only in the same unit as the per-100 values (no density guesses).
    same_unit = unit == amount_unit or (unit in (None, "") and not per_ml)
    if serving and 0 < serving <= 5000 and same_unit:
        label = _text(p.get("serving_size"), 120) or f"{serving:g} {amount_unit}"
        portions.append({"label": label, "grams": _round(serving, 1)})

    record: dict[str, Any] = {
        "id": f"off:{code}",
        "name": name,
        "barcode": code,
        "state": "packaged",
        "per100g": per100g,
        "portions": portions,
        "source": {
            "kind": "off",
            "dataset": "Open Food Facts",
            "licence": "ODbL-1.0",
            "url": f"https://world.openfoodfacts.org/product/{code}",
            "retrievedAt": retrieved_at,
        },
    }
    if per_ml:
        record["unit"] = "ml"
    brand = _first_brand(p.get("brands"))
    if brand:
        record["brand"] = brand
    return record


def _first_brand(value: Any) -> str | None:
    """Brands come as "A, B" (product API) or ["xx:A", ...] taxonomy tags (search service)."""
    first: Any = None
    if isinstance(value, str):
        first = value.split(",")[0]
    elif isinstance(value, list) and value:
        first = value[0]  # pyright: ignore[reportUnknownVariableType]
    text = _text(first, 200)
    if text and len(text) > 3 and text[2] == ":":
        # Taxonomy tag such as "xx:nature-valley": show it as words.
        text = text[3:].replace("-", " ")
    return text or None


_LUCENE_SPECIAL = re.compile(r'[-+&|!(){}\[\]^"~*?:\\/]')


def plain_query(query: str) -> str:
    """User text as plain words: Lucene operators and field syntax are removed."""
    return " ".join(_LUCENE_SPECIAL.sub(" ", query).split())[:100]


@dataclass
class BarcodeOutcome:
    status: str  # "found" | "not_found" | "incomplete"
    item: dict[str, Any] | None = None


class FoodService:
    def __init__(
        self,
        fetch: Fetcher,
        base_url: str = "https://world.openfoodfacts.org",
        search_url: str = "https://search.openfoodfacts.org",
        product_per_minute: int = 12,
        search_per_minute: int = 8,
        cache_ttl_seconds: float = 24 * 3600,
        today: Callable[[], str] = lambda: datetime.now(UTC).date().isoformat(),
    ) -> None:
        self.fetch = fetch
        self.base_url = base_url.rstrip("/")
        self.search_url = search_url.rstrip("/")
        self.product_limit = RateLimiter(product_per_minute)
        self.search_limit = RateLimiter(search_per_minute)
        self.cache = TtlCache(cache_ttl_seconds)
        self.today = today

    def barcode(self, code: str, lang: str = "en") -> BarcodeOutcome:
        if not BARCODE_RE.match(code):
            return BarcodeOutcome("not_found")
        lang = lang if lang in SEARCH_LANGS else "en"
        key = f"barcode:{lang}:{code}"
        hit, cached = self.cache.get(key)
        if hit:
            return cached
        if not self.product_limit.try_acquire():
            logger.warning("off product rate limit reached")
            raise UpstreamError("rate limited")
        url = f"{self.base_url}/api/v2/product/{code}.json?fields={off_fields(lang)}"
        started = time.monotonic()
        body = self.fetch(url)
        logger.info("off product lookup in %.0f ms", (time.monotonic() - started) * 1000)
        product = _field(body, "product")
        if body is None or not product:
            outcome = BarcodeOutcome("not_found")
        else:
            item = normalize_product(product, self.today(), lang)
            outcome = BarcodeOutcome("found", item) if item else BarcodeOutcome("incomplete")
        self.cache.set(key, outcome)
        return outcome

    def search(
        self, query: str, lang: str = "en", country: str | None = None
    ) -> list[dict[str, Any]]:
        """Products matching `query`, most popular first.

        With a known `country` the search is limited to products sold there (Brazilian products for
        a Brazilian user); when that finds nothing usable, it falls back to the whole database.
        """
        q = plain_query(query)
        if len(q) < 2:
            return []
        lang = lang if lang in SEARCH_LANGS else "en"
        tag = COUNTRY_TAGS.get(country or "")
        if tag:
            items = self._search(q, lang, tag)
            if items:
                return items
        return self._search(q, lang, None)

    def _search(self, q: str, lang: str, country_tag: str | None) -> list[dict[str, Any]]:
        langs = "en" if lang == "en" else f"{lang},en"
        key = f"search:{langs}:{country_tag or '*'}:{q.casefold()}"
        hit, cached = self.cache.get(key)
        if hit:
            return cached
        if not self.search_limit.try_acquire():
            logger.warning("off search rate limit reached")
            raise UpstreamError("rate limited")
        # `q` is plain words (plain_query), so the only field syntax is the allowlisted country.
        full_q = f'{q} countries:"{country_tag}"' if country_tag else q
        params = urllib.parse.urlencode(
            {
                "q": full_q,
                "page_size": SEARCH_PAGE_SIZE,
                "langs": langs,
                "sort_by": "-popularity_key",
                "fields": off_fields(lang),
            }
        )
        started = time.monotonic()
        body = self.fetch(f"{self.search_url}/search?{params}")
        logger.info(
            "off search (%d chars, %s) in %.0f ms",
            len(q),
            country_tag or "world",
            (time.monotonic() - started) * 1000,
        )
        raw = _field(body, "hits")
        products: list[Any] = raw if isinstance(raw, list) else []  # pyright: ignore[reportUnknownVariableType]
        today = self.today()
        items = [r for r in (normalize_product(p, today, lang) for p in products) if r is not None]
        items = items[:SEARCH_MAX_ITEMS]
        self.cache.set(key, items)
        return items
