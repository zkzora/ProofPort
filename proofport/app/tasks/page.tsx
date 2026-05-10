"use client";

import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { StatsGrid } from "@/components/dashboard/StatsGrid";
import { TaskList } from "@/components/dashboard/TaskList";
import { ActivityLog } from "@/components/shared/ActivityLog";
import { VerifierQueue } from "@/components/dashboard/VerifierQueue";
import { EscrowCard } from "@/components/dashboard/EscrowCard";
import { CreateTaskModal } from "@/components/tasks/CreateTaskModal";
import { useStore } from "@/lib/store";
import { ESCROW_SNAPSHOT, DASHBOARD_STATS } from "@/lib/mock-data";
import { Filter, Plus } from "lucide-react";

export default function TasksPage() {
  const { state, verifierQueue, escrowTotals } = useStore();
  const [createOpen, setCreateOpen] = useState(false);

  const stats = {
    ...DASHBOARD_STATS,
    activeTasks: state.tasks.filter((t) => t.status === "open" || t.status === "submitted" || t.status === "awaiting_quorum").length,
    awaitingVerification: state.tasks.filter((t) => t.status === "submitted" || t.status === "awaiting_quorum").length,
    escrowedPOT: escrowTotals.totalPOT,
  };

  const escrowSnapshot = {
    ...ESCROW_SNAPSHOT,
    totalPOT: escrowTotals.totalPOT,
  };

  const verifierQueueItems = verifierQueue.map((item) => ({
    taskId: item.taskId,
    taskTitle: item.taskTitle,
    submittedAgo: item.submittedAgo,
    detail: item.detail,
    quorum: item.quorum,
  }));

  return (
    <AppShell breadcrumbs={["Workspace", "Tasks", "Open bounties"]}>
      <CreateTaskModal open={createOpen} onClose={() => setCreateOpen(false)} />

      {/* Page head */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.025em", lineHeight: 1.1, marginBottom: 6, fontFamily: "'Inter Tight'" }}>
            Open bounties
          </h1>
          <div style={{ fontSize: 13.5, color: "var(--ink-2)" }}>
            {stats.activeTasks} active task{stats.activeTasks !== 1 ? "s" : ""} · {stats.awaitingVerification} awaiting verification · auto-settling on quorum
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span className="pill muted">
            <span className="dot" />
            All categories
          </span>
          <button className="btn btn-ghost btn-sm" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Filter size={13} />
            Filter
          </button>
          <button
            className="btn btn-primary btn-sm"
            style={{ display: "flex", alignItems: "center", gap: 8 }}
            onClick={() => setCreateOpen(true)}
          >
            <Plus size={13} />
            Create task
          </button>
        </div>
      </div>

      {/* Stats */}
      <StatsGrid stats={stats} />

      {/* Tasks + Activity */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "clamp(300px, 60%, 900px) 1fr",
          gap: 16,
        }}
      >
        <TaskList tasks={state.tasks} />

        <div className="panel">
          <div className="panel-head">
            <div className="panel-title">
              Activity log{" "}
              <span
                className="conn-badge"
                style={{ height: 22, padding: "0 8px", fontSize: 10.5 }}
              >
                <span className="dot" />
                live
              </span>
            </div>
            <div style={{ fontSize: 11.5, color: "var(--ink-2)", fontFamily: "'JetBrains Mono'" }}>
              on-chain · last 24h
            </div>
          </div>
          <div style={{ maxHeight: 720, overflowY: "auto" }}>
            <ActivityLog events={state.events} />
          </div>
        </div>
      </div>

      {/* Verifier queue + Escrow */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "clamp(300px, 60%, 900px) 1fr",
          gap: 16,
        }}
      >
        <VerifierQueue items={verifierQueueItems} />
        <EscrowCard snapshot={escrowSnapshot} />
      </div>
    </AppShell>
  );
}
