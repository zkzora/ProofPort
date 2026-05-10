"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useStore } from "@/lib/store";
import { ActivityLog } from "@/components/shared/ActivityLog";
import { SubmitProofPanel } from "@/components/tasks/SubmitProofPanel";
import { statusLabel, proofTypeLabel } from "@/lib/utils";

interface Props {
  id: string;
}

export function TaskDetailClient({ id }: Props) {
  const { getTask, getSubmissionsForTask, getTaskEvents } = useStore();
  const task = getTask(id);
  const submissions = getSubmissionsForTask(id);
  const taskEvents = getTaskEvents(id);
  const [proofPanelOpen, setProofPanelOpen] = useState(false);

  if (!task) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "var(--ink-3)", fontFamily: "'JetBrains Mono'", fontSize: 12 }}>
        Task not found.
      </div>
    );
  }

  const approvedCount = task.quorum.filter((q) => q.state === "approved").length;

  return (
    <>
      {task.status === "open" || task.status === "resubmitted" ? (
        <SubmitProofPanel
          task={task}
          open={proofPanelOpen}
          onClose={() => setProofPanelOpen(false)}
        />
      ) : null}

      {/* Back + title */}
      <div>
        <Link
          href="/tasks"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontFamily: "'JetBrains Mono'",
            fontSize: 11.5,
            color: "var(--ink-2)",
            textDecoration: "none",
            marginBottom: 16,
            transition: "color 0.15s",
          }}
        >
          <ArrowLeft size={12} />
          Back to tasks
        </Link>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
              <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 12, color: "var(--ink-2)" }}>
                #{task.id}
              </span>
              <span className="pill">
                <span className="dot" />
                {statusLabel(task.status)}
              </span>
              <span className="pill muted">
                <span className="dot" />
                {task.category}
              </span>
              <span className="pill muted">
                <span className="dot" />
                {proofTypeLabel(task.proofType)}
              </span>
            </div>
            <h1 style={{ fontSize: "clamp(22px, 3vw, 30px)", fontWeight: 500, letterSpacing: "-0.025em", lineHeight: 1.2, fontFamily: "'Inter Tight'" }}>
              {task.title}
            </h1>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {(task.status === "open" || task.status === "resubmitted") && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setProofPanelOpen(true)}
              >
                Submit Proof
              </button>
            )}
            {(task.status === "submitted" || task.status === "awaiting_quorum") && (
              <Link href="/verify" className="btn btn-primary btn-sm" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}>
                Review →
              </Link>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr clamp(280px, 30%, 360px)", gap: 16 }}>
        {/* Main column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Description */}
          {task.description && (
            <div className="panel">
              <div className="panel-head">
                <div className="panel-title">Description</div>
              </div>
              <div style={{ padding: "16px 20px", fontSize: 13.5, color: "var(--ink-1)", lineHeight: 1.65 }}>
                {task.description}
              </div>
            </div>
          )}

          {/* Task details */}
          <div className="panel">
            <div className="panel-head">
              <div className="panel-title">Task details</div>
            </div>
            <div style={{ padding: "18px 20px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 32px" }}>
              {[
                { k: "Sponsor", v: task.sponsor },
                { k: "Reward", v: `${task.rewardPOT.toLocaleString()} POT`, ok: true },
                { k: "Deadline", v: task.deadline || "Open" },
                { k: "Verifiers", v: `${task.verifierCount} staked` },
                { k: "Quorum required", v: `${task.quorumRequired} of ${task.verifierCount}` },
                { k: "Created", v: task.createdAt },
                ...(task.manifestHash ? [{ k: "Manifest hash", v: task.manifestHash }] : []),
                ...(task.txHash ? [{ k: "Settlement tx", v: task.txHash, ok: true }] : []),
              ].map((row) => (
                <div key={row.k}>
                  <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-3)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>
                    {row.k}
                  </div>
                  <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 12.5, color: (row as { ok?: boolean }).ok ? "var(--emerald)" : "var(--ink-0)" }}>
                    {row.v}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Requirements */}
          {task.requirements.length > 0 && (
            <div className="panel">
              <div className="panel-head">
                <div className="panel-title">Requirements</div>
              </div>
              <div style={{ padding: "14px 20px 18px", display: "flex", flexDirection: "column", gap: 8 }}>
                {task.requirements.map((req, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 10,
                      fontFamily: "'JetBrains Mono'",
                      fontSize: 12,
                      color: "var(--ink-1)",
                      lineHeight: 1.5,
                    }}
                  >
                    <span style={{ color: "var(--emerald)", flexShrink: 0, marginTop: 1 }}>·</span>
                    {req}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Proof submissions */}
          <div className="panel">
            <div className="panel-head">
              <div className="panel-title">Proof submissions</div>
              <div style={{ fontSize: 11.5, color: "var(--ink-2)", fontFamily: "'JetBrains Mono'" }}>
                {submissions.length} submission{submissions.length !== 1 ? "s" : ""}
              </div>
            </div>

            {submissions.length === 0 ? (
              <div style={{ padding: "32px 20px", textAlign: "center" }}>
                <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--ink-3)", marginBottom: 12 }}>
                  No proof submitted yet
                </div>
                {(task.status === "open" || task.status === "resubmitted") && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => setProofPanelOpen(true)}
                  >
                    Submit Proof →
                  </button>
                )}
              </div>
            ) : (
              <div>
                {submissions.map((sub, i) => (
                  <div
                    key={sub.id}
                    style={{
                      padding: "16px 20px",
                      borderBottom: i < submissions.length - 1 ? "1px solid var(--line)" : "none",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 10 }}>
                      <div>
                        <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 12, color: "var(--ink-0)", marginBottom: 4 }}>
                          {sub.worker}
                        </div>
                        <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-3)" }}>
                          {sub.submittedAt} · {sub.attachmentCount} file{sub.attachmentCount !== 1 ? "s" : ""}
                        </div>
                      </div>
                      <span
                        className="pill"
                        style={sub.status === "approved" ? { color: "var(--emerald)" } : sub.status === "rejected" ? { color: "var(--rose)" } : {}}
                      >
                        <span className="dot" />
                        {sub.status}
                      </span>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <div className="hash-preview">
                        <div className="row">
                          <span>Proof hash</span>
                          <span className="v ok">{sub.proofHash}</span>
                        </div>
                        <div className="row">
                          <span>Metadata hash</span>
                          <span className="v ok">{sub.metadataHash}</span>
                        </div>
                        {sub.proofLink && (
                          <div className="row">
                            <span>Proof link</span>
                            <span className="v" style={{ maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sub.proofLink}</span>
                          </div>
                        )}
                      </div>

                      {sub.metadataNote && (
                        <div style={{ padding: "8px 12px", border: "1px solid var(--line)", borderRadius: 8, fontFamily: "'JetBrains Mono'", fontSize: 11, color: "var(--ink-2)", lineHeight: 1.5 }}>
                          {sub.metadataNote}
                        </div>
                      )}

                      {sub.decisions.length > 0 && (
                        <div style={{ marginTop: 4 }}>
                          {sub.decisions.map((d, j) => (
                            <div
                              key={j}
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                padding: "6px 12px",
                                fontFamily: "'JetBrains Mono'",
                                fontSize: 10.5,
                                color: "var(--ink-2)",
                                borderTop: j === 0 ? "1px solid var(--line)" : "none",
                                marginTop: j === 0 ? 6 : 0,
                              }}
                            >
                              <span>{d.verifier}</span>
                              <span style={{ color: d.decision === "approved" ? "var(--emerald)" : "var(--rose)" }}>
                                {d.decision}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Quorum status */}
          <div className="panel">
            <div className="panel-head">
              <div className="panel-title">Quorum status</div>
              <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 11.5, color: "var(--ink-2)" }}>
                {approvedCount} of {task.quorumRequired} req&apos;d
              </div>
            </div>
            <div style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 8 }}>
              {task.quorum.map((slot, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "8px 12px",
                    border: "1px solid var(--line)",
                    borderRadius: 8,
                    background: "rgba(255,255,255,0.01)",
                  }}
                >
                  <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 11.5, color: "var(--ink-2)" }}>
                    {slot.verifier ?? `verifier.${String(i + 1).padStart(2, "0")}`}
                  </span>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono'",
                      fontSize: 11,
                      color:
                        slot.state === "approved"
                          ? "var(--emerald)"
                          : slot.state === "rejected"
                          ? "var(--rose)"
                          : "var(--ink-3)",
                    }}
                  >
                    {slot.state}
                  </span>
                </div>
              ))}
            </div>
            <div style={{ padding: "0 18px 16px" }}>
              <div className="progress-bar" style={{ width: "100%" }}>
                <div className="fill" style={{ width: `${task.progressPct}%` }} />
              </div>
              <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-2)", marginTop: 8 }}>
                {task.substatus}
              </div>
            </div>
          </div>

          {/* Escrow */}
          <div className="panel">
            <div className="panel-head">
              <div className="panel-title">Escrow</div>
            </div>
            <div style={{ padding: "16px 18px" }}>
              <div style={{ fontFamily: "'Inter Tight'", fontSize: 24, fontWeight: 500, letterSpacing: "-0.02em", marginBottom: 12 }}>
                {task.rewardPOT.toLocaleString()}
                <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 12, color: "var(--ink-2)", marginLeft: 4 }}>
                  POT
                </span>
              </div>
              {[
                { k: "Contract", v: "pp.escrow.v1" },
                { k: "Sponsor", v: task.sponsor },
                { k: "State", v: task.escrowState },
              ].map((row) => (
                <div key={row.k} className="escrow-row">
                  <span className="k">{row.k}</span>
                  <span className="v">{row.v}</span>
                </div>
              ))}
              {task.txHash && (
                <div className="escrow-row">
                  <span className="k">Tx hash</span>
                  <span className="v" style={{ color: "var(--emerald)" }}>{task.txHash}</span>
                </div>
              )}
            </div>
          </div>

          {/* Task activity */}
          {taskEvents.length > 0 && (
            <div className="panel">
              <div className="panel-head">
                <div className="panel-title">Task activity</div>
              </div>
              <ActivityLog events={taskEvents.slice(0, 6)} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
