import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { TaskStatus, ProofType } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function statusLabel(status: TaskStatus): string {
  const map: Record<TaskStatus, string> = {
    open: "Open · accepting workers",
    submitted: "Proof submitted",
    awaiting_quorum: "Awaiting quorum",
    resubmitted: "Resubmitted · re-review",
    released: "Released",
    rejected: "Rejected",
  };
  return map[status];
}

export function proofTypeLabel(pt: ProofType): string {
  const map: Record<ProofType, string> = {
    "photo+geo": "Photo + geo-tag",
    "csv+signature": "CSV + signature",
    "github-tag": "GitHub tag",
    "link+hash": "Link + hash",
    "sensor-log": "Sensor log",
    "document+hash": "Document + hash",
  };
  return map[pt];
}

export function formatPOT(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toLocaleString();
}

export function fakeHash(): string {
  const chars = "0123456789abcdef";
  const seg = (n: number) =>
    Array.from({ length: n }, () => chars[Math.floor(Math.random() * 16)]).join("");
  return `0x${seg(4)}…${seg(4)}`;
}

export function fakeTx(): string {
  const chars = "0123456789abcdef";
  const seg = (n: number) =>
    Array.from({ length: n }, () => chars[Math.floor(Math.random() * 16)]).join("");
  return `0x${seg(6)}…${seg(4)}`;
}

export function nowLabel(): string {
  return "just now";
}

export function derivedSubstatus(
  status: TaskStatus,
  approved: number,
  total: number,
  txHash?: string
): string {
  if (status === "released") return `paid · ${txHash ?? "0xffff…ffff"}`;
  if (status === "open") return "open · accepting workers";
  if (status === "awaiting_quorum")
    return `${approved} of ${total} approvals · ~12s to settle`;
  if (status === "submitted") return "awaiting reviewers";
  if (status === "resubmitted") return "re-review in progress";
  if (status === "rejected") return "rejected · task closed";
  return "";
}
