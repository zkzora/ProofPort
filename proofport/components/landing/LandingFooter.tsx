export function LandingFooter() {
  return (
    <footer
      style={{
        padding: "50px clamp(24px, 4vw, 56px) 70px",
        borderTop: "1px solid var(--line)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        color: "var(--ink-2)",
        fontSize: 12.5,
        fontFamily: "'JetBrains Mono'",
        flexWrap: "wrap",
        gap: 16,
      }}
    >
      <div>© 2026 ProofPort Labs · proof you can verify</div>
      <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
        {["Docs", "Whitepaper", "Audit reports", "Verifier program", "Status"].map((label) => (
          <a
            key={label}
            href="#"
            className="footer-link"
          >
            {label}
          </a>
        ))}
      </div>

      <style>{`
        .footer-link {
          color: var(--ink-2);
          text-decoration: none;
          transition: color 0.15s;
        }
        .footer-link:hover {
          color: var(--ink-0);
        }
      `}</style>
    </footer>
  );
}
