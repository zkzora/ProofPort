"use client";

import { Sidebar } from "./Sidebar";
import { AppTopbar } from "./AppTopbar";

interface Props {
  breadcrumbs: string[];
  children: React.ReactNode;
}

export function AppShell({ breadcrumbs, children }: Props) {
  return (
    <>
      {/* Ambient bg glow */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          background:
            "radial-gradient(900px 500px at 80% -10%, oklch(0.55 0.18 155 / 0.10) 0%, transparent 60%), radial-gradient(700px 400px at 0% 100%, oklch(0.45 0.14 158 / 0.06) 0%, transparent 70%)",
        }}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "248px 1fr",
          minHeight: "100vh",
          position: "relative",
          zIndex: 1,
        }}
      >
        <Sidebar />
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
          <AppTopbar breadcrumbs={breadcrumbs} />
          <main style={{ padding: "26px 28px 60px", display: "flex", flexDirection: "column", gap: 22 }}>
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
