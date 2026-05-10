import type { DashboardStats } from "@/lib/types";
import { FileText, Clock, Coins, Shield } from "lucide-react";

const SPARKS = {
  tasks: "M0,28 10,22 18,24 26,15 36,18 44,10 52,14 60,8 70,6",
  verify: "M0,18 10,22 18,14 26,17 36,12 44,18 52,8 60,12 70,10",
  escrow: "M0,30 10,28 18,22 26,20 36,15 44,11 52,8 60,5 70,3",
  quorum: "M0,10 10,12 18,9 26,11 36,8 44,10 52,6 60,8 70,7",
};

interface Props {
  stats: DashboardStats;
}

export function StatsGrid({ stats }: Props) {
  const cards = [
    {
      icon: FileText,
      label: "Active tasks",
      value: stats.activeTasks,
      unit: "open",
      delta: stats.activeTasksDelta,
      deltaType: "up",
      spark: SPARKS.tasks,
      sparkColor: "oklch(0.78 0.15 155)",
      glow: true,
    },
    {
      icon: Clock,
      label: "Awaiting verification",
      value: stats.awaitingVerification,
      unit: "queue",
      delta: stats.medianVerifyTime,
      deltaType: "warn",
      spark: SPARKS.verify,
      sparkColor: "oklch(0.82 0.13 80)",
      glow: false,
    },
    {
      icon: Coins,
      label: "Escrowed reward",
      value: "128.4K",
      unit: "POT",
      delta: stats.escrowedDelta,
      deltaType: "up",
      spark: SPARKS.escrow,
      sparkColor: "oklch(0.78 0.15 155)",
      glow: true,
    },
    {
      icon: Shield,
      label: "Quorum success rate",
      value: stats.quorumSuccessRate,
      unit: "%",
      delta: "stable · 30d",
      deltaType: "up",
      spark: SPARKS.quorum,
      sparkColor: "oklch(0.78 0.15 155)",
      glow: false,
    },
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: 14,
      }}
    >
      {cards.map((card) => (
        <div key={card.label} className="stat-card">
          {card.glow && <div className="stat-bg-glow" />}

          <div
            style={{
              fontSize: 10.5,
              fontFamily: "'JetBrains Mono'",
              color: "var(--ink-2)",
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              marginBottom: 12,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <card.icon size={12} style={{ color: "var(--ink-3)" }} />
            {card.label}
          </div>

          <div
            style={{
              fontFamily: "'Inter Tight'",
              fontSize: 28,
              fontWeight: 500,
              letterSpacing: "-0.022em",
              display: "flex",
              alignItems: "baseline",
              gap: 6,
            }}
          >
            {card.value}
            <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 12, color: "var(--ink-2)", fontWeight: 400 }}>
              {card.unit}
            </span>
          </div>

          <div
            style={{
              fontFamily: "'JetBrains Mono'",
              fontSize: 11,
              marginTop: 8,
              color: card.deltaType === "up" ? "var(--emerald)" : "var(--amber)",
            }}
          >
            {card.delta}
          </div>

          {/* Sparkline */}
          <svg
            style={{ position: "absolute", right: 16, top: 14, bottom: 14, width: 70, opacity: 0.65 }}
            viewBox="0 0 70 36"
            fill="none"
          >
            <polyline
              points={card.spark}
              stroke={card.sparkColor}
              strokeWidth={1.5}
              strokeLinecap="round"
            />
          </svg>
        </div>
      ))}
    </div>
  );
}
