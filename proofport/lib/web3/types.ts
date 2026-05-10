/**
 * Web3 / wallet type definitions — Phase 3.
 * Designed to extend cleanly into Phase 4+ contract flows.
 */

/** Browser wallet connection lifecycle. */
export type WalletStatus =
  | "idle"          // Initial — never attempted
  | "connecting"    // Extension permission being requested
  | "no_extension"  // No Polkadot-compatible extension detected
  | "rejected"      // User denied permission
  | "no_accounts"   // Extension approved but wallet has no accounts
  | "connected";    // Account selected and active

/** Testnet RPC / API connection lifecycle. */
export type ChainStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "error";

/** A single injected wallet account. */
export interface WalletAccount {
  address: string;       // SS58 encoded
  name: string;          // Account label from extension
  source: string;        // Extension name (e.g. "talisman", "polkadot-js")
}

/** Full web3 context state. */
export interface Web3State {
  walletStatus: WalletStatus;
  chainStatus: ChainStatus;
  accounts: WalletAccount[];
  activeAccount: WalletAccount | null;
  /** Formatted balance string e.g. "12,840.00" — null while loading or unavailable. */
  balance: string | null;
  balanceLoading: boolean;
  chainError: string | null;
  blockNumber: number | null;
}

/** Actions exposed on the Web3 context. */
export interface Web3Actions {
  connect: () => Promise<void>;
  disconnect: () => void;
  selectAccount: (account: WalletAccount) => void;
}

export type Web3ContextValue = Web3State & Web3Actions;

// ── Scaffolding for Phase 4+ contract flows ──────────────────────────────────

/** Contract address registry — populated in Phase 4. */
export interface ContractAddresses {
  escrowV1?: string;
  verifierRegistry?: string;
}

/** Tx status primitives for Phase 4 write flows. */
export type TxStatus =
  | "idle"
  | "signing"
  | "broadcasting"
  | "in_block"
  | "finalised"
  | "error";
