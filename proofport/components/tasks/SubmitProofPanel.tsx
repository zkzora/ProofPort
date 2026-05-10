"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, FileText, Loader } from "lucide-react";
import { SlidePanel } from "@/components/shared/Modal";
import { useStore } from "@/lib/store";
import { fakeHash, proofTypeLabel } from "@/lib/utils";
import type { Task } from "@/lib/types";

interface Props {
  task: Task;
  open: boolean;
  onClose: () => void;
}

type Step = "form" | "preview" | "submitting" | "success";

export function SubmitProofPanel({ task, open, onClose }: Props) {
  const { dispatch } = useStore();
  const [step, setStep] = useState<Step>("form");
  const [proofLink, setProofLink] = useState("");
  const [metadataNote, setMetadataNote] = useState("");
  const [attachmentCount, setAttachmentCount] = useState(
    task.proofType === "photo+geo" ? 6 : 1
  );
  const [proofHash] = useState(fakeHash);
  const [metadataHash] = useState(fakeHash);

  function handleClose() {
    setStep("form");
    setProofLink("");
    setMetadataNote("");
    onClose();
  }

  function handlePreview(e: React.FormEvent) {
    e.preventDefault();
    setStep("preview");
  }

  function handleSubmit() {
    setStep("submitting");
    setTimeout(() => {
      dispatch({
        type: "SUBMIT_PROOF",
        submission: {
          id: `sub-${task.id}-${Date.now()}`,
          taskId: task.id,
          worker: "0x9a24…81f4d",
          proofHash,
          metadataHash,
          proofLink,
          metadataNote,
          attachmentCount,
          status: "pending",
          submittedAt: "just now",
          decisions: [],
        },
      });
      setStep("success");
    }, 1400);
  }

  const subtitle = `#${task.id} · ${proofTypeLabel(task.proofType)}`;

  return (
    <SlidePanel
      open={open}
      onClose={handleClose}
      title="Submit Proof"
      subtitle={subtitle}
    >
      <AnimatePresence mode="wait">
        {step === "form" && (
          <motion.form
            key="form"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            onSubmit={handlePreview}
          >
            <div className="slide-panel-body">
              {/* Task quick-ref */}
              <div
                style={{
                  padding: "12px 14px",
                  border: "1px solid oklch(0.6 0.16 155 / 0.2)",
                  background: "oklch(0.55 0.16 155 / 0.05)",
                  borderRadius: 10,
                  marginBottom: 20,
                }}
              >
                <div
                  style={{
                    fontFamily: "'Inter Tight'",
                    fontSize: 13.5,
                    fontWeight: 500,
                    lineHeight: 1.35,
                    marginBottom: 6,
                  }}
                >
                  {task.title}
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 16,
                    fontFamily: "'JetBrains Mono'",
                    fontSize: 10.5,
                    color: "var(--ink-2)",
                    flexWrap: "wrap",
                  }}
                >
                  <span>reward <span style={{ color: "var(--emerald)" }}>{task.rewardPOT.toLocaleString()} POT</span></span>
                  <span>sponsor {task.sponsor}</span>
                  <span>deadline {task.deadline || "closed"}</span>
                </div>
              </div>

              {/* Proof type */}
              <div className="form-group">
                <label className="form-label">Proof type</label>
                <div className="proof-type-pill">
                  <FileText size={10} />
                  {proofTypeLabel(task.proofType)}
                </div>
                <div className="form-hint" style={{ marginTop: 8 }}>
                  Required by sponsor for this task.
                </div>
              </div>

              {/* Proof link */}
              <div className="form-group">
                <label className="form-label" htmlFor="proof-link">
                  Proof link / IPFS reference
                </label>
                <input
                  id="proof-link"
                  type="text"
                  className="form-input"
                  placeholder="ipfs://Qm… or https://…"
                  value={proofLink}
                  onChange={(e) => setProofLink(e.target.value)}
                  required
                />
                <div className="form-hint">
                  Public URL or IPFS CID where attachments can be fetched.
                </div>
              </div>

              {/* Attachment count */}
              <div className="form-group">
                <label className="form-label" htmlFor="att-count">
                  Attachment count
                </label>
                <input
                  id="att-count"
                  type="number"
                  min={1}
                  max={50}
                  className="form-input"
                  value={attachmentCount}
                  onChange={(e) =>
                    setAttachmentCount(Number(e.target.value))
                  }
                  required
                />
                <div className="form-hint">
                  Number of files included in the proof bundle.
                </div>
              </div>

              {/* Metadata note */}
              <div className="form-group">
                <label className="form-label" htmlFor="meta-note">
                  Metadata note
                </label>
                <textarea
                  id="meta-note"
                  className="form-textarea"
                  placeholder="Describe what you captured, conditions, tools used, any deviations from requirements…"
                  value={metadataNote}
                  onChange={(e) => setMetadataNote(e.target.value)}
                  rows={4}
                />
                <div className="form-hint">
                  Included in the signed manifest. Visible to verifiers.
                </div>
              </div>

              {/* Worker identity */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Worker identity</label>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 12px",
                    border: "1px solid var(--line)",
                    borderRadius: 9,
                    background: "rgba(255,255,255,0.01)",
                  }}
                >
                  <div
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: "50%",
                      background:
                        "conic-gradient(from 220deg, oklch(0.7 0.16 155), oklch(0.45 0.10 200), oklch(0.6 0.16 155))",
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono'",
                      fontSize: 12,
                      color: "var(--ink-1)",
                    }}
                  >
                    0x9a24…81f4d
                  </span>
                  <span
                    style={{
                      marginLeft: "auto",
                      fontFamily: "'JetBrains Mono'",
                      fontSize: 9.5,
                      color: "var(--ink-3)",
                    }}
                  >
                    Portaldot · mainnet
                  </span>
                </div>
              </div>
            </div>

            <div className="slide-panel-foot">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleClose}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Preview proof →
              </button>
            </div>
          </motion.form>
        )}

        {step === "preview" && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
          >
            <div className="slide-panel-body">
              <div
                style={{
                  marginBottom: 16,
                  fontFamily: "'JetBrains Mono'",
                  fontSize: 10.5,
                  color: "var(--ink-2)",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                }}
              >
                Review before signing
              </div>

              <div className="hash-preview" style={{ marginBottom: 14 }}>
                <div className="row">
                  <span>Proof hash</span>
                  <span className="v ok">{proofHash}</span>
                </div>
                <div className="row">
                  <span>Metadata hash</span>
                  <span className="v ok">{metadataHash}</span>
                </div>
                <div className="row">
                  <span>Attachments</span>
                  <span className="v">{attachmentCount} files</span>
                </div>
                <div className="row">
                  <span>Proof type</span>
                  <span className="v">{proofTypeLabel(task.proofType)}</span>
                </div>
                <div className="row">
                  <span>Worker</span>
                  <span className="v">0x9a24…81f4d</span>
                </div>
              </div>

              {proofLink && (
                <div className="hash-preview" style={{ marginBottom: 14 }}>
                  <div className="row">
                    <span>Proof link</span>
                    <span
                      className="v"
                      style={{
                        maxWidth: 240,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {proofLink}
                    </span>
                  </div>
                </div>
              )}

              {metadataNote && (
                <div
                  style={{
                    padding: "12px 14px",
                    border: "1px solid var(--line)",
                    borderRadius: 10,
                    background: "rgba(255,255,255,0.01)",
                    marginBottom: 14,
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'JetBrains Mono'",
                      fontSize: 10,
                      color: "var(--ink-3)",
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                      marginBottom: 6,
                    }}
                  >
                    Note
                  </div>
                  <div
                    style={{
                      fontSize: 12.5,
                      color: "var(--ink-1)",
                      lineHeight: 1.5,
                    }}
                  >
                    {metadataNote}
                  </div>
                </div>
              )}

              <div
                style={{
                  padding: "12px 14px",
                  border: "1px solid oklch(0.6 0.16 155 / 0.2)",
                  background: "oklch(0.55 0.16 155 / 0.04)",
                  borderRadius: 10,
                  fontSize: 12.5,
                  color: "var(--ink-2)",
                  lineHeight: 1.55,
                }}
              >
                Submitting will sign this manifest with your wallet identity and
                anchor the proof hash on Portaldot. Verifiers will be notified
                automatically.
              </div>
            </div>

            <div className="slide-panel-foot">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setStep("form")}
              >
                ← Edit
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleSubmit}
              >
                Submit proof
              </button>
            </div>
          </motion.div>
        )}

        {step === "submitting" && (
          <motion.div
            key="submitting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="success-state"
          >
            <div className="success-icon">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              >
                <Loader size={22} style={{ color: "var(--emerald)" }} />
              </motion.div>
            </div>
            <div
              style={{
                fontFamily: "'Inter Tight'",
                fontSize: 16,
                fontWeight: 500,
                color: "var(--ink-0)",
              }}
            >
              Signing manifest…
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono'",
                fontSize: 11,
                color: "var(--ink-3)",
              }}
            >
              anchoring proof hash on Portaldot
            </div>
          </motion.div>
        )}

        {step === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, ease: [0.16, 0.84, 0.32, 1] }}
            className="success-state"
          >
            <motion.div
              className="success-icon"
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, duration: 0.4, ease: [0.16, 0.84, 0.32, 1] }}
            >
              <Check size={24} style={{ color: "var(--emerald)" }} />
            </motion.div>
            <div
              style={{
                fontFamily: "'Inter Tight'",
                fontSize: 17,
                fontWeight: 500,
                color: "var(--ink-0)",
              }}
            >
              Proof submitted
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono'",
                fontSize: 11,
                color: "var(--ink-2)",
                textAlign: "center",
                lineHeight: 1.6,
              }}
            >
              {proofHash}
              <br />
              anchored · verifiers notified
            </div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={handleClose}
              style={{ marginTop: 8 }}
            >
              Close
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </SlidePanel>
  );
}
