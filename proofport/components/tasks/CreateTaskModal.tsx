"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader } from "lucide-react";
import { Modal, ModalHead } from "@/components/shared/Modal";
import { useStore } from "@/lib/store";
import { fakeHash } from "@/lib/utils";
import type { Category, ProofType, Task } from "@/lib/types";

interface Props {
  open: boolean;
  onClose: () => void;
}

type Step = "form" | "submitting" | "success";

const CATEGORY_OPTIONS: { value: Category; label: string }[] = [
  { value: "supply-chain", label: "Supply Chain" },
  { value: "research", label: "Research" },
  { value: "field-ops", label: "Field Ops" },
  { value: "data-labelling", label: "Data Labelling" },
  { value: "infrastructure", label: "Infrastructure" },
  { value: "grant", label: "Grant Milestone" },
];

const PROOF_TYPE_OPTIONS: { value: ProofType; label: string }[] = [
  { value: "photo+geo", label: "Photo + Geo-tag" },
  { value: "csv+signature", label: "CSV + Signature" },
  { value: "github-tag", label: "GitHub Tag" },
  { value: "link+hash", label: "Link + Hash" },
  { value: "sensor-log", label: "Sensor Log" },
  { value: "document+hash", label: "Document + Hash" },
];

const nextId = () =>
  String(4082 + Math.floor(Math.random() * 900));

export function CreateTaskModal({ open, onClose }: Props) {
  const { dispatch } = useStore();
  const [step, setStep] = useState<Step>("form");
  const [newId] = useState(nextId);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("field-ops");
  const [proofType, setProofType] = useState<ProofType>("photo+geo");
  const [rewardPOT, setRewardPOT] = useState("1000");
  const [deadline, setDeadline] = useState("");
  const [verifierCount, setVerifierCount] = useState("3");
  const [requirements, setRequirements] = useState("");

  function handleClose() {
    if (step === "submitting") return;
    setStep("form");
    setTitle("");
    setDescription("");
    setRewardPOT("1000");
    setDeadline("");
    setVerifierCount("3");
    setRequirements("");
    onClose();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStep("submitting");

    setTimeout(() => {
      const count = Number(verifierCount) || 3;
      const quorumRequired = Math.ceil(count * 0.6);
      const reqs = requirements
        .split("\n")
        .map((r) => r.trim())
        .filter(Boolean);

      const task: Task = {
        id: newId,
        title,
        description,
        status: "open",
        category,
        proofType,
        requirements: reqs.length > 0 ? reqs : ["Submit proof per task requirements"],
        sponsor: "0x9a24…81f4d",
        deadline: deadline ? `in ${deadline}` : "open",
        verifierCount: count,
        quorumRequired,
        rewardPOT: Number(rewardPOT) || 1000,
        quorum: Array.from({ length: count }, (_, i) => ({
          verifier: `verifier.${String(i + 1).padStart(2, "0")}`,
          state: "pending" as const,
        })),
        progressPct: 0,
        substatus: "open · accepting workers",
        submissionIds: [],
        escrowState: "locked",
        manifestHash: undefined,
        txHash: undefined,
        createdAt: "just now",
      };

      dispatch({ type: "CREATE_TASK", task });
      setStep("success");
    }, 1200);
  }

  return (
    <Modal open={open} onClose={handleClose} title="Create Task" width={580}>
      <ModalHead
        title="Create bounty task"
        subtitle={`task #${newId} · pp.escrow.v1`}
        onClose={handleClose}
      />

      <AnimatePresence mode="wait">
        {step === "form" && (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
          >
            <div className="modal-body">
              {/* Title */}
              <div className="form-group">
                <label className="form-label" htmlFor="ct-title">Task title</label>
                <input
                  id="ct-title"
                  className="form-input"
                  placeholder="Describe the deliverable clearly and specifically…"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  maxLength={200}
                />
              </div>

              {/* Description */}
              <div className="form-group">
                <label className="form-label" htmlFor="ct-desc">Description</label>
                <textarea
                  id="ct-desc"
                  className="form-textarea"
                  placeholder="Detailed scope, acceptance criteria, field conditions, tools required…"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Category + Proof type */}
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="ct-category">Category</label>
                  <select
                    id="ct-category"
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                  >
                    {CATEGORY_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="ct-proof">Proof type</label>
                  <select
                    id="ct-proof"
                    className="form-select"
                    value={proofType}
                    onChange={(e) => setProofType(e.target.value as ProofType)}
                  >
                    {PROOF_TYPE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Reward + Deadline */}
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="ct-reward">Reward (POT)</label>
                  <input
                    id="ct-reward"
                    type="number"
                    min={1}
                    className="form-input"
                    placeholder="1000"
                    value={rewardPOT}
                    onChange={(e) => setRewardPOT(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="ct-deadline">Deadline</label>
                  <input
                    id="ct-deadline"
                    className="form-input"
                    placeholder="e.g. 7d 12h"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                  />
                </div>
              </div>

              {/* Verifier quorum */}
              <div className="form-group">
                <label className="form-label" htmlFor="ct-verifiers">Verifier count</label>
                <input
                  id="ct-verifiers"
                  type="number"
                  min={1}
                  max={15}
                  className="form-input"
                  value={verifierCount}
                  onChange={(e) => setVerifierCount(e.target.value)}
                />
                <div className="form-hint">
                  Quorum threshold: {Math.ceil((Number(verifierCount) || 3) * 0.6)} of {verifierCount || 3} approvals required to release reward.
                </div>
              </div>

              {/* Requirements */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="ct-reqs">Requirements (one per line)</label>
                <textarea
                  id="ct-reqs"
                  className="form-textarea"
                  placeholder={"Geo-signed photos (EXIF ±6m)\nSigned manifest sha256\n…"}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  rows={3}
                />
              </div>
            </div>

            <div className="modal-foot">
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Lock {rewardPOT ? Number(rewardPOT).toLocaleString() : "—"} POT &amp; create
              </button>
            </div>
          </motion.form>
        )}

        {step === "submitting" && (
          <motion.div
            key="submitting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="success-state"
            style={{ minHeight: 240 }}
          >
            <div className="success-icon">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              >
                <Loader size={22} style={{ color: "var(--emerald)" }} />
              </motion.div>
            </div>
            <div style={{ fontFamily: "'Inter Tight'", fontSize: 16, fontWeight: 500, color: "var(--ink-0)" }}>
              Locking escrow…
            </div>
            <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, color: "var(--ink-3)" }}>
              signing with pp.escrow.v1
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
            style={{ minHeight: 240 }}
          >
            <motion.div
              className="success-icon"
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, duration: 0.4, ease: [0.16, 0.84, 0.32, 1] }}
            >
              <Check size={24} style={{ color: "var(--emerald)" }} />
            </motion.div>
            <div style={{ fontFamily: "'Inter Tight'", fontSize: 17, fontWeight: 500, color: "var(--ink-0)" }}>
              Task created
            </div>
            <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, color: "var(--ink-2)", textAlign: "center", lineHeight: 1.6 }}>
              #{newId} · {Number(rewardPOT).toLocaleString()} POT escrowed
              <br />
              {fakeHash()} · pp.escrow.v1
            </div>
            <button className="btn btn-ghost btn-sm" onClick={handleClose} style={{ marginTop: 8 }}>
              View tasks →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}
