"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid, FileText, Shield, Coins, Compass, Bell, Settings,
  ChevronDown, Loader2, AlertCircle, Wallet, LogOut, ExternalLink,
} from "lucide-react";
import { useWeb3 } from "@/components/providers/Web3Provider";
import { useStore } from "@/lib/store";
import { shortAddr, addrGradient } from "@/lib/web3/utils";
import { NETWORK } from "@/lib/web3/config";

const NAV_ITEMS = [
  { label: "Tasks", href: "/tasks", icon: LayoutGrid, count: "42" },
  { label: "My Submissions", href: "/submissions", icon: FileText, count: "7" },
  { label: "Verifier Queue", href: "/verify", icon: Shield, count: "12" },
  { label: "Treasury", href: "/treasury", icon: Coins, count: undefined },
];

const DISCOVER_BASE = [
  { label: "Open Bounties", href: "/tasks", icon: Compass },
  { label: "Alerts", href: "/alerts", icon: Bell },
  { label: "Settings", href: "/settings", icon: Settings },
];

function WalletIdle({ onConnect }: { onConnect: () => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--ink-2)", fontSize: 12, fontFamily: "'JetBrains Mono'" }}>
        <Wallet size={13} style={{ color: "var(--ink-3)" }} />
        No wallet connected
      </div>
      <button
        onClick={onConnect}
        style={{ width: "100%", padding: "7px 12px", borderRadius: 8, background: "linear-gradient(180deg,oklch(0.78 0.16 155) 0%,oklch(0.62 0.16 158) 100%)", border: "none", color: "#051208", fontFamily: "'Inter Tight'", fontSize: 12.5, fontWeight: 600, cursor: "pointer", letterSpacing: "-0.01em", boxShadow: "0 4px 14px -4px oklch(0.7 0.18 155/0.4)" }}
      >
        Connect Wallet
      </button>
      <p style={{ fontSize: 10.5, fontFamily: "'JetBrains Mono'", color: "var(--ink-3)", lineHeight: 1.55, margin: 0 }}>
        Talisman · SubWallet · Polkadot.js
      </p>
    </div>
  );
}

function WalletConnecting() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--ink-2)", fontSize: 12, fontFamily: "'JetBrains Mono'" }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <Loader2 size={13} style={{ color: "var(--emerald)", animation: "spin 1s linear infinite" }} />
      Connecting…
    </div>
  );
}

function WalletError({ status, onRetry }: { status: "no_extension" | "rejected" | "no_accounts"; onRetry: () => void }) {
  const msgs = {
    no_extension: { line: "No wallet extension found", sub: "Install Talisman or SubWallet", href: "https://talisman.xyz" },
    rejected:     { line: "Permission denied", sub: "Allow ProofPort in your wallet", href: null },
    no_accounts:  { line: "No accounts found", sub: "Add an account to your wallet", href: null },
  } as const;
  const m = msgs[status];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7, color: "oklch(0.82 0.13 80)", fontSize: 11.5, fontFamily: "'JetBrains Mono'" }}>
        <AlertCircle size={12} />
        {m.line}
      </div>
      <div style={{ fontSize: 10.5, fontFamily: "'JetBrains Mono'", color: "var(--ink-3)", display: "flex", alignItems: "center", gap: 6 }}>
        {m.sub}
        {m.href && (
          <a href={m.href} target="_blank" rel="noopener noreferrer" style={{ color: "var(--emerald)", display: "inline-flex", alignItems: "center", gap: 2 }}>
            <ExternalLink size={9} />
          </a>
        )}
      </div>
      <button onClick={onRetry} style={{ fontSize: 11, fontFamily: "'JetBrains Mono'", color: "var(--ink-1)", background: "rgba(255,255,255,0.04)", border: "1px solid var(--line)", borderRadius: 6, padding: "5px 10px", cursor: "pointer", textAlign: "center" }}>
        Retry
      </button>
    </div>
  );
}

interface Acct { address: string; name: string; source: string }

