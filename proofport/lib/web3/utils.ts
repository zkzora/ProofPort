import { NETWORK } from "./config";

/**
 * Format planck units → human-readable POT string.
 * Example: 12840000000000n → "12,840.00"
 */
export function formatPOT(planck: bigint): string {
  const dec = NETWORK.tokenDecimals;
  const divisor = BigInt(10 ** dec);
  const whole = planck / divisor;
  const frac = planck % divisor;
  const fracStr = frac.toString().padStart(dec, "0").slice(0, 2);
  return `${whole.toLocaleString()}.${fracStr}`;
}

/**
 * Shorten a Substrate SS58 address for display.
 * "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY" → "5Grwva…utQY"
 */
export function shortAddr(address: string, start = 6, end = 4): string {
  if (!address || address.length <= start + end + 1) return address;
  return `${address.slice(0, start)}…${address.slice(-end)}`;
}

/**
 * Deterministic avatar gradient derived from an address.
 * Keeps the same emerald-family hue as the design system.
 */
export function addrGradient(address: string): string {
  let h = 5381;
  for (let i = 0; i < address.length; i++) {
    h = (h * 33) ^ address.charCodeAt(i);
  }
  h = Math.abs(h);
  const hue = 140 + (h % 55); // 140-195 — stays in teal/emerald family
  const rot = h % 360;
  return `conic-gradient(from ${rot}deg, oklch(0.70 0.16 ${hue}), oklch(0.45 0.10 ${hue + 30}), oklch(0.60 0.16 ${hue}))`;
}
