"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { useStore } from "@/lib/store";

const STATUS_LABEL: Record<string, string> = {
  pending: "pending",
  approved: "approved",
  rejected: "rejected",
};

const STATUS_CLASS: Record<string, string> = {
  pending: "amber",
  approved: "",
  rejected: "red",
};

export default function SubmissionsPage() {
  const { state } = useStore();
  const submissions = state.submissions;

  const approved = submissions.filter((s) => s.status === "approved").length;
  const pending = submissions.filter((s) => s.status === "pending").length;
  const rejected = submissions.filter((s) => s.status === "rejected").length;

  return (
    <AppShell breadcrumbs={["Workspace", "My Submissions"]}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.025em", lineHeight: 1.1, marginBottom: 6, fontFamily: "'Inter Tight'" }}>
            My submissions
          </h1>
          <div style={{ fontSize: 13.5, color: "var(--ink-2)" }}>
            {submissions.length} total · {pending} pending · {approved} approved · {rejected} rejected
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14 }}>
        {[
          { label: "Total submitted", value: String(submissions.length), unit: "proofs" },
          { label: "Pending review", value: String(pending), unit: "" },
          { label: "Approved", value: String(approved), unit: "" },
          { label: "Rejected", value: String(rejected), unit: "" },
        ].map((stat) => (
          <div key={stat.label} className="stat-card">
            <div style={{ fontSize: 10.5, fontFamily: "'JetBrains Mono'", color: "var(--ink-2)", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 12 }}>
              {stat.label}
            </div>
            <div style={{ fontFamily: "'Inter Tight'", fontSize: 28, fontWeight: 500, letterSpacing: "-0.022em", display: "flex", alignItems: "baseline", gap: 6 }}>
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

      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">Submission history</div>
          <div style={{ fontSize: 11.5, color: "var(--ink-2)", fontFamily: "'JetBrains Mono'" }}>
            ordered by submission time
          </div>
        </div>

        {submissions.length === 0 ? (
          <div style={{ padding: "48px 20px", textAlign: "center", color: "var(--ink-3)", fontFamily: "'JetBrains Mono'", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase" }}>
            No submissions yet
          </div>
        ) : (
          submissions.map((sub) => {
            const task = state.tasks.find((t) => t.id === sub.taskId);
            const approvedCount = sub.decisions.filter((d) => d.decision === "approved").length;
            const rejectedCount = sub.decisions.filter((d) => d.decision === "rejected").length;

            return (
              <div
                key={sub.id}
                style={{ borderBottom: "1px solid var(--line)", padding: "16px 18px" }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                      <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-3)" }}>
                        #{sub.id}
                      </span>
                      <span className={`pill sm ${STATUS_CLASS[sub.status] || ""}`}>
                        <span className="dot" />
                        {STATUS_LABEL[sub.status] ?? sub.status}
                      </span>
                    </div>
                    <div style={{ fontFamily: "'Inter Tight'", fontSize: 15, fontWeight: 500, marginBottom: 4, letterSpacing: "-0.01em" }}>
                      {task ? (
                        <Link href={`/tasks/${task.id}`} style={{ color: "inherit", textDecoration: "none" }}>
                          {task.title.length > 80 ? task.title.slice(0, 80) + "…" : task.title}
                        </Link>
                      ) : (
                        `Task #${sub.taskId}`
                      )}
                    </div>
                    <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-2)", display: "flex", gap: 14, flexWrap: "wrap" }}>
                      <span>sha256 {sub.proofHash}</span>
                      <span>{sub.attachmentCount} attachment{sub.attachmentCount !== 1 ? "s" : ""}</span>
                      <span>submitted {sub.submittedAt}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexShrink: 0 }}>
                    {approvedCount > 0 && (
                      <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--emerald)" }}>
                        {approvedCount} approved
                      </span>
                    )}
                    {rejectedCount > 0 && (
                      <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "oklch(0.72 0.15 20)" }}>
                        {rejectedCount} rejected
                      </span>
                    )}
                    {task && (
                      <Link
                        href={`/tasks/${task.id}`}
                        style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-2)", textDecoration: "none", border: "1px solid var(--line)", padding: "3px 8px", borderRadius: 5 }}
                      >
                        view task →
                      </Link>
                    )}
                  </div>
                </div>

                {sub.decisions.length > 0 && (
                  <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {sub.decisions.map((d, i) => (
                      <span
                        key={i}
                        style={{
                          fontFamily: "'JetBrains Mono'",
                          fontSize: 10,
                          padding: "2px 8px",
                          borderRadius: 4,
                          border: `1px solid ${d.decision === "approved" ? "oklch(0.6 0.16 155/0.3)" : "oklch(0.6 0.15 20/0.3)"}`,
                          background: d.decision === "approved" ? "oklch(0.55 0.16 155/0.08)" : "oklch(0.55 0.15 20/0.08)",
                          color: d.decision === "approved" ? "var(--emerald)" : "oklch(0.72 0.15 20)",
                        }}
                      >
                        {d.verifier} · {d.decision}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </AppShell>
  );
}
