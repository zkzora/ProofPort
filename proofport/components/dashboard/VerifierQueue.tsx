import type { VerifierQueueItem } from "@/lib/types";
import { QuorumMini } from "@/components/shared/QuorumMini";

interface Props {
  items: VerifierQueueItem[];
}

export function VerifierQueue({ items }: Props) {
  return (
    <div className="panel">
      <div className="panel-head">
        <div className="panel-title">Your verifier queue</div>
        <div style={{ fontSize: 11.5, color: "var(--ink-2)", fontFamily: "'JetBrains Mono'" }}>
          staked 14,200 POT · 12 pending
        </div>
      </div>
      <div style={{ padding: "8px 14px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
        {items.map((item) => (
          <div key={item.taskId} className="vrow">
            <div>
              <div style={{ fontFamily: "'Inter Tight'", fontSize: 13.5, fontWeight: 500, lineHeight: 1.3, marginBottom: 4 }}>
                {item.taskTitle}
              </div>
              <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-2)" }}>
                {item.submittedAgo} · {item.detail}
              </div>
            </div>
            <QuorumMini slots={item.quorum} size="md" />
            <button className="btn btn-ghost btn-xs">Review →</button>
          </div>
        ))}
      </div>
    </div>
  );
}
