"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, Loader, ChevronDown, ChevronUp } from "lucide-react";
import { QuorumMini } from "@/components/shared/QuorumMini";
import { useStore } from "@/lib/store";

interface ReviewCardProps {
  taskId: string;
  taskTitle: string;
  submittedAgo: string;
  detail: string;
  quorum: { verifier?: string; state: "pending" | "approved" | "rejected" }[];
  submissionId: string;
}

type CardStep = "idle" | "rejecting" | "submitting" | "done";

export function ReviewCard({
  taskId,
  taskTitle,
  submittedAgo,
  detail,
  quorum,
  submissionId,
}: ReviewCardProps) {
  const { dispatch, getTask } = useStore();
  const [step, setStep] = useState<CardStep>("idle");
  const [decision, setDecision] = useState<"approved" | "rejected" | null>(null);
  const [comment, setComment] = useState("");
  const [expanded, setExpanded] = useState(false);

  const task = getTask(taskId);
  const approvedCount = quorum.filter((s) => s.state === "approved").length;
  const quorumRequired = task?.quorumRequired ?? Math.ceil(quorum.length * 0.6);

  const [proofHash] = useState(() => detail.split("sha256 ")[1]?.split(" ")[0] ?? "—");

  function submit(d: "approved" | "rejected") {
    setDecision(d);
    setStep("submitting");
    setTimeout(() => {
      dispatch({
        type: "VERIFY_PROOF",
        taskId,
        submissionId,
        decision: d,
        verifier: "node.eth",
        comment: d === "rejected" ? comment : undefined,
      });
      setStep("done");
    }, 1100);
  }

  function handleApprove() {
    submit("approved");
  }

  function handleReject() {
    if (step === "idle") {
      setStep("rejecting");
      return;
    }
    if (step === "rejecting") {
      submit("rejected");
    }
  }

  if (step === "done") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{
          border: `1px solid ${decision === "approved" ? "oklch(0.6 0.16 155 / 0.35)" : "oklch(0.6 0.13 20 / 0.35)"}`,
          borderRadius: 12,
          padding: "20px 20px",
          background: decision === "approved"
            ? "oklch(0.55 0.16 155 / 0.05)"
            : "oklch(0.55 0.13 20 / 0.05)",
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            border: `1px solid ${decision === "approved" ? "oklch(0.6 0.16 155 / 0.5)" : "oklch(0.6 0.13 20 / 0.5)"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {decision === "approved"
            ? <Check size={15} style={{ color: "var(--emerald)" }} />
            : <X size={15} style={{ color: "var(--rose)" }} />}
        </div>
        <div>
          <div style={{ fontFamily: "'Inter Tight'", fontSize: 14, fontWeight: 500, color: "var(--ink-0)", marginBottom: 2 }}>
            {decision === "approved" ? "Approved" : "Rejected"} · #{taskId}
          </div>
          <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-2)" }}>
            signed with node.eth · stake recorded on-chain
          </div>
        </div>
      </motion.div>
    );
  }

  if (step === "submitting") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        style={{
          border: "1px solid var(--line)",
          borderRadius: 12,
          padding: "28px 20px",
          background: "rgba(255,255,255,0.012)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        >
          <Loader size={20} style={{ color: "var(--emerald)" }} />
        </motion.div>
        <div style={{ fontFamily: "'Inter Tight'", fontSize: 14, fontWeight: 500, color: "var(--ink-0)" }}>
          Signing {decision === "approved" ? "approval" : "rejection"}…
        </div>
        <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-3)" }}>
          anchoring to Portaldot · #{taskId}
        </div>
      </motion.div>
    );
  }

  return (
    <div
      style={{
        border: "1px solid var(--line)",
        borderRadius: 12,
        background: "rgba(255,255,255,0.012)",
        transition: "border-color 0.15s",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div style={{ padding: "16px 18px 14px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontFamily: "'Inter Tight'", fontSize: 14.5, fontWeight: 500, letterSpacing: "-0.012em", marginBottom: 5, lineHeight: 1.35 }}>
            {taskTitle}
          </div>
          <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-2)" }}>
            {submittedAgo} · {task?.proofType ?? "proof"} · {quorum.filter(s => s.state === "pending").length} verifiers remaining
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <QuorumMini slots={quorum} size="md" />
        </div>
      </div>

      {/* Proof metadata */}
      <div
        style={{
          margin: "0 18px",
          padding: "11px 14px",
          border: "1px solid var(--line)",
          borderRadius: 8,
          background: "rgba(255,255,255,0.01)",
          fontFamily: "'JetBrains Mono'",
          fontSize: 10.5,
          color: "var(--ink-2)",
          display: "flex",
          gap: 20,
          flexWrap: "wrap",
          marginBottom: 14,
        }}
      >
        <span>attachments <span style={{ color: "var(--ink-1)" }}>{detail.match(/^\d+/)?.[0] ?? "—"} files</span></span>
        <span>sha256 <span style={{ color: "var(--ink-1)", fontFamily: "'JetBrains Mono'" }}>{proofHash.slice(0, 16)}…</span></span>
        <span>quorum <span style={{ color: "var(--emerald)" }}>{approvedCount}/{quorumRequired}</span></span>
        {task?.rewardPOT && <span>reward <span style={{ color: "var(--emerald)" }}>{task.rewardPOT.toLocaleString()} POT</span></span>}
      </div>

      {/* Expand / collapse detailed proof */}
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          width: "100%",
          background: "none",
          border: "none",
          borderTop: "1px solid var(--line)",
          cursor: "pointer",
          padding: "9px 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: "'JetBrains Mono'",
          fontSize: 10.5,
          color: "var(--ink-3)",
          transition: "color 0.15s",
        }}
      >
        <span>proof details</span>
        {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { k: "Task", v: `#${taskId}` },
                { k: "Proof hash", v: proofHash },
                { k: "Submitted", v: submittedAgo },
                { k: "Worker", v: "0x9a24…81f4d" },
                { k: "Proof type", v: task?.proofType ?? "—" },
                { k: "Requirements", v: task?.requirements?.length ? `${task.requirements.length} specified` : "—" },
              ].map(row => (
                <div key={row.k} className="hash-preview">
                  <div className="row">
                    <span>{row.k}</span>
                    <span className="v">{row.v}</span>
                  </div>
                </div>
              ))}
              {task?.requirements && task.requirements.length > 0 && (
                <div style={{ marginTop: 4, padding: "10px 14px", border: "1px solid var(--line)", borderRadius: 8, background: "rgba(255,255,255,0.01)" }}>
                  {task.requirements.map((req, i) => (
                    <div key={i} style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-2)", marginBottom: i < task.requirements.length - 1 ? 4 : 0 }}>
                      · {req}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reject reason textarea */}
      <AnimatePresence>
        {step === "rejecting" && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "12px 18px 4px" }}>
              <label style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-2)", textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 6 }}>
                Rejection reason
              </label>
              <textarea
                className="form-textarea"
                placeholder="Describe why the proof is insufficient…"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={2}
                style={{ marginBottom: 0 }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions */}
      <div style={{ padding: "12px 18px 16px", display: "flex", justifyContent: "flex-end", gap: 8 }}>
        {step === "rejecting" && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => { setStep("idle"); setComment(""); }}
          >
            Cancel
          </button>
        )}
        <button
          className="reject-btn"
          onClick={handleReject}
        >
          {step === "rejecting" ? "Confirm reject" : "Reject"}
        </button>
        <button
          className="approve-btn"
          onClick={handleApprove}
        >
          Approve →
        </button>
      </div>
    </div>
  );
}
