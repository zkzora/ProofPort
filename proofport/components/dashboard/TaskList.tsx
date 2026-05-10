"use client";

import { useState } from "react";
import Link from "next/link";
import type { Task } from "@/lib/types";
import { statusLabel } from "@/lib/utils";
import { QuorumMini } from "@/components/shared/QuorumMini";

interface Props {
  tasks: Task[];
}

const TABS = ["All", "Sponsoring", "Working", "Verifying"];

function pillClass(task: Task) {
  if (task.status === "submitted" || task.status === "resubmitted") return "amber";
  if (task.status === "open") return "muted";
  return "";
}

export function TaskList({ tasks }: Props) {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="panel" style={{ flex: 1 }}>
      <div className="panel-head">
        <div className="panel-title">Active tasks</div>
        <div className="tabs">
          {TABS.map((t, i) => (
            <button
              key={t}
              className={activeTab === i ? "active" : ""}
              onClick={() => setActiveTab(i)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: 6 }}>
        {tasks.map((task, i) => (
          <Link
            key={task.id}
            href={`/tasks/${task.id}`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <div className={`task-row${i === 0 ? " featured" : ""}`}>
              {/* Left: info */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
                  <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, color: "var(--ink-2)" }}>
                    #{task.id}
                  </span>
                  <span className={`pill sm ${pillClass(task)}`}>
                    <span className="dot" />
                    {statusLabel(task.status)}
                  </span>
                  <span className="pill sm muted">
                    <span className="dot" />
                    {task.category}
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: "'Inter Tight'",
                    fontSize: 15.5,
                    fontWeight: 500,
                    letterSpacing: "-0.012em",
                    marginBottom: 8,
                    lineHeight: 1.3,
                  }}
                >
                  {task.title}
                </div>
                <div style={{ display: "flex", gap: 16, fontFamily: "'JetBrains Mono'", fontSize: 11, color: "var(--ink-2)", flexWrap: "wrap" }}>
                  <span>
                    <span style={{ color: "var(--ink-3)" }}>sponsor</span>&nbsp;{task.sponsor}
                  </span>
                  {task.deadline && (
                    <span>
                      <span style={{ color: "var(--ink-3)" }}>deadline</span>&nbsp;{task.deadline}
                    </span>
                  )}
                  {task.closedAgo && (
                    <span>
                      <span style={{ color: "var(--ink-3)" }}>closed</span>&nbsp;{task.closedAgo}
                    </span>
                  )}
                  <span>
                    <span style={{ color: "var(--ink-3)" }}>verifiers</span>&nbsp;{task.verifierCount} staked
                  </span>
                  {task.manifestHash && (
                    <span>
                      <span style={{ color: "var(--ink-3)" }}>manifest</span>&nbsp;{task.manifestHash}
                    </span>
                  )}
                  {task.slots && (
                    <span>
                      <span style={{ color: "var(--ink-3)" }}>slots</span>&nbsp;{task.slots}
                    </span>
                  )}
                  {task.txHash && (
                    <span>
                      <span style={{ color: "var(--ink-3)" }}>tx</span>&nbsp;{task.txHash}
                    </span>
                  )}
                </div>
              </div>

              {/* Right: reward + quorum */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                <div style={{ fontFamily: "'Inter Tight'", fontSize: 17, fontWeight: 500, letterSpacing: "-0.01em" }}>
                  {task.rewardPOT.toLocaleString()}
                  <span style={{ color: "var(--emerald)", fontSize: 11, fontFamily: "'JetBrains Mono'", marginLeft: 4 }}>
                    POT
                  </span>
                </div>
                <QuorumMini slots={task.quorum} />
                <div className={`progress-bar${task.status === "submitted" || task.status === "resubmitted" || task.status === "open" ? " pending" : ""}`}>
                  <div className="fill" style={{ width: `${task.progressPct}%` }} />
                </div>
                <div
                  style={{
                    fontFamily: "'JetBrains Mono'",
                    fontSize: 10.5,
                    color: task.status === "released" ? "var(--emerald)" : "var(--ink-2)",
                  }}
                >
                  {task.substatus}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
