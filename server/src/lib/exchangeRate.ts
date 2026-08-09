/** Live USD→IDR rate with an in-memory cache and a static fallback, so the app
 *  keeps working when the provider is slow, rate-limited, or offline. */

const PROVIDER_URL = "https://open.er-api.com/v6/latest/USD";
const CACHE_TTL_MS = 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 4_000;

/** Used until a live rate arrives, and whenever the provider cannot be reached. */
export const FALLBACK_IDR_PER_USD = 16_000;

export interface Rate {
  idrPerUsd: number;
  source: "live" | "fallback";
  fetchedAt: string;
}

let cached: Rate | null = null;
let inFlight: Promise<Rate> | null = null;

async function fetchRate(): Promise<Rate> {
  const res = await fetch(PROVIDER_URL, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`provider responded ${res.status}`);

  const body = (await res.json()) as { result?: string; rates?: Record<string, number> };
  const idr = body.rates?.IDR;
  if (body.result !== "success" || typeof idr !== "number" || idr <= 0) {
    throw new Error("provider returned no usable IDR rate");
  }

  return { idrPerUsd: idr, source: "live", fetchedAt: new Date().toISOString() };
}

export async function getRate(): Promise<Rate> {
  const fresh =
    cached && Date.now() - Date.parse(cached.fetchedAt) < CACHE_TTL_MS && cached.source === "live";
  if (fresh) return cached!;

  // Collapse concurrent misses into one provider call.
  inFlight ??= fetchRate()
    .then((rate) => {
      cached = rate;
      return rate;
    })
    .catch((err) => {
      const detail = err instanceof Error ? err.message : String(err);
      console.warn(`[rate] live rate unavailable (${detail}) — using fallback`);
      const fallback: Rate = {
        idrPerUsd: cached?.idrPerUsd ?? FALLBACK_IDR_PER_USD,
        source: "fallback",
        fetchedAt: new Date().toISOString(),
      };
      cached = fallback;
      return fallback;
    })
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
}
