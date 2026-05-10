"use client";

import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
} from "react";
import type { AppState, AppAction, Task, Submission } from "./types";
import { SEED_TASKS, SEED_SUBMISSIONS, SEED_EVENTS } from "./seed-data";
import { fakeHash, fakeTx, derivedSubstatus } from "./utils";

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SUBMIT_PROOF": {
      const sub = action.submission;
      const tasks = state.tasks.map((t) => {
        if (t.id !== sub.taskId) return t;
        const newStatus: import("./types").TaskStatus = t.status === "resubmitted" ? "resubmitted" : "submitted";
        return {
          ...t,
          status: newStatus,
          substatus: "awaiting reviewers",
          manifestHash: sub.proofHash,
          submissionIds: [...t.submissionIds, sub.id],
        };
      });

      const newEvent = {
        id: `ev-${Date.now()}`,
        type: "neutral" as const,
        taskId: sub.taskId,
        actor: sub.worker,
        body: `Worker <b>${sub.worker}</b> submitted ${sub.attachmentCount} attachment${sub.attachmentCount !== 1 ? "s" : ""} on <b>#${sub.taskId}</b>`,
        hash: `sha256 ${sub.proofHash} · manifest signed`,
        timestamp: "just now",
      };

      return {
        ...state,
        tasks,
        submissions: [...state.submissions, sub],
        events: [newEvent, ...state.events],
      };
    }

    case "VERIFY_PROOF": {
      const { taskId, decision, verifier, comment } = action;

      const tasks = state.tasks.map((t) => {
        if (t.id !== taskId) return t;

        // Update first pending quorum slot
        let slotFilled = false;
        const newQuorum = t.quorum.map((slot) => {
          if (slot.state === "pending" && !slotFilled) {
            slotFilled = true;
            return { ...slot, verifier, state: decision };
          }
          return slot;
        });

        const approvedCount = newQuorum.filter((s) => s.state === "approved").length;
        const rejectedCount = newQuorum.filter((s) => s.state === "rejected").length;
        const pendingCount = newQuorum.filter((s) => s.state === "pending").length;
        const total = newQuorum.length;

        // Check release condition
        const quorumMet = approvedCount >= t.quorumRequired;
        // Check hard rejection (majority rejected)
        const hardRejected = rejectedCount > total - t.quorumRequired;

        let newStatus = t.status;
        let newTxHash = t.txHash;
        let newEscrowState = t.escrowState;

        if (quorumMet) {
          newStatus = "released";
          newTxHash = fakeTx();
          newEscrowState = "released";
        } else if (hardRejected) {
          newStatus = "rejected";
          newEscrowState = "locked";
        } else if (pendingCount === 0 && !quorumMet) {
          newStatus = "rejected";
        } else if (approvedCount > 0) {
          newStatus = "awaiting_quorum";
        }

        const progressPct = quorumMet
          ? 100
          : Math.round((approvedCount / t.quorumRequired) * 100);

        return {
          ...t,
          quorum: newQuorum,
          progressPct,
          status: newStatus,
          txHash: newTxHash,
          escrowState: newEscrowState,
          substatus: derivedSubstatus(
            newStatus,
            approvedCount,
            total,
            newTxHash
          ),
        };
      });

      // Update submission decisions
      const submissions = state.submissions.map((s) => {
        if (s.taskId !== taskId) return s;
        const newDecision = {
          verifier,
          decision,
          comment,
          timestamp: "just now",
        };
        return { ...s, decisions: [...s.decisions, newDecision] };
      });

      const task = tasks.find((t) => t.id === taskId);
      const approvedCount = task
        ? task.quorum.filter((s) => s.state === "approved").length
        : 0;

      const verifyEvent = {
        id: `ev-${Date.now()}`,
        type: decision === "approved" ? ("ok" as const) : ("rej" as const),
        taskId,
        actor: verifier,
        body:
          decision === "approved"
            ? `Verifier <b>${verifier}</b> approved proof on <b>#${taskId}</b>`
            : `Verifier <b>${verifier}</b> rejected proof on <b>#${taskId}</b>`,
        hash:
          decision === "approved"
            ? `sig ${fakeHash()} · stake ${(Math.floor(Math.random() * 15) + 10) * 1000} POT`
            : comment
            ? `reason · ${comment}`
            : "reason · insufficient evidence",
        timestamp: "just now",
      };

      const extraEvents: typeof verifyEvent[] = [];

      if (task?.status === "released") {
        extraEvents.push({
          id: `ev-${Date.now() + 1}`,
          type: "ok",
          taskId,
          actor: "pp.escrow.v1",
          body: `Quorum reached on <b>#${taskId}</b> · ${approvedCount}/${task.quorumRequired} approvals`,
          hash: "contract pp.escrow.v1 · auto-settling",
          timestamp: "just now",
        });
        extraEvents.push({
          id: `ev-${Date.now() + 2}`,
          type: "ok",
          taskId,
          actor: "pp.escrow.v1",
          body: `Reward released for <b>#${taskId}</b> · ${task.rewardPOT.toLocaleString()} POT`,
          hash: `tx ${task.txHash ?? fakeTx()} · auto-settled`,
          timestamp: "just now",
        });
      }

      return {
        ...state,
        tasks,
        submissions,
        events: [verifyEvent, ...extraEvents, ...state.events],
      };
    }

    case "CREATE_TASK": {
      const task = action.task;
      const newEvent = {
        id: `ev-${Date.now()}`,
        type: "neutral" as const,
        taskId: task.id,
        actor: task.sponsor,
        body: `Sponsor <b>${task.sponsor}</b> created task <b>#${task.id}</b> · ${task.rewardPOT.toLocaleString()} POT escrowed`,
        hash: `tx ${fakeHash()} · pp.escrow.v1`,
        timestamp: "just now",
      };
      return {
        ...state,
        tasks: [task, ...state.tasks],
        events: [newEvent, ...state.events],
      };
    }

    default:
      return state;
  }
}

