/**
 * Portaldot Testnet configuration — Phase 3.
 * This is the single source of truth for chain config.
 * TESTNET ONLY. Mainnet is never referenced here.
 */
export const NETWORK = {
  name: "Portaldot Testnet",
  /** Set via NEXT_PUBLIC_PORTALDOT_WS in .env.local */
  wsEndpoint: process.env.NEXT_PUBLIC_PORTALDOT_WS ?? null,
  isTestnet: true,
  ss58Format: 42, // Generic Substrate; update when Portaldot chain spec is finalised
  tokenSymbol: "POT",
  tokenDecimals: 12,
} as const;

export type NetworkConfig = typeof NETWORK;
