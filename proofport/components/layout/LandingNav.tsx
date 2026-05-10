"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <header
      id="topbar"
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "18px clamp(24px, 4vw, 56px)",
        backdropFilter: "blur(14px)",
        background: "rgba(7,9,10,0.6)",
        borderBottom: `1px solid ${scrolled ? "rgba(255,255,255,0.07)" : "transparent"}`,
        transition: "border-color 0.3s",
        flexWrap: "wrap",
        gap: 12,
      }}
    >
      <Link
        href="/"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontFamily: "'Inter Tight'",
          fontWeight: 600,
          fontSize: 17,
          textDecoration: "none",
          color: "var(--ink-0)",
        }}
      >
        <div className="brand-mark" />
        ProofPort
      </Link>

      <nav style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
        {[
          { label: "Product", href: "#network" },
          { label: "How it works", href: "#flow" },
          { label: "Trust", href: "#trust" },
          { label: "Console", href: "/tasks" },
          { label: "Docs", href: "#" },
        ].map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="nav-link-landing"
          >
            {item.label}
          </a>
        ))}
      </nav>

      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <span className="pill" style={{ fontSize: 12 }}>
          <span className="dot" />
          Portaldot · mainnet
        </span>
        <Link
          href="/tasks"
          className="btn btn-primary"
          style={{ height: 38, padding: "0 16px", fontSize: 13.5 }}
        >
          Connect wallet
        </Link>
      </div>

    </header>
  );
}
