"use client";

import Link from "next/link";
import { Bell, Search } from "lucide-react";
import { useWeb3 } from "@/components/providers/Web3Provider";
import { useStore } from "@/lib/store";
import { shortAddr } from "@/lib/web3/utils";

interface Props {
  breadcrumbs: string[];
}

export function AppTopbar({ breadcrumbs }: Props) {
  const { walletStatus, chainStatus, activeAccount } = useWeb3();
  const { state } = useStore();
  const unreadCount = state.events.filter((e) => e.type === "warn" || e.type === "rej").length;

  const badge = (() => {
    if (walletStatus === "connected" && activeAccount) {
      return { dot: "var(--emerald)", shadow: "var(--emerald-glow)", label: `connected · ${shortAddr(activeAccount.address)}` };
    }
    if (walletStatus === "connecting") {
      return { dot: "oklch(0.82 0.13 80)", shadow: "oklch(0.82 0.13 80/0.3)", label: "connecting…" };
    }
    if (chainStatus === "error") {
      return { dot: "oklch(0.72 0.15 20)", shadow: "oklch(0.72 0.15 20/0.3)", label: "chain error" };
    }
    return { dot: "var(--ink-3)", shadow: "transparent", label: "not connected" };
  })();

  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 28px",
        borderBottom: "1px solid var(--line)",
        background: "rgba(7,9,10,0.7)",
        backdropFilter: "blur(10px)",
        position: "sticky",
        top: 0,
        zIndex: 5,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontFamily: "'JetBrains Mono'",
          fontSize: 11.5,
          color: "var(--ink-2)",
        }}
      >
        {breadcrumbs.map((crumb, i) => (
          <span key={crumb} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {i > 0 && <span style={{ color: "var(--ink-3)" }}>/</span>}
            <span style={i === breadcrumbs.length - 1 ? { color: "var(--ink-0)" } : {}}>
              {crumb}
            </span>
          </span>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div className="search-box" style={{ width: 280 }}>
          <Search size={13} style={{ color: "var(--ink-2)", flexShrink: 0 }} />
          <span style={{ flex: 1, color: "var(--ink-2)" }}>
            Search tasks, hashes, verifiers…
          </span>
          <span
            style={{
              fontFamily: "'JetBrains Mono'",
              fontSize: 10,
              color: "var(--ink-3)",
              border: "1px solid var(--line)",
              padding: "1px 5px",
              borderRadius: 4,
            }}
          >
            ⌘K
          </span>
        </div>
        <Link href="/alerts" className="iconbtn" style={{ position: "relative", textDecoration: "none" }}>
          <Bell size={14} style={{ color: "var(--ink-1)" }} />
          {unreadCount > 0 && (
            <span
              style={{
                position: "absolute",
                top: 3,
                right: 3,
                minWidth: 14,
                height: 14,
                borderRadius: 7,
                background: "oklch(0.82 0.13 80)",
                boxShadow: "0 0 6px oklch(0.82 0.13 80 / 0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "'JetBrains Mono'",
                fontSize: 8,
                fontWeight: 700,
                color: "#07090A",
                padding: "0 3px",
                lineHeight: 1,
              }}
            >
              {unreadCount}
            </span>
          )}
        </Link>
        <div className="conn-badge">
          <span
            className="dot"
            style={{
              background: badge.dot,
              boxShadow: `0 0 6px ${badge.shadow}`,
            }}
          />
          {badge.label}
        </div>
      </div>
    </header>
  );
}
