"use client";

import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useEffect,
  useRef,
} from "react";
import type {
  Web3ContextValue,
  Web3State,
  WalletAccount,
  WalletStatus,
  ChainStatus,
} from "@/lib/web3/types";
import { NETWORK } from "@/lib/web3/config";
import { formatPOT } from "@/lib/web3/utils";
import { getApi } from "@/lib/web3/provider";

// ── Reducer ──────────────────────────────────────────────────────────────────

type Action =
  | { type: "SET_WALLET"; status: WalletStatus }
  | { type: "SET_CHAIN"; status: ChainStatus; error?: string | null }
  | { type: "SET_ACCOUNTS"; accounts: WalletAccount[] }
  | { type: "SET_ACTIVE"; account: WalletAccount | null }
  | { type: "SET_BALANCE"; balance: string | null; loading: boolean }
  | { type: "SET_BLOCK"; blockNumber: number }
  | { type: "DISCONNECT" };

const INIT: Web3State = {
  walletStatus: "idle",
  chainStatus: "disconnected",
  accounts: [],
  activeAccount: null,
  balance: null,
  balanceLoading: false,
  chainError: null,
  blockNumber: null,
};

function reducer(s: Web3State, a: Action): Web3State {
  switch (a.type) {
    case "SET_WALLET":  return { ...s, walletStatus: a.status };
    case "SET_CHAIN":   return { ...s, chainStatus: a.status, chainError: a.error ?? null };
    case "SET_ACCOUNTS": return { ...s, accounts: a.accounts };
    case "SET_ACTIVE":  return { ...s, activeAccount: a.account };
    case "SET_BALANCE": return { ...s, balance: a.balance, balanceLoading: a.loading };
    case "SET_BLOCK":   return { ...s, blockNumber: a.blockNumber };
    case "DISCONNECT":  return { ...INIT, chainStatus: s.chainStatus, blockNumber: s.blockNumber };
    default: return s;
  }
}

// ── Context ───────────────────────────────────────────────────────────────────

const Ctx = createContext<Web3ContextValue | null>(null);

const ADDR_KEY = "pp_active_addr";

export function Web3Provider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INIT);
  const unsubRef = useRef<(() => void) | null>(null);

  // ── Initialise chain API in background on mount ───────────────────────────
  useEffect(() => {
    if (!NETWORK.wsEndpoint) {
      dispatch({
        type: "SET_CHAIN",
        status: "error",
        error: "NEXT_PUBLIC_PORTALDOT_WS is not set — chain features disabled",
      });
      return;
    }

    dispatch({ type: "SET_CHAIN", status: "connecting" });

    let cancelled = false;

    getApi().then((api) => {
      if (cancelled) return;
      if (!api) {
        dispatch({
          type: "SET_CHAIN",
          status: "error",
          error: "Could not connect to Portaldot Testnet",
        });
        return;
      }

      dispatch({ type: "SET_CHAIN", status: "connected" });

      // Subscribe to new blocks
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (api as any).rpc.chain
        .subscribeNewHeads((header: { number: { toNumber: () => number } }) => {
          if (!cancelled) {
            dispatch({ type: "SET_BLOCK", blockNumber: header.number.toNumber() });
          }
        })
        .then((unsub: () => void) => {
          unsubRef.current = unsub;
        })
        .catch(() => {});
    });

    return () => {
      cancelled = true;
      unsubRef.current?.();
    };
  }, []);

  // ── Fetch balance when active account changes ─────────────────────────────
  const fetchBalance = useCallback(async (address: string) => {
    dispatch({ type: "SET_BALANCE", balance: null, loading: true });
    try {
      const api = await getApi();
      if (!api) {
        dispatch({ type: "SET_BALANCE", balance: null, loading: false });
        return;
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result: any = await (api as any).query.system.account(address);
      const free: bigint = result.data.free.toBigInt();
      dispatch({ type: "SET_BALANCE", balance: formatPOT(free), loading: false });
    } catch {
      dispatch({ type: "SET_BALANCE", balance: null, loading: false });
    }
  }, []);

  useEffect(() => {
    if (state.activeAccount) {
      fetchBalance(state.activeAccount.address);
    }
  }, [state.activeAccount, fetchBalance]);

  // ── Connect ───────────────────────────────────────────────────────────────
  const connect = useCallback(async () => {
    dispatch({ type: "SET_WALLET", status: "connecting" });
    try {
      // Detect extension presence before requesting permission
      const win = window as unknown as Record<string, unknown>;
      const injectedWeb3 = win.injectedWeb3 as Record<string, unknown> | undefined;
      const hasExtension =
        typeof injectedWeb3 !== "undefined" &&
        Object.keys(injectedWeb3 ?? {}).length > 0;

      const { web3Enable, web3Accounts } = await import(
        "@polkadot/extension-dapp"
      );

      if (!hasExtension) {
        // Give web3Enable a chance anyway (some extensions inject late)
        const exts = await web3Enable("ProofPort");
        if (exts.length === 0) {
          dispatch({ type: "SET_WALLET", status: "no_extension" });
          return;
        }
      } else {
        const exts = await web3Enable("ProofPort");
        if (exts.length === 0) {
          dispatch({ type: "SET_WALLET", status: "rejected" });
          return;
        }
      }

      const injected = await web3Accounts();
      if (injected.length === 0) {
        dispatch({ type: "SET_WALLET", status: "no_accounts" });
        return;
      }

      const accounts: WalletAccount[] = injected.map((a) => ({
        address: a.address,
        name: a.meta.name ?? `Account ${a.address.slice(0, 6)}`,
        source: a.meta.source,
      }));

      dispatch({ type: "SET_ACCOUNTS", accounts });
      dispatch({ type: "SET_WALLET", status: "connected" });

      // Restore previously selected account
      const saved = typeof window !== "undefined"
        ? localStorage.getItem(ADDR_KEY)
        : null;
      const restored = saved
        ? accounts.find((a) => a.address === saved)
        : null;
      const active = restored ?? accounts[0];

      dispatch({ type: "SET_ACTIVE", account: active });
      localStorage.setItem(ADDR_KEY, active.address);
    } catch {
      dispatch({ type: "SET_WALLET", status: "rejected" });
    }
  }, []);

  // ── Disconnect ────────────────────────────────────────────────────────────
  const disconnect = useCallback(() => {
    localStorage.removeItem(ADDR_KEY);
    dispatch({ type: "DISCONNECT" });
  }, []);

  // ── Select account ────────────────────────────────────────────────────────
  const selectAccount = useCallback((account: WalletAccount) => {
    dispatch({ type: "SET_ACTIVE", account });
    localStorage.setItem(ADDR_KEY, account.address);
  }, []);

  return (
    <Ctx.Provider
      value={{ ...state, connect, disconnect, selectAccount }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useWeb3(): Web3ContextValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useWeb3 must be used within Web3Provider");
  return ctx;
}
