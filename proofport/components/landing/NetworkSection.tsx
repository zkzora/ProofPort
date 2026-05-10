export function NetworkSection() {
  return (
    <section
      id="network"
      style={{ position: "relative", padding: "120px clamp(24px, 4vw, 56px)", overflow: "hidden" }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(800px 500px at 80% 30%, oklch(0.55 0.18 155 / 0.12) 0%, transparent 60%), radial-gradient(900px 600px at 10% 80%, oklch(0.45 0.14 158 / 0.06) 0%, transparent 70%)",
        }}
      />

      <div style={{ textAlign: "center", maxWidth: 760, margin: "0 auto 64px", position: "relative" }}>
        <div className="eyebrow reveal" style={{ display: "inline-block", marginBottom: 18 }}>
          02 · Verification mesh
        </div>
        <h2
          className="reveal d1"
          style={{ fontSize: "clamp(36px, 5vw, 56px)", lineHeight: 1.02, fontWeight: 400, letterSpacing: "-0.03em", marginBottom: 20 }}
        >
          A living network of{" "}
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
            independent witnesses.
          </em>
        </h2>
        <p className="reveal d2" style={{ fontSize: 17, color: "var(--ink-1)", lineHeight: 1.55 }}>
          Every proof flows through a mesh of staked verifiers. Approvals fan out, consensus
          converges, the chain anchors the record — all in seconds, all in public.
        </p>
      </div>

      {/* Network stage with hover spotlight */}
      <div className="network-stage reveal d3" id="networkStage">
        {/* SVG lines + pulses */}
        <svg
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
          viewBox="0 0 1200 720"
          preserveAspectRatio="none"
        >
          {[
            "M 200 220 Q 450 280 600 360",
            "M 200 220 Q 350 360 600 360",
            "M 1000 220 Q 800 280 600 360",
            "M 1000 220 Q 850 360 600 360",
            "M 270 580 Q 420 470 600 360",
            "M 270 580 Q 480 540 600 360",
            "M 940 600 Q 780 480 600 360",
            "M 940 600 Q 740 560 600 360",
            "M 100 420 Q 320 400 600 360",
            "M 1100 420 Q 880 400 600 360",
            "M 600 100 Q 600 220 600 360",
            "M 600 660 Q 600 510 600 360",
          ].map((d, i) => (
            <path key={i} d={d} stroke="oklch(0.6 0.16 155 / 0.22)" strokeWidth={1} fill="none" />
          ))}

          {[
            { d: "M 200 220 Q 450 280 600 360", delay: "0s" },
            { d: "M 1000 220 Q 800 280 600 360", delay: "0.6s" },
            { d: "M 270 580 Q 420 470 600 360", delay: "1.2s" },
            { d: "M 940 600 Q 780 480 600 360", delay: "1.8s" },
            { d: "M 100 420 Q 320 400 600 360", delay: "2.4s" },
            { d: "M 1100 420 Q 880 400 600 360", delay: "3s" },
            { d: "M 600 100 Q 600 220 600 360", delay: "3.6s" },
          ].map((p, i) => (
            <path
              key={i}
              d={p.d}
              stroke="oklch(0.85 0.18 155)"
              strokeWidth={1.5}
              fill="none"
              style={{
                filter: "drop-shadow(0 0 6px oklch(0.78 0.18 155 / 0.8))",
                strokeDasharray: "6 240",
                animation: "dash 4s linear infinite",
                animationDelay: p.delay,
              }}
            />
          ))}
        </svg>

        {/* Nodes */}
        {[
          { x: "16.6%", y: "30.5%", lg: true },
          { x: "83.3%", y: "30.5%", lg: true, delay: true },
          { x: "22.5%", y: "80.5%" },
          { x: "78.3%", y: "83.3%", delay: true },
          { x: "8.3%", y: "58.3%" },
          { x: "91.6%", y: "58.3%", delay: true },
          { x: "50%", y: "13.8%" },
          { x: "50%", y: "91.6%", delay: true },
        ].map((n, i) => (
          <div
            key={i}
            className={`node${n.lg ? " lg" : ""}${n.delay ? " delay" : ""}`}
            style={{ left: n.x, top: n.y }}
          />
        ))}

        {/* Center emblem */}
        <div className="center-emblem">
          <div className="emblem-core" />
          <div className="emblem-label">ProofPort · Quorum engine</div>
        </div>

        {/* Floating cards with depth parallax */}
        <div className="float-card fc1" data-depth="14">
          <div className="fc-head">
            <span className="badge">Submitted</span>
            <span className="id">#4081</span>
          </div>
          <div className="fc-title">Cold-chain checkpoints, Rotterdam → Hamburg</div>
          <div className="fc-row"><span>Worker</span><span className="v">field.0x91a3</span></div>
          <div className="fc-row"><span>Sha256</span><span className="v">0x4a1c…f08e</span></div>
          <div className="fc-row"><span>Attachments</span><span className="v">3 · signed</span></div>
        </div>

        <div className="float-card fc2" data-depth="-10">
          <div className="fc-head">
            <span className="badge">Quorum 4/5</span>
            <span className="id">verifying</span>
          </div>
          <div className="fc-title">Independent verifiers reviewing proof</div>
          <div className="fc-row"><span>node.eth</span><span className="v ok">approved</span></div>
          <div className="fc-row"><span>aud.it</span><span className="v ok">approved</span></div>
          <div className="fc-row"><span>verify.haus</span><span className="v ok">approved</span></div>
          <div className="fc-row"><span>audit.collective</span><span className="v" style={{ color: "var(--amber)" }}>reviewing</span></div>
        </div>

        <div className="float-card fc3" data-depth="12">
          <div className="fc-head">
            <span className="badge muted">Sponsor</span>
            <span className="id">lattice.dao</span>
          </div>
          <div className="fc-title">Reward escrowed in pp.escrow.v1</div>
          <div className="fc-row"><span>Locked</span><span className="v">1,250 POT</span></div>
          <div className="fc-row"><span>Block</span><span className="v">18,402,061</span></div>
          <div className="fc-row"><span>State</span><span className="v ok">awaiting quorum</span></div>
        </div>

        <div className="float-card fc4" data-depth="-14">
          <div className="fc-head">
            <span className="badge">Released</span>
            <span className="id">#4072</span>
          </div>
          <div className="fc-title">Reward auto-settled to worker</div>
          <div className="fc-row"><span>Amount</span><span className="v">3,400 POT</span></div>
          <div className="fc-row"><span>To</span><span className="v">0x71f…ac</span></div>
          <div className="fc-row"><span>Tx</span><span className="v ok">0xae12…3f9b</span></div>
        </div>
      </div>
    </section>
  );
}
