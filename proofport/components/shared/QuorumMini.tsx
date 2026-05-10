"use client";

import type { QuorumSlot } from "@/lib/types";

interface Props {
  slots: QuorumSlot[];
  size?: "sm" | "md";
}

export function QuorumMini({ slots, size = "sm" }: Props) {
  const dim = size === "md" ? "w-[13px] h-[13px]" : "w-[11px] h-[11px]";
  return (
    <div className="quorum-mini">
      {slots.map((s, i) => (
        <span
          key={i}
          className={`${dim} rounded-[3px] ${
            s.state === "approved"
              ? "ok"
              : s.state === "rejected"
              ? "no"
              : ""
          }`}
        />
      ))}
    </div>
  );
}