const INITIAL_STATE: AppState = {
  tasks: SEED_TASKS,
  submissions: SEED_SUBMISSIONS,
  events: SEED_EVENTS,
};

interface StoreContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // Convenience selectors
  getTask: (id: string) => Task | undefined;
  getSubmissionsForTask: (taskId: string) => Submission[];
  getTaskEvents: (taskId: string) => AppState["events"];
  verifierQueue: {
    taskId: string;
    taskTitle: string;
    submittedAgo: string;
    detail: string;
    quorum: Task["quorum"];
    submissionId: string;
  }[];
  escrowTotals: {
    totalPOT: number;
    releasedPOT: number;
    pendingPOT: number;
    activeCount: number;
  };
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function ProofPortProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);

  const getTask = useCallback(
    (id: string) => state.tasks.find((t) => t.id === id),
    [state.tasks]
  );

  const getSubmissionsForTask = useCallback(
    (taskId: string) => state.submissions.filter((s) => s.taskId === taskId),
    [state.submissions]
  );

  const getTaskEvents = useCallback(
    (taskId: string) => state.events.filter((e) => e.taskId === taskId),
    [state.events]
  );

  const verifierQueue = state.tasks
    .filter(
      (t) =>
        t.status === "submitted" ||
        t.status === "awaiting_quorum" ||
        t.status === "resubmitted"
    )
    .map((t) => {
      const sub = state.submissions.find((s) => s.taskId === t.id);
      return {
        taskId: t.id,
        taskTitle: `#${t.id} · ${t.title.slice(0, 50)}…`,
        submittedAgo: sub?.submittedAt ?? "recently",
        detail: sub
          ? `${sub.attachmentCount} attachment${sub.attachmentCount !== 1 ? "s" : ""} · sha256 ${sub.proofHash}`
          : "pending submission details",
        quorum: t.quorum,
        submissionId: sub?.id ?? "",
      };
    });

  const escrowTotals = {
    totalPOT: state.tasks
      .filter((t) => t.escrowState === "locked" || t.escrowState === "pending_release")
      .reduce((s, t) => s + t.rewardPOT, 0),
    releasedPOT: state.tasks
      .filter((t) => t.escrowState === "released")
      .reduce((s, t) => s + t.rewardPOT, 0),
    pendingPOT: state.tasks
      .filter((t) => t.escrowState === "pending_release")
      .reduce((s, t) => s + t.rewardPOT, 0),
    activeCount: state.tasks.filter(
      (t) => t.escrowState === "locked" || t.escrowState === "pending_release"
    ).length,
  };

  return (
    <StoreContext.Provider
      value={{
        state,
        dispatch,
        getTask,
        getSubmissionsForTask,
        getTaskEvents,
        verifierQueue,
        escrowTotals,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within ProofPortProvider");
  return ctx;
}