function WalletConnected({ account, accounts, balance, balanceLoading, onSelect, onDisconnect }: {
  account: Acct; accounts: Acct[]; balance: string | null; balanceLoading: boolean;
  onSelect: (a: Acct) => void; onDisconnect: () => void;
}) {
  const [open, setOpen] = useState(false);
  const hasMany = accounts.length > 1;
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <div style={{ width: 24, height: 24, borderRadius: "50%", background: addrGradient(account.address), flexShrink: 0 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 11.5, color: "var(--ink-1)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {shortAddr(account.address)}
          </div>
          <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 9.5, color: "var(--emerald)" }}>
            {NETWORK.name}
          </div>
        </div>
        {hasMany && (
          <button onClick={() => setOpen(o => !o)} title="Switch account" style={{ background: "none", border: "none", cursor: "pointer", color: "var(--ink-3)", display: "flex", alignItems: "center", padding: 2 }}>
            <ChevronDown size={12} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
          </button>
        )}
        <button onClick={onDisconnect} title="Disconnect" style={{ background: "none", border: "none", cursor: "pointer", color: "var(--ink-3)", display: "flex", alignItems: "center", padding: 2 }}>
          <LogOut size={11} />
        </button>
      </div>

      {open && hasMany && (
        <div style={{ border: "1px solid var(--line)", borderRadius: 8, overflow: "hidden", marginBottom: 10 }}>
          {accounts.map(a => (
            <button key={a.address} onClick={() => { onSelect(a); setOpen(false); }}
              style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", background: a.address === account.address ? "oklch(0.55 0.16 155/0.10)" : "transparent", border: "none", borderBottom: "1px solid var(--line)", cursor: "pointer", textAlign: "left" }}>
              <div style={{ width: 18, height: 18, borderRadius: "50%", background: addrGradient(a.address), flexShrink: 0 }} />
              <div>
                <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: a.address === account.address ? "var(--ink-0)" : "var(--ink-1)" }}>{a.name}</div>
                <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, color: "var(--ink-3)" }}>{shortAddr(a.address)}</div>
              </div>
              {a.address === account.address && (
                <div style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: "50%", background: "var(--emerald)", boxShadow: "0 0 6px var(--emerald-glow)" }} />
              )}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--ink-2)", fontFamily: "'JetBrains Mono'", marginTop: 2 }}>
        <span>Balance</span>
        <span style={{ color: "var(--ink-0)" }}>
          {balanceLoading ? "loading…" : balance !== null ? `${balance} POT` : "— POT"}
        </span>
      </div>

      <div style={{ marginTop: 8, fontSize: 9.5, fontFamily: "'JetBrains Mono'", color: "var(--ink-3)", textAlign: "right" }}>
        via {account.source}
      </div>
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href;
  const { walletStatus, accounts, activeAccount, balance, balanceLoading, connect, disconnect, selectAccount } = useWeb3();
  const { state } = useStore();

  const alertCount = state.events.filter((e) => e.type === "warn" || e.type === "rej").length;
  const DISCOVER_ITEMS = DISCOVER_BASE.map((item) => ({
    ...item,
    count: item.label === "Alerts" && alertCount > 0 ? String(alertCount) : undefined,
  }));

  return (
    <aside style={{ borderRight: "1px solid var(--line)", background: "var(--bg-side)", padding: "22px 14px 18px", display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh", width: 248, flexShrink: 0, overflowY: "auto" }}>
      <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 8px 18px", borderBottom: "1px solid var(--line)", marginBottom: 18, textDecoration: "none", color: "inherit" }}>
        <div className="brand-mark" />
        <span style={{ fontFamily: "'Inter Tight'", fontWeight: 600, fontSize: 15.5 }}>ProofPort</span>
        <span style={{ marginLeft: "auto", fontSize: 9.5, fontFamily: "'JetBrains Mono'", color: "var(--ink-2)", border: "1px solid var(--line)", padding: "2px 6px", borderRadius: 4 }}>v1.4</span>
      </Link>

      <div style={{ marginBottom: 18 }}>
        <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "var(--ink-3)", letterSpacing: "0.14em", textTransform: "uppercase", padding: "0 10px 8px" }}>Workspace</div>
        {NAV_ITEMS.map(item => (
          <Link key={item.href + item.label} href={item.href} className={`side-link${isActive(item.href) ? " active" : ""}`}>
            <item.icon size={14} style={{ opacity: 0.8 }} />
            {item.label}
            {item.count && <span className="count">{item.count}</span>}
          </Link>
        ))}
      </div>

      <div>
        <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "var(--ink-3)", letterSpacing: "0.14em", textTransform: "uppercase", padding: "0 10px 8px" }}>Discover</div>
        {DISCOVER_ITEMS.map(item => (
          <Link key={item.href + item.label} href={item.href} className={`side-link${isActive(item.href) ? " active" : ""}`}>
            <item.icon size={14} style={{ opacity: 0.8 }} />
            {item.label}
            {item.count && <span className="count">{item.count}</span>}
          </Link>
        ))}
      </div>

      <div style={{ flex: 1 }} />

      <div style={{ border: "1px solid var(--line)", borderRadius: 12, padding: 12, background: "rgba(255,255,255,0.02)" }}>
        {walletStatus === "idle" && <WalletIdle onConnect={connect} />}
        {walletStatus === "connecting" && <WalletConnecting />}
        {(walletStatus === "no_extension" || walletStatus === "rejected" || walletStatus === "no_accounts") && (
          <WalletError status={walletStatus} onRetry={connect} />
        )}
        {walletStatus === "connected" && activeAccount && (
          <WalletConnected account={activeAccount} accounts={accounts} balance={balance} balanceLoading={balanceLoading} onSelect={selectAccount} onDisconnect={disconnect} />
        )}
      </div>
    </aside>
  );
}
