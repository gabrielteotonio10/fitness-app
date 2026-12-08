from typing import Any

import pytest
from fastapi.testclient import TestClient

from kinelo_api.foods import (
    FoodService,
    RateLimiter,
    TtlCache,
    UpstreamError,
    normalize_product,
    plain_query,
)
from kinelo_api.main import create_app, get_food_service

TODAY = "2026-12-08"


def product(**overrides: Any) -> dict[str, Any]:
    base: dict[str, Any] = {
        "code": "7891000100103",
        "product_name": "Leite condensado",
        "brands": "Marca A, Grupo B",
        "serving_size": "20 g",
        "serving_quantity": 20,
        "nutriments": {
            "energy-kcal_100g": 321,
            "proteins_100g": 7.5,
            "carbohydrates_100g": 55,
            "fat_100g": 7.8,
            "fiber_100g": 0,
            "sugars_100g": 55,
            "sodium_100g": 0.12,
        },
    }
    base.update(overrides)
    return base


class FakeFetch:
    def __init__(self, responses: dict[str, Any]) -> None:
        self.responses = responses
        self.calls: list[str] = []

    def __call__(self, url: str) -> Any:
        self.calls.append(url)
        for key, value in self.responses.items():
            if key in url:
                if isinstance(value, Exception):
                    raise value
                return value
        return None


def test_normalize_maps_fields_and_units() -> None:
    r = normalize_product(product(), TODAY)
    assert r is not None
    assert r["id"] == "off:7891000100103"
    assert r["brand"] == "Marca A"
    assert r["state"] == "packaged"
    assert r["per100g"] == {
        "kcal": 321,
        "proteinG": 7.5,
        "carbsG": 55,
        "fatG": 7.8,
        "fiberG": 0,
        "sugarG": 55,
        "sodiumMg": 120,
    }
    assert r["portions"] == [{"label": "20 g", "grams": 20}]
    assert r["source"]["retrievedAt"] == TODAY
    assert r["source"]["licence"] == "ODbL-1.0"


def test_normalize_converts_kj_only_energy() -> None:
    n = dict(product()["nutriments"])
    del n["energy-kcal_100g"]
    n["energy-kj_100g"] = 1343
    r = normalize_product(product(nutriments=n), TODAY)
    assert r is not None and r["per100g"]["kcal"] == 321


@pytest.mark.parametrize("missing", ["proteins_100g", "carbohydrates_100g", "fat_100g"])
def test_normalize_refuses_to_guess_missing_core_values(missing: str) -> None:
    n = dict(product()["nutriments"])
    del n[missing]
    assert normalize_product(product(nutriments=n), TODAY) is None


def test_normalize_rejects_impossible_values_and_bad_input() -> None:
    n = dict(product()["nutriments"])
    n["energy-kcal_100g"] = 1343  # kJ written in the kcal field
    assert normalize_product(product(nutriments=n), TODAY) is None
    assert normalize_product(product(code="12ab"), TODAY) is None
    assert normalize_product(product(product_name="", generic_name=None), TODAY) is None
    assert normalize_product("nope", TODAY) is None


def test_serving_in_ml_is_not_treated_as_grams() -> None:
    r = normalize_product(product(serving_quantity_unit="ml"), TODAY)
    assert r is not None and r["portions"] == []


def test_rate_limiter_refills_over_time() -> None:
    now = [0.0]
    lim = RateLimiter(2, clock=lambda: now[0])
    assert lim.try_acquire() and lim.try_acquire()
    assert not lim.try_acquire()
    now[0] = 30.0
    assert lim.try_acquire()


def test_ttl_cache_expires_and_evicts() -> None:
    now = [0.0]
    cache = TtlCache(10, max_items=2, clock=lambda: now[0])
    cache.set("a", 1)
    cache.set("b", 2)
    cache.set("c", 3)
    assert cache.get("a") == (False, None)
    assert cache.get("c") == (True, 3)
    now[0] = 11
    assert cache.get("c") == (False, None)


def service(fetch: FakeFetch, **kw: Any) -> FoodService:
    return FoodService(fetch=fetch, today=lambda: TODAY, **kw)


def test_barcode_found_cached_and_incomplete() -> None:
    fetch = FakeFetch(
        {
            "/product/7891000100103": {"product": product()},
            "/product/12345678": {"product": product(code="12345678", nutriments={})},
        }
    )
    svc = service(fetch)
    assert svc.barcode("7891000100103").status == "found"
    assert svc.barcode("7891000100103").status == "found"
    assert len(fetch.calls) == 1  # second answer came from the cache
    assert svc.barcode("12345678").status == "incomplete"
    assert svc.barcode("99999999").status == "not_found"
    assert svc.barcode("abc").status == "not_found"


def test_rate_limit_raises_instead_of_hammering_upstream() -> None:
    fetch = FakeFetch({"/product/": None})
    svc = service(fetch, product_per_minute=1)
    svc.barcode("11111111")
    with pytest.raises(UpstreamError):
        svc.barcode("22222222")


def test_search_keeps_only_complete_products() -> None:
    fetch = FakeFetch({"q=granola": {"hits": [product(), product(code="12345678", nutriments={})]}})
    items = service(fetch).search("  granola ", "pt")
    assert [i["id"] for i in items] == ["off:7891000100103"]
    assert "page_size=30" in fetch.calls[0]
    assert "sort_by=-popularity_key" in fetch.calls[0]
    assert "langs=pt%2Cen" in fetch.calls[0]
    assert service(fetch).search("g") == []


