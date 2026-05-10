import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function FinalCta() {
  return (
    <section
      style={{
        margin: "60px clamp(24px, 4vw, 56px) 80px",
        padding: "clamp(60px, 8vw, 96px) clamp(24px, 5vw, 64px)",
        borderRadius: 28,
        position: "relative",
        overflow: "hidden",
        background:
          "radial-gradient(800px 500px at 50% 0%, oklch(0.55 0.18 155 / 0.18) 0%, transparent 70%), linear-gradient(180deg, #0C100F 0%, #07090A 100%)",
        border: "1px solid var(--line)",
        textAlign: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: -200,
          top: -200,
          width: 600,
          height: 600,
          background: "radial-gradient(circle, oklch(0.6 0.18 155 / 0.18) 0%, transparent 60%)",
          filter: "blur(20px)",
          pointerEvents: "none",
          animation: "drift 14s ease-in-out infinite alternate",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -200,
          bottom: -200,
          width: 600,
          height: 600,
          background: "radial-gradient(circle, oklch(0.55 0.16 158 / 0.10) 0%, transparent 60%)",
          filter: "blur(20px)",
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 760, margin: "0 auto" }}>
        <div className="eyebrow reveal" style={{ display: "inline-block", marginBottom: 20 }}>
          05 · Ship proof
        </div>
        <h2
          className="reveal d1"
          style={{
            fontSize: "clamp(40px, 6vw, 64px)",
            lineHeight: 1.02,
            fontWeight: 400,
            letterSpacing: "-0.034em",
            marginBottom: 20,
          }}
        >
          Stop arguing about deliverables.
          <br />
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
            Settle them.
          </em>
        </h2>
        <p className="reveal d2" style={{ fontSize: 17, color: "var(--ink-1)", marginBottom: 40 }}>
          Open the console, lock a reward, and let the chain be your referee. ProofPort is live on
          Portaldot.
        </p>
        <div
          className="reveal d3"
          style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}
        >
          <Link href="/tasks" className="btn btn-primary">
            Create Task
            <ArrowRight size={14} className="arr" />
          </Link>
          <Link href="/tasks" className="btn btn-ghost">
            Explore Bounties
          </Link>
        </div>
      </div>
    </section>
  );
}
