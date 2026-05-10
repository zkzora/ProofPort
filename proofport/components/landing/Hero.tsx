"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

const FRAGS = [
  { style: "left:7%; top:18%", delay: "-1s", text: "sha256 · 0x4a1c…f08e" },
  { style: "left:78%; top:22%", delay: "-3s", text: "block 18,402,061" },
  { style: "left:12%; top:62%", delay: "-5s", text: "quorum 4/5 · approved" },
  { style: "left:74%; top:68%", delay: "-7s", text: "field.0x91a3 · signed" },
  { style: "left:50%; top:12%", delay: "-2s", text: "pp.escrow.v1" },
  { style: "left:5%; top:42%", delay: "-4s", text: "EXIF · ±6m" },
  { style: "left:82%; top:48%", delay: "-6s", text: "tx 0xae12…3f9b" },
];

const TRUST_STATS = [
  { count: "128402", unit: "proofs", label: "Verified on-chain" },
  { count: "2.41", suffix: "M", unit: "POT", label: "Released to workers" },
  { count: "99.7", unit: "%", label: "Audit log integrity" },
  { count: "412", unit: "nodes", label: "Independent verifiers" },
];

export function Hero() {
  return (
    <section
      id="hero"
      style={{
        position: "relative",
        padding: "100px clamp(24px, 4vw, 56px) 140px",
        overflow: "hidden",
        minHeight: 880,
      }}
    >
      {/* Background glow */}
      <div
        id="heroGlow"
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: "min(1100px, 90vw)",
          height: 700,
          pointerEvents: "none",
          background: "radial-gradient(circle, oklch(0.55 0.18 155 / 0.22) 0%, transparent 60%)",
          filter: "blur(20px)",
          animation: "drift 12s ease-in-out infinite alternate",
          willChange: "transform",
          transform: "translate(-50%, -40%)",
        }}
      />

      {/* Mouse-reactive grid */}
      <div className="hero-grid" />

      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(900px 520px at 78% 30%, oklch(0.55 0.18 155 / 0.10) 0%, transparent 60%), radial-gradient(900px 600px at 12% 90%, oklch(0.45 0.14 158 / 0.06) 0%, transparent 70%)",
        }}
      />

      {/* Mouse-reactive spotlight */}
      <div className="hero-spotlight" />

      {/* Proof fragments */}
      <div className="frags" id="frags">
        {FRAGS.map((f, i) => (
          <div
            key={i}
            className="frag"
            style={{ ...(Object.fromEntries(f.style.split(";").filter(Boolean).map((s) => { const [k, v] = s.split(":"); return [k.trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase()), v.trim()]; }))), animationDelay: f.delay }}
          >
            {f.text}
          </div>
        ))}
      </div>

      {/* Particles */}
      <div className="particles" id="particles" />

      {/* Light streaks */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
        {[
          { top: "18%", delay: "0s", width: 240 },
          { top: "64%", delay: "3s", width: 180 },
          { top: "38%", delay: "6s", width: 320 },
        ].map((s, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              height: 1,
              width: s.width,
              top: s.top,
              left: -s.width,
              background: "linear-gradient(90deg, transparent, oklch(0.85 0.18 155 / 0.7), transparent)",
              filter: "blur(0.5px)",
              animation: "streak 9s linear infinite",
              animationDelay: s.delay,
              opacity: 0,
            }}
          />
        ))}
      </div>

      {/* Hero inner content */}
      <div
        id="heroInner"
        style={{ position: "relative", textAlign: "center", maxWidth: 980, margin: "0 auto", paddingTop: 40 }}
      >
        {/* Eyebrow */}
        <div
          className="reveal"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "6px 12px 6px 8px",
            border: "1px solid var(--line-2)",
            borderRadius: "var(--r-pill)",
            background: "rgba(255,255,255,0.025)",
            marginBottom: 36,
            backdropFilter: "blur(6px)",
          }}
        >
          <span
            style={{
              background: "var(--emerald)",
              color: "#051208",
              fontSize: 10.5,
              fontWeight: 600,
              padding: "2px 8px",
              borderRadius: "var(--r-pill)",
              letterSpacing: "0.04em",
              boxShadow: "0 0 14px var(--emerald-glow)",
            }}
          >
            NEW
          </span>
          <span style={{ fontSize: 12.5, color: "var(--ink-1)" }}>
            Quorum verification &nbsp;·&nbsp; Live on Portaldot
          </span>
        </div>

        {/* H1 with mask-reveal */}
        <h1
          style={{
            fontSize: "clamp(56px, 8vw, 96px)",
            lineHeight: 0.94,
            fontWeight: 400,
            letterSpacing: "-0.038em",
            marginBottom: 30,
          }}
        >
          <span className="mask-reveal">
            <span>Proof you can</span>
          </span>
          <br />
          <em
            className="mask-reveal d1"
            style={{
              fontStyle: "italic",
              fontWeight: 300,
              background: "linear-gradient(180deg, oklch(0.92 0.13 155) 0%, oklch(0.62 0.16 158) 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              display: "inline-block",
            }}
          >
            <span>verify on-chain.</span>
          </em>
        </h1>

        <p
          className="reveal d2"
          style={{
            fontSize: "clamp(16px, 2vw, 19px)",
            lineHeight: 1.5,
            color: "var(--ink-1)",
            maxWidth: 620,
            margin: "0 auto 44px",
          }}
        >
          ProofPort is the trust layer for real-world bounties. Sponsors lock POT, workers submit
          signed evidence, independent verifiers reach quorum — and rewards release the instant the
          chain agrees.
        </p>

        <div
          className="reveal d3"
          style={{ display: "flex", gap: 14, justifyContent: "center", marginBottom: 80, flexWrap: "wrap" }}
        >
          <Link href="/tasks" className="btn btn-primary">
            Create Task
            <ArrowRight size={14} className="arr" />
          </Link>
          <Link href="/tasks" className="btn btn-ghost">
            Explore Bounties
          </Link>
        </div>

        {/* Trust stats */}
        <div
          className="reveal d4"
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center",
            paddingTop: 36,
            borderTop: "1px solid var(--line)",
            maxWidth: 880,
            margin: "0 auto",
          }}
        >
          {TRUST_STATS.map((stat, i, arr) => (
            <div
              key={stat.label}
              className="hero-trust-cell"
              style={{
                padding: "0 clamp(20px, 3vw, 44px)",
                borderRight: i < arr.length - 1 ? "1px solid var(--line)" : "none",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  fontFamily: "'Inter Tight'",
                  fontSize: "clamp(22px, 2.5vw, 30px)",
                  fontWeight: 500,
                  letterSpacing: "-0.02em",
                  display: "flex",
                  alignItems: "baseline",
                  gap: 6,
                  justifyContent: "center",
                }}
              >
                <span data-count={stat.count} data-suffix={stat.suffix}>0</span>
                <span style={{ fontSize: 13, color: "var(--ink-2)", fontFamily: "'JetBrains Mono'", fontWeight: 400 }}>
                  {stat.unit}
                </span>
              </div>
              <div
                style={{
                  fontSize: 11.5,
                  color: "var(--ink-2)",
                  marginTop: 8,
                  fontFamily: "'JetBrains Mono'",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  textAlign: "center",
                }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll cue */}
      <div className="scroll-cue">
        <span>scroll</span>
        <div className="bar" />
      </div>
    </section>
  );
}