def test_localised_name_is_preferred() -> None:
    p = product(product_name="Nescau", product_name_pt="Achocolatado em pó Nescau")
    r = normalize_product(p, TODAY, "pt")
    assert r is not None and r["name"] == "Achocolatado em pó Nescau"
    r = normalize_product(p, TODAY, "en")
    assert r is not None and r["name"] == "Nescau"
    # No name in the language: the main name, then the localised generic name.
    r = normalize_product(product(product_name="", generic_name_es="Galletas"), TODAY, "es")
    assert r is not None and r["name"] == "Galletas"
    # An unknown language never selects arbitrary fields.
    r = normalize_product(product(product_name_xx="Other"), TODAY, "xx")
    assert r is not None and r["name"] == "Leite condensado"


def test_values_per_100_ml_keep_their_unit() -> None:
    drink = product(
        nutrition_data_per="100ml",
        serving_size="1 caixinha (200 ml)",
        serving_quantity=200,
        serving_quantity_unit="ml",
    )
    r = normalize_product(drink, TODAY)
    assert r is not None
    assert r["unit"] == "ml"
    assert r["portions"] == [{"label": "1 caixinha (200 ml)", "grams": 200.0}]
    # A serving in grams for a per-100 ml product would need a density: dropped, not guessed.
    r = normalize_product(product(nutrition_data_per="100ml", serving_quantity_unit="g"), TODAY)
    assert r is not None and r["portions"] == []
    # Default stays grams, with no unit field.
    r = normalize_product(product(), TODAY)
    assert r is not None and "unit" not in r


def test_country_search_first_then_world() -> None:
    br = product(code="7891000061190", product_name="Nescau 2.0")
    fetch = FakeFetch({"brazil": {"hits": [br]}, "q=nescau": {"hits": [product()]}})
    items = service(fetch).search("Nescau", "pt", "br")
    assert [i["name"] for i in items] == ["Nescau 2.0"]
    assert len(fetch.calls) == 1
    assert "countries%3A%22en%3Abrazil%22" in fetch.calls[0]
    assert "product_name_pt" in fetch.calls[0]

    # Nothing usable in the country: one more request without the filter.
    fetch = FakeFetch(
        {"brazil": {"hits": [product(code="12345678", nutriments={})]}, "q=": {"hits": [product()]}}
    )
    items = service(fetch).search("granola", "pt", "br")
    assert [i["id"] for i in items] == ["off:7891000100103"]
    assert len(fetch.calls) == 2 and "countries" not in fetch.calls[1]

    # Unknown country codes are ignored instead of reaching the query.
    fetch = FakeFetch({"q=": {"hits": [product()]}})
    service(fetch).search("granola", "pt", "zz")
    assert len(fetch.calls) == 1 and "countries" not in fetch.calls[0]


def test_search_caps_results() -> None:
    hits = [product(code=f"{10000000 + i}") for i in range(30)]
    fetch = FakeFetch({"q=": {"hits": hits}})
    assert len(service(fetch).search("bolacha", "pt")) == 20


def test_barcode_asks_for_the_localised_name() -> None:
    fetch = FakeFetch(
        {"/product/7891000100103": {"product": product(product_name_pt="Leite Moça")}}
    )
    outcome = service(fetch).barcode("7891000100103", "pt")
    assert outcome.item is not None and outcome.item["name"] == "Leite Moça"
    assert "product_name_pt" in fetch.calls[0]


def test_query_syntax_is_neutralised() -> None:
    assert plain_query('brands:"x" OR (granola*)') == "brands x OR granola"


def test_brand_tags_from_search_service() -> None:
    r = normalize_product(product(brands=["xx:KIND", "xx:Other"]), TODAY)
    assert r is not None and r["brand"] == "KIND"
    r = normalize_product(product(brands=["xx:nature-valley"]), TODAY)
    assert r is not None and r["brand"] == "nature valley"


@pytest.fixture
def client() -> TestClient:
    fetch = FakeFetch(
        {
            "/product/7891000100103": {"product": product()},
            "/product/12345678": {"product": product(code="12345678", nutriments={})},
            "/product/87654321": UpstreamError("down"),
            "q=leite": {"hits": [product()]},
        }
    )
    app = create_app()
    app.dependency_overrides[get_food_service] = lambda: service(fetch)
    return TestClient(app)


def test_endpoints(client: TestClient) -> None:
    ok = client.get("/v1/foods/barcode/7891000100103")
    assert ok.status_code == 200
    assert ok.json()["item"]["per100g"]["kcal"] == 321
    assert client.get("/v1/foods/barcode/12345678").status_code == 422
    assert client.get("/v1/foods/barcode/99999999").status_code == 404
    assert client.get("/v1/foods/barcode/12ab").status_code == 422  # path validation
    down = client.get("/v1/foods/barcode/87654321")
    assert down.status_code == 503 and down.headers["retry-after"] == "30"
    found = client.get("/v1/foods/search", params={"q": "leite"})
    assert found.status_code == 200 and len(found.json()["items"]) == 1
    assert client.get("/v1/foods/search", params={"q": "x"}).status_code == 422
    assert client.get("/v1/foods/search", params={"q": "leite", "lang": "xx"}).status_code == 422
    assert client.get("/v1/foods/search", params={"q": "leite", "country": "br"}).status_code == 200
    assert (
        client.get("/v1/foods/search", params={"q": "leite", "country": "BRA"}).status_code == 422
    )
    assert client.get("/v1/foods/barcode/7891000100103", params={"lang": "pt"}).status_code == 200
