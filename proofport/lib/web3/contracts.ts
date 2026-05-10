/**
 * Contract address configuration — Phase 5 scaffold.
 * Set NEXT_PUBLIC_ESCROW_ADDRESS in .env.local after deploying to Portaldot Testnet.
 * TESTNET ONLY. No mainnet addresses are stored here.
 */
export const CONTRACTS = {
  /**
   * Deployed address of the ImpactEscrow ink! contract on Portaldot Testnet.
   * Example: "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY"
   */
  escrowV1: process.env.NEXT_PUBLIC_ESCROW_ADDRESS ?? null,
} as const;

export type ContractConfig = typeof CONTRACTS;

/** Returns true if the escrow contract address is configured. */
export function isContractReady(): boolean {
  return CONTRACTS.escrowV1 !== null;
}
