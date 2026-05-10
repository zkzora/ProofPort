import type { EscrowSnapshot } from "@/lib/types";

interface Props {
  snapshot: EscrowSnapshot;
}

export function EscrowCard({ snapshot }: Props) {
  return (
    <div className="panel">
      <div className="panel-head">
        <div className="panel-title">Treasury &amp; escrow</div>
        <div style={{ fontSize: 11.5, color: "var(--ink-2)", fontFamily: "'JetBrains Mono'" }}>
          {snapshot.contractId}
        </div>
      </div>
      <div style={{ padding: "16px 18px 18px" }}>
        <div
          style={{
            fontFamily: "'JetBrains Mono'",
            fontSize: 11,
            color: "var(--ink-2)",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
          }}
        >
          Total escrowed
        </div>
        <div
          style={{
            fontFamily: "'Inter Tight'",
            fontSize: 28,
            fontWeight: 500,
            letterSpacing: "-0.02em",
            marginTop: 8,
          }}
        >
          {snapshot.totalPOT.toLocaleString()}
          <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 12, color: "var(--ink-2)", fontWeight: 400, marginLeft: 4 }}>
            POT
          </span>
        </div>

        {[
          { k: "Released 30d", v: `+ ${snapshot.released30d.toLocaleString()} POT`, ok: true },
          { k: "Slashed 30d", v: `— ${snapshot.slashed30d} POT`, ok: false },
          { k: "Median settle", v: snapshot.medianSettle, ok: false },
          { k: "Contract", v: snapshot.contractId, ok: false },
        ].map((row) => (
          <div key={row.k} className="escrow-row">
            <span className="k">{row.k}</span>
            <span className={`v${row.ok ? " ok" : ""}`}>{row.v}</span>
          </div>
        ))}

        {/* Pending settlement */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginTop: 14,
            padding: 14,
            border: "1px solid oklch(0.6 0.16 155 / 0.25)",
            background: "oklch(0.55 0.16 155 / 0.06)",
            borderRadius: 10,
          }}
        >
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: "50%",
              background: "oklch(0.55 0.16 155 / 0.15)",
              border: "1px solid oklch(0.7 0.16 155 / 0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              position: "relative",
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "var(--emerald)",
                boxShadow: "0 0 8px var(--emerald-glow)",
                animation: "blink 1.5s infinite",
                display: "block",
              }}
            />
          </div>
          <div style={{ fontSize: 12.5, color: "var(--ink-1)" }}>
            <b style={{ color: "var(--ink-0)", fontWeight: 500 }}>
              Auto-settling #{snapshot.pendingSettlement.taskId}
            </b>{" "}
            on quorum close — {snapshot.pendingSettlement.amount.toLocaleString()} POT to{" "}
            {snapshot.pendingSettlement.recipient}
            <span
              style={{
                fontFamily: "'JetBrains Mono'",
                fontSize: 10.5,
                color: "var(--ink-2)",
                display: "block",
                marginTop: 2,
              }}
            >
              awaiting 1 of 5 verifier · est. {snapshot.pendingSettlement.eta}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
