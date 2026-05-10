"use client";

import { AppShell } from "@/components/layout/AppShell";
import { useStore } from "@/lib/store";

const TYPE_STYLE: Record<string, { dot: string; label: string }> = {
  ok:      { dot: "var(--emerald)", label: "approved" },
  warn:    { dot: "oklch(0.82 0.13 80)", label: "warning" },
  rej:     { dot: "oklch(0.72 0.15 20)", label: "rejected" },
  neutral: { dot: "var(--ink-3)", label: "info" },
};

export default function AlertsPage() {
  const { state } = useStore();

  const alertEvents = state.events.filter(
    (e) => e.type === "warn" || e.type === "rej"
  );
  const allEvents = state.events.slice(0, 20);

  const unread = alertEvents.length;

  return (
    <AppShell breadcrumbs={["Discover", "Alerts"]}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.025em", lineHeight: 1.1, marginBottom: 6, fontFamily: "'Inter Tight'" }}>
            Alerts
          </h1>
          <div style={{ fontSize: 13.5, color: "var(--ink-2)" }}>
            {unread} unread · on-chain events for your tasks and submissions
          </div>
        </div>
        {unread > 0 && (
          <span className="pill sm amber">
            <span className="dot" />
            {unread} action required
          </span>
        )}
      </div>

      {alertEvents.length > 0 && (
        <div className="panel">
          <div className="panel-head">
            <div className="panel-title">Action required</div>
            <div style={{ fontSize: 11.5, color: "oklch(0.82 0.13 80)", fontFamily: "'JetBrains Mono'" }}>
              {alertEvents.length} alert{alertEvents.length !== 1 ? "s" : ""}
            </div>
          </div>
          <div>
            {alertEvents.map((ev) => {
              const style = TYPE_STYLE[ev.type] ?? TYPE_STYLE.neutral;
              return (
                <div
                  key={ev.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "10px 1fr auto",
                    gap: 14,
                    padding: "14px 18px",
                    borderBottom: "1px solid var(--line)",
                    alignItems: "flex-start",
                  }}
                >
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: style.dot, marginTop: 6, flexShrink: 0 }} />
                  <div>
                    <div
                      style={{ fontSize: 13.5, color: "var(--ink-1)", lineHeight: 1.5 }}
                      dangerouslySetInnerHTML={{ __html: ev.body }}
                    />
                    {ev.hash && (
                      <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-3)", marginTop: 3 }}>
                        {ev.hash}
                      </div>
                    )}
                  </div>
                  <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-3)", whiteSpace: "nowrap" }}>
                    {ev.timestamp}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">Recent activity</div>
          <div style={{ fontSize: 11.5, color: "var(--ink-2)", fontFamily: "'JetBrains Mono'" }}>
            last 20 events
          </div>
        </div>
        <div>
          {allEvents.map((ev) => {
            const style = TYPE_STYLE[ev.type] ?? TYPE_STYLE.neutral;
            return (
              <div
                key={ev.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "10px 1fr auto",
                  gap: 14,
                  padding: "12px 18px",
                  borderBottom: "1px solid var(--line)",
                  alignItems: "flex-start",
                }}
              >
                <div style={{ width: 7, height: 7, borderRadius: "50%", background: style.dot, marginTop: 6, flexShrink: 0 }} />
                <div>
                  <div
                    style={{ fontSize: 13, color: "var(--ink-1)", lineHeight: 1.5 }}
                    dangerouslySetInnerHTML={{ __html: ev.body }}
                  />
                  {ev.hash && (
                    <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-3)", marginTop: 2 }}>
                      {ev.hash}
                    </div>
                  )}
                </div>
                <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10.5, color: "var(--ink-3)", whiteSpace: "nowrap" }}>
                  {ev.timestamp}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
