"use client";

import { AppShell } from "@/components/layout/AppShell";
import { ActivityLog } from "@/components/shared/ActivityLog";
import { useStore } from "@/lib/store";
import { ESCROW_SNAPSHOT } from "@/lib/mock-data";

export default function TreasuryPage() {
  const { state, escrowTotals } = useStore();

  const releasedEvents = state.events.filter(
    (e) => e.type === "ok" && e.body.includes("Reward released")
  );

  const activeTasks = state.tasks.filter((t) => t.status !== "released" && t.status !== "rejected");

  return (
    <AppShell breadcrumbs={["Workspace", "Treasury"]}>
      {/* Page head */}
      <div>
        <h1 style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.025em", lineHeight: 1.1, marginBottom: 6, fontFamily: "'Inter Tight'" }}>
          Treasury &amp; escrow
        </h1>
        <div style={{ fontSize: 13.5, color: "var(--ink-2)" }}>
          pp.escrow.v1 · Portaldot mainnet · block 18,402,061
        </div>
      </div>

      {/* Main stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
        {[
          { label: "Total escrowed", value: escrowTotals.totalPOT.toLocaleString(), unit: "POT", glow: true },
          { label: "Released 30d", value: `+${(escrowTotals.releasedPOT / 1000).toFixed(1)}K`, unit: "POT", ok: true },
          { label: "Slashed 30d", value: `—${ESCROW_SNAPSHOT.slashed30d}`, unit: "POT" },
          { label: "Median settle", value: ESCROW_SNAPSHOT.medianSettle, unit: "" },
        ].map((stat) => (
          <div key={stat.label} className="stat-card">
            {stat.glow && <div className="stat-bg-glow" />}
            <div style={{ fontSize: 10.5, fontFamily: "'JetBrains Mono'", color: "var(--ink-2)", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 12 }}>
              {stat.label}
            </div>
            <div style={{
              fontFamily: "'Inter Tight'",
              fontSize: 28,
              fontWeight: 500,
              letterSpacing: "-0.022em",
              display: "flex",
              alignItems: "baseline",
              gap: 6,
              color: stat.ok ? "var(--emerald)" : "var(--ink-0)",
            }}>
              {stat.value}
              {stat.unit && (
                <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 12, color: "var(--ink-2)", fontWeight: 400 }}>
                  {stat.unit}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 16 }}>
        {/* Escrow ledger */}
        <div className="panel">
          <div className="panel-head">
            <div className="panel-title">Active escrow positions</div>
            <div style={{ fontSize: 11.5, color: "var(--ink-2)", fontFamily: "'JetBrains Mono'" }}>
              {activeTasks.length} active
            </div>
          </div>
          <div>
            {activeTasks.length === 0 ? (
              <div style={{ padding: "32px 20px", textAlign: "center", color: "var(--ink-3)", fontFamily: "'JetBrains Mono'", fontSize: 11 }}>
                No active escrow positions
              </div>
            ) : (
              activeTasks.map((task) => (
                <div
                  key={task.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr auto auto",
                    gap: 24,
                    alignItems: "center",
                    padding: "14px 18px",
                    borderBottom: "1px solid var(--line)",
                  }}
                >
                  <div>
                    <div style={{ fontFamily: "'Inter Tight'", fontSize: 14, fontWeight: 500, marginBottom: 4 }}>
                      #{task.id} · {task.title.length > 60 ? task.title.slice(0, 60) + "…" : task.title}
                    </div>
                    <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-2)" }}>
                      {task.sponsor} · {task.deadline || "—"}
                    </div>
                  </div>
                  <div style={{ fontFamily: "'Inter Tight'", fontSize: 16, fontWeight: 500, whiteSpace: "nowrap" }}>
                    {task.rewardPOT.toLocaleString()}
                    <span style={{ color: "var(--emerald)", fontSize: 11, fontFamily: "'JetBrains Mono'", marginLeft: 4 }}>
                      POT
                    </span>
                  </div>
                  <span className={`pill sm ${task.status === "awaiting_quorum" ? "" : "amber"}`}>
                    <span className="dot" />
                    {task.status.replace("_", " ")}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right col */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Pending settlement */}
          <div className="panel">
            <div className="panel-head">
              <div className="panel-title">Pending settlement</div>
            </div>
            <div style={{ padding: "16px 18px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: 14,
                  border: "1px solid oklch(0.6 0.16 155 / 0.25)",
                  background: "oklch(0.55 0.16 155 / 0.06)",
                  borderRadius: 10,
                  marginBottom: 14,
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: "var(--emerald)",
                    boxShadow: "0 0 8px var(--emerald-glow)",
                    animation: "blink 1.5s infinite",
                    display: "block",
                    flexShrink: 0,
                  }}
                />
                <div style={{ fontSize: 12.5, color: "var(--ink-1)" }}>
                  <b style={{ color: "var(--ink-0)", fontWeight: 500 }}>
                    #{ESCROW_SNAPSHOT.pendingSettlement.taskId}
                  </b>{" "}
                  settling {ESCROW_SNAPSHOT.pendingSettlement.amount.toLocaleString()} POT
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono'",
                      fontSize: 10.5,
                      color: "var(--ink-2)",
                      display: "block",
                      marginTop: 2,
                    }}
                  >
                    est. {ESCROW_SNAPSHOT.pendingSettlement.eta} · {ESCROW_SNAPSHOT.pendingSettlement.recipient}
                  </span>
                </div>
              </div>

              {[
                { k: "Contract", v: ESCROW_SNAPSHOT.contractId },
                { k: "Network", v: "Portaldot mainnet" },
                { k: "Verifier pool", v: "412 staked nodes" },
              ].map((row) => (
                <div key={row.k} className="escrow-row">
                  <span className="k">{row.k}</span>
                  <span className="v">{row.v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Release history */}
          <div className="panel">
            <div className="panel-head">
              <div className="panel-title">Recent releases</div>
            </div>
            <ActivityLog events={
              releasedEvents.length > 0
                ? releasedEvents.slice(0, 5)
                : state.events.filter((e) => e.type === "ok").slice(0, 3)
            } />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
