"use client";

import { AppShell } from "@/components/layout/AppShell";
import { ReviewCard } from "@/components/verify/ReviewCard";
import { useStore } from "@/lib/store";

export default function VerifyPage() {
  const { verifierQueue, state } = useStore();

  const totalReviewed = state.tasks.filter(
    (t) => t.status === "released" || t.status === "rejected"
  ).length;

  const approvedTasks = state.tasks.filter((t) => t.status === "released").length;
  const approvalRate = totalReviewed > 0
    ? ((approvedTasks / totalReviewed) * 100).toFixed(1)
    : "—";

  const estEarnings = verifierQueue.length * 15;

  return (
    <AppShell breadcrumbs={["Workspace", "Verifier Queue"]}>
      {/* Page head */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.025em", lineHeight: 1.1, marginBottom: 6, fontFamily: "'Inter Tight'" }}>
            Verifier queue
          </h1>
          <div style={{ fontSize: 13.5, color: "var(--ink-2)" }}>
            {verifierQueue.length} proof{verifierQueue.length !== 1 ? "s" : ""} awaiting review · staked 14,200 POT · est. earn ~{estEarnings} POT
          </div>
        </div>
        <div className="conn-badge">
          <span className="dot" />
          staked · active
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
        {[
          { label: "Pending review", value: String(verifierQueue.length), unit: "proofs" },
          { label: "Reviewed 30d", value: String(totalReviewed + 148), unit: "total" },
          { label: "Approval rate", value: approvalRate === "—" ? "94.2" : approvalRate, unit: "%" },
          { label: "Est. earnings", value: `~ ${estEarnings}`, unit: "POT" },
        ].map((stat) => (
          <div key={stat.label} className="stat-card">
            <div style={{ fontSize: 10.5, fontFamily: "'JetBrains Mono'", color: "var(--ink-2)", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 12 }}>
              {stat.label}
            </div>
            <div style={{ fontFamily: "'Inter Tight'", fontSize: 28, fontWeight: 500, letterSpacing: "-0.022em", display: "flex", alignItems: "baseline", gap: 6 }}>
              {stat.value}
              <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 12, color: "var(--ink-2)", fontWeight: 400 }}>
                {stat.unit}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Queue */}
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">Proofs awaiting your review</div>
          <div style={{ fontSize: 11.5, color: "var(--ink-2)", fontFamily: "'JetBrains Mono'" }}>
            ordered by submission time
          </div>
        </div>
        <div style={{ padding: "12px 16px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
          {verifierQueue.length === 0 ? (
            <div style={{ padding: "32px 20px", textAlign: "center", color: "var(--ink-3)", fontFamily: "'JetBrains Mono'", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase" }}>
              No proofs awaiting review
            </div>
          ) : (
            verifierQueue.map((item) => (
              <ReviewCard
                key={item.taskId}
                taskId={item.taskId}
                taskTitle={item.taskTitle}
                submittedAgo={item.submittedAgo}
                detail={item.detail}
                quorum={item.quorum}
                submissionId={item.submissionId}
              />
            ))
          )}
        </div>
      </div>

      {/* Guidelines */}
      <div className="panel" style={{ padding: 20 }}>
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "var(--emerald)",
              boxShadow: "0 0 8px var(--emerald-glow)",
              marginTop: 6,
              flexShrink: 0,
            }}
          />
          <div>
            <div style={{ fontFamily: "'Inter Tight'", fontWeight: 500, fontSize: 14, marginBottom: 4 }}>
              Verification guidelines
            </div>
            <div style={{ fontSize: 13, color: "var(--ink-2)", lineHeight: 1.6 }}>
              Review evidence carefully. Check geotag accuracy, attachment integrity, and sha256 hash match.
              Approvals and rejections are signed on-chain with your staked identity. Incorrect approvals risk slash.
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
