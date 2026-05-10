const FLOW_STEPS = [
  {
    num: "01",
    title: "Create Task",
    desc: "Sponsor defines scope, deadline, verifier quorum and locks reward in POT escrow.",
    meta: [
      { k: "Reward", v: "1,250 POT" },
      { k: "Quorum", v: "4 of 5" },
      { k: "Tx", v: "0x4a1c…f08e", ok: true },
    ],
    delay: "d1",
  },
  {
    num: "02",
    title: "Submit Proof",
    desc: "Worker uploads photos, links or sensor logs; sha256 manifest is signed and anchored.",
    meta: [
      { k: "Attachments", v: "3 files" },
      { k: "Geo", v: "±6m EXIF" },
      { k: "Signed", v: "field.0x91a3", ok: true },
    ],
    delay: "d2",
  },
  {
    num: "03",
    title: "Verify",
    desc: "A staked, independent quorum reviews the evidence and signs approvals on-chain.",
    meta: [
      { k: "Verifiers", v: "5 staked" },
      { k: "Median time", v: "~38 min" },
      { k: "Quorum", v: "4 / 5 reached", ok: true },
    ],
    delay: "d3",
  },
  {
    num: "04",
    title: "Release Reward",
    desc: "The escrow contract auto-settles to the worker the moment quorum closes.",
    meta: [
      { k: "Settlement", v: "~12s" },
      { k: "Gas", v: "0.0021 POT" },
      { k: "Status", v: "paid", ok: true },
    ],
    delay: "d4",
  },
];

export function FlowSection() {
  return (
    <section id="flow" style={{ padding: "120px clamp(24px, 4vw, 56px)", position: "relative" }}>
      <div style={{ textAlign: "center", maxWidth: 760, margin: "0 auto 72px" }}>
        <div className="eyebrow reveal" style={{ display: "inline-block", marginBottom: 18 }}>
          03 · How it works
        </div>
        <h2
          className="reveal d1"
          style={{
            fontSize: "clamp(36px, 5vw, 56px)",
            lineHeight: 1.02,
            fontWeight: 400,
            letterSpacing: "-0.03em",
            marginBottom: 20,
          }}
        >
          Four steps from{" "}
          <em style={{ fontStyle: "italic", fontWeight: 300, color: "var(--emerald)" }}>
            task to settlement.
          </em>
        </h2>
        <p className="reveal d2" style={{ fontSize: 17, color: "var(--ink-1)" }}>
          No middlemen, no spreadsheets, no disputes by email. The chain is the referee.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 18,
          maxWidth: 1280,
          margin: "0 auto",
          position: "relative",
        }}
      >
        {/* connector line */}
        <div
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            top: 60,
            height: 1,
            background:
              "linear-gradient(90deg, transparent, oklch(0.55 0.16 155 / 0.4), oklch(0.55 0.16 155 / 0.4), oklch(0.55 0.16 155 / 0.4), transparent)",
            pointerEvents: "none",
          }}
        />
        {/* traveling pulse */}
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 58,
            width: 80,
            height: 5,
            borderRadius: 2,
            background: "linear-gradient(90deg, transparent, oklch(0.92 0.18 155 / 0.9), transparent)",
            filter: "blur(1px)",
            animation: "flowTravel 4.5s cubic-bezier(.6,0,.4,1) infinite",
            pointerEvents: "none",
          }}
        />

        {FLOW_STEPS.map((step) => (
          <div key={step.num} className={`flow-card reveal ${step.delay}`}>
            <div className="flow-num">{step.num}</div>
            <h3
              style={{
                fontFamily: "'Inter Tight'",
                fontSize: 22,
                fontWeight: 500,
                letterSpacing: "-0.018em",
                marginBottom: 12,
                position: "relative",
                zIndex: 2,
              }}
            >
              {step.title}
            </h3>
            <p
              style={{
                fontSize: 14,
                color: "var(--ink-2)",
                lineHeight: 1.55,
                margin: "0 0 22px",
                position: "relative",
                zIndex: 2,
              }}
            >
              {step.desc}
            </p>
            <div className="flow-meta">
              {step.meta.map((m) => (
                <div key={m.k} className="row">
                  <span>{m.k}</span>
                  <span className={`v${m.ok ? " ok" : ""}`}>{m.v}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
