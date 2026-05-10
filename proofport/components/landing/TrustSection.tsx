const TRUST_POINTS = [
  {
    title: "Hash-anchored evidence",
    desc: "Every attachment is sha256'd into a signed manifest before submission. Integrity verifiable forever.",
    delay: "d3",
  },
  {
    title: "Independent staked verifiers",
    desc: "412 verifier nodes stake POT against their reputation. Bad approvals are slashed; honest ones earn.",
    delay: "d3",
  },
  {
    title: "Single source of truth",
    desc: "Sponsors, workers, and verifiers all read from the same on-chain log. No exports, no reconciliation.",
    delay: "d4",
  },
  {
    title: "Deterministic payout",
    desc: "Quorum closes — the contract pays. There's no human between the proof and the wire.",
    delay: "d4",
  },
];

const AUDIT_EVENTS = [
  { type: "ok", body: "Reward released for <b>#4072</b> · 3,400 POT to <b>0x71f…ac</b>", hash: "tx 0xae12d4…3f9b · block 18,402,061", t: "2m ago" },
  { type: "ok", body: "Verifier <b>node.eth</b> approved proof on <b>#4081</b>", hash: "sig 0x4d…91 · stake 12,400 POT", t: "14m ago" },
  { type: "ok", body: "Verifier <b>verify.haus</b> approved proof on <b>#4081</b>", hash: "sig 0x9c…a2 · stake 16,000 POT", t: "31m ago" },
  { type: "", body: "Worker <b>0x91a…74</b> submitted 3 attachments on <b>#4081</b>", hash: "sha256 4a1c…f08e · EXIF signed", t: "38m ago" },
  { type: "warn", body: "Quorum threshold widened on <b>#4079</b> to 3/5 reviewers", hash: "policy update · onchain.cfg/bounty", t: "1h ago" },
  { type: "rej", body: "Verifier <b>aud.it</b> rejected proof on <b>#4068</b>", hash: "reason · insufficient geotag accuracy", t: "2h ago" },
  { type: "", body: "Sponsor <b>lattice.dao</b> escrowed 1,250 POT", hash: "tx 0x4a1c…f08e", t: "5h ago" },
];

export function TrustSection() {
  return (
    <section id="trust" style={{ padding: "120px clamp(24px, 4vw, 56px)", position: "relative" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: "radial-gradient(900px 500px at 50% 100%, oklch(0.55 0.18 155 / 0.10) 0%, transparent 70%)",
        }}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1.2fr",
          gap: 80,
          alignItems: "center",
          maxWidth: 1280,
          margin: "0 auto",
          position: "relative",
        }}
      >
        {/* Left: text + trust points */}
        <div>
          <div className="eyebrow reveal" style={{ display: "inline-block", marginBottom: 18 }}>
            04 · Auditability
          </div>
          <h2
            className="reveal d1"
            style={{
              fontSize: "clamp(36px, 4.5vw, 52px)",
              lineHeight: 1.04,
              fontWeight: 400,
              letterSpacing: "-0.03em",
              marginBottom: 20,
            }}
          >
            Built for{" "}
            <em
              style={{
                fontStyle: "italic",
                fontWeight: 300,
                background: "linear-gradient(180deg, oklch(0.92 0.13 155) 0%, oklch(0.62 0.16 158) 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              auditors, not influencers.
            </em>
          </h2>
          <p
            className="reveal d2"
            style={{ fontSize: 16.5, color: "var(--ink-1)", lineHeight: 1.55, marginBottom: 30 }}
          >
            Every action — escrowed, submitted, approved, rejected, paid — is a public on-chain
            event with a signed actor and a verifiable hash. No backroom adjudication. No
            reversibility.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {TRUST_POINTS.map((tp) => (
              <div key={tp.title} className={`tp reveal ${tp.delay}`}>
                <div className="check">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--emerald)" }}>
                    <path d="M5 12l4 4 10-10" />
                  </svg>
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: "'Inter Tight'",
                      fontSize: 15,
                      fontWeight: 500,
                      marginBottom: 4,
                    }}
                  >
                    {tp.title}
                  </div>
                  <div style={{ fontSize: 13.5, color: "var(--ink-2)", lineHeight: 1.5 }}>{tp.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: audit log card */}
        <div className="audit-card reveal d2" id="auditCard">
          <div className="audit-head">
            <div style={{ fontFamily: "'Inter Tight'", fontSize: 14, fontWeight: 500 }}>
              Audit log · Task #4081
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono'",
                fontSize: 11,
                color: "var(--ink-2)",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: "var(--emerald)",
                  boxShadow: "0 0 8px var(--emerald-glow)",
                  animation: "blink 1.6s infinite",
                  display: "inline-block",
                }}
              />
              on-chain · live
            </div>
          </div>
          <div style={{ padding: "6px 0" }}>
            {AUDIT_EVENTS.map((ev, i) => (
              <div key={i} className={`ev${ev.type ? " " + ev.type : ""}`}>
                <div className="dot" />
                <div className="body">
                  <span dangerouslySetInnerHTML={{ __html: ev.body }} />
                  <span className="h">{ev.hash}</span>
                </div>
                <div className="t">{ev.t}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
