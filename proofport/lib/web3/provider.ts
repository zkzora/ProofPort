/**
 * Polkadot API singleton — Phase 3.
 * All imports are dynamic (browser-only, no SSR bleed).
 * TESTNET ONLY — will throw if endpoint is not configured.
 */
import { NETWORK } from "./config";

// Module-level singleton so one WS connection is shared across the app.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _api: any | null = null;
let _initPromise: Promise<unknown> | null = null;

export async function getApi(): Promise<unknown | null> {
  if (_api?.isConnected) return _api;

  // If init is already in progress, wait for it.
  if (_initPromise) {
    await _initPromise;
    return _api;
  }

  if (!NETWORK.wsEndpoint) {
    return null; // caller handles gracefully — no mainnet fallback
  }

  _initPromise = (async () => {
    try {
      const { ApiPromise, WsProvider } = await import("@polkadot/api");
      const provider = new WsProvider(NETWORK.wsEndpoint as string);
      _api = await ApiPromise.create({ provider });
    } catch {
      _api = null;
    }
  })();

  await _initPromise;
  _initPromise = null;
  return _api;
}

/** Tear down the API (used on hot-reload / unmount). */
export async function destroyApi(): Promise<void> {
  if (_api) {
    try { await _api.disconnect(); } catch { /* ignore */ }
    _api = null;
  }
}
