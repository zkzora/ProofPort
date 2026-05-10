export type TaskStatus =
  | "open"
  | "submitted"
  | "awaiting_quorum"
  | "resubmitted"
  | "released"
  | "rejected";

export type EventType = "ok" | "warn" | "rej" | "neutral";

export type Category =
  | "supply-chain"
  | "research"
  | "field-ops"
  | "data-labelling"
  | "infrastructure"
  | "grant";

export type ProofType =
  | "photo+geo"
  | "csv+signature"
  | "github-tag"
  | "link+hash"
  | "sensor-log"
  | "document+hash";

export interface QuorumSlot {
  verifier?: string;
  state: "approved" | "rejected" | "pending";
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  category: Category;
  proofType: ProofType;
  requirements: string[];
  sponsor: string;
  deadline: string;
  verifierCount: number;
  quorumRequired: number;
  rewardPOT: number;
  manifestHash?: string;
  quorum: QuorumSlot[];
  progressPct: number;
  substatus: string;
  slots?: string;
  closedAgo?: string;
  txHash?: string;
  submissionIds: string[];
  escrowState: "locked" | "pending_release" | "released" | "slashed";
  createdAt: string;
}

export interface VerifierDecision {
  verifier: string;
  decision: "approved" | "rejected";
  comment?: string;
  timestamp: string;
}

export interface Submission {
  id: string;
  taskId: string;
  worker: string;
  proofHash: string;
  metadataHash: string;
  proofLink: string;
  metadataNote: string;
  attachmentCount: number;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
  decisions: VerifierDecision[];
}

export interface ActivityEvent {
  id: string;
  type: EventType;
  taskId?: string;
  actor?: string;
  body: string;
  hash?: string;
  timestamp: string;
}

export interface VerifierQueueItem {
  taskId: string;
  taskTitle: string;
  submittedAgo: string;
  detail: string;
  quorum: QuorumSlot[];
  submissionId?: string;
}

export interface EscrowSnapshot {
  totalPOT: number;
  released30d: number;
  slashed30d: number;
  medianSettle: string;
  contractId: string;
  pendingSettlement: {
    taskId: string;
    amount: number;
    recipient: string;
    eta: string;
  };
}

export interface DashboardStats {
  activeTasks: number;
  activeTasksDelta: string;
  awaitingVerification: number;
  medianVerifyTime: string;
  escrowedPOT: number;
  escrowedDelta: string;
  quorumSuccessRate: number;
}

export interface AppState {
  tasks: Task[];
  submissions: Submission[];
  events: ActivityEvent[];
}

export type AppAction =
  | { type: "SUBMIT_PROOF"; submission: Submission }
  | {
      type: "VERIFY_PROOF";
      taskId: string;
      submissionId: string;
      decision: "approved" | "rejected";
      verifier: string;
      comment?: string;
    }
  | { type: "CREATE_TASK"; task: Task };
