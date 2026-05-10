"use client";

import { AppShell } from "@/components/layout/AppShell";
import { useWeb3 } from "@/components/providers/Web3Provider";
import { NETWORK } from "@/lib/web3/config";
import { shortAddr } from "@/lib/web3/utils";

function Row({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 16, padding: "14px 18px", borderBottom: "1px solid var(--line)", alignItems: "center" }}>
      <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 11.5, color: "var(--ink-2)" }}>{label}</div>
      <div>
        <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 12, color: "var(--ink-0)" }}>{value}</div>
        {sub && <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-3)", marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { walletStatus, activeAccount, balance } = useWeb3();

  const connected = walletStatus === "connected" && activeAccount;

  return (
    <AppShell breadcrumbs={["Discover", "Settings"]}>
      <div>
        <h1 style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.025em", lineHeight: 1.1, marginBottom: 6, fontFamily: "'Inter Tight'" }}>
          Settings
        </h1>
        <div style={{ fontSize: 13.5, color: "var(--ink-2)" }}>
          Wallet, network, and application configuration
        </div>
      </div>

      {/* Wallet */}
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">Wallet</div>
          <span className={`pill sm ${connected ? "" : "amber"}`}>
            <span className="dot" />
            {connected ? "connected" : walletStatus}
          </span>
        </div>
        {connected ? (
          <>
            <Row label="Address" value={activeAccount.address} sub={shortAddr(activeAccount.address)} />
            <Row label="Account name" value={activeAccount.name || "—"} />
            <Row label="Extension" value={activeAccount.source} />
            <Row label="Balance" value={balance !== null ? `${balance} POT` : "loading…"} />
          </>
        ) : (
          <div style={{ padding: "24px 18px", color: "var(--ink-3)", fontFamily: "'JetBrains Mono'", fontSize: 11.5 }}>
            No wallet connected. Use the sidebar to connect.
          </div>
        )}
      </div>

      {/* Network */}
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">Network</div>
        </div>
        <Row label="Network name" value={NETWORK.name} />
        <Row label="RPC endpoint" value={NETWORK.wsEndpoint ?? "ws://127.0.0.1:9944"} />
        <Row label="Chain" value="Portaldot" sub="specVersion 1002" />
        <Row label="Contract address" value={process.env.NEXT_PUBLIC_ESCROW_ADDRESS || "—"} sub="NEXT_PUBLIC_ESCROW_ADDRESS — not deployed" />
      </div>

      {/* App */}
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">Application</div>
        </div>
        <Row label="Version" value="v1.4" />
        <Row label="Mode" value="mocked" sub="On-chain integration pending contract deployment" />
        <Row label="Framework" value="Next.js 16.2.5 · React 19" />
        <Row label="Contract language" value="ink! v4.3.0 / v5.0" />
      </div>
    </AppShell>
  );
}
