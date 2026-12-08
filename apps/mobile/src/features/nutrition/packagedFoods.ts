import { parseBarcodeResponse, parseFoodSearchResponse, type FoodRecord } from "@kinelo/shared";

/**
 * Packaged products (Open Food Facts) go through apps/api, which caches, rate-limits and validates
 * them (MX-002). The app never calls third-party food APIs directly and holds no keys.
 * `EXPO_PUBLIC_API_URL` is the base URL of apps/api, e.g. http://localhost:8000.
 */
const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/+$/, "");
const TIMEOUT_MS = 8000;
const SEARCH_LANGS = new Set(["en", "pt", "es", "fr", "de", "it"]);

export function packagedFoodsConfigured(): boolean {
  return /^https?:\/\//.test(API_URL);
}

export class PackagedFoodsError extends Error {
  constructor(readonly reason: "unconfigured" | "network" | "invalid_response" | "server") {
    super(reason);
  }
}

async function getJson(path: string, signal?: AbortSignal): Promise<{ status: number; body: unknown }> {
  if (!packagedFoodsConfigured()) throw new PackagedFoodsError("unconfigured");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener("abort", onAbort);
  try {
    const res = await fetch(`${API_URL}${path}`, { signal: controller.signal, headers: { Accept: "application/json" } });
    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }
    return { status: res.status, body };
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new PackagedFoodsError("network");
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

/** Searches packaged products by name. Records that fail validation are dropped, not shown. */
export async function searchPackagedFoods(query: string, locale: string, signal?: AbortSignal): Promise<FoodRecord[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const lang = SEARCH_LANGS.has(locale.slice(0, 2)) ? locale.slice(0, 2) : "en";
  const { status, body } = await getJson(`/v1/foods/search?q=${encodeURIComponent(q.slice(0, 100))}&lang=${lang}`, signal);
  if (status !== 200) throw new PackagedFoodsError("server");
  const items = parseFoodSearchResponse(body);
  if (!items) throw new PackagedFoodsError("invalid_response");
  return items;
}

export type BarcodeResult = { kind: "found"; food: FoodRecord } | { kind: "not_found" } | { kind: "incomplete" };

export function isBarcode(code: string): boolean {
  return /^\d{8,14}$/.test(code);
}

/** Looks a barcode up; "incomplete" means the product exists but lacks core nutrition facts. */
export async function lookupBarcode(code: string, signal?: AbortSignal): Promise<BarcodeResult> {
  if (!isBarcode(code)) return { kind: "not_found" };
  const { status, body } = await getJson(`/v1/foods/barcode/${code}`, signal);
  if (status === 404) return { kind: "not_found" };
  if (status === 422) return { kind: "incomplete" };
  if (status !== 200) throw new PackagedFoodsError("server");
  const food = parseBarcodeResponse(body);
  if (!food) throw new PackagedFoodsError("invalid_response");
  return { kind: "found", food };
}
