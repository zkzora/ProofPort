export function StatsScene() {
  return (
    <section className="stats-scene">
      <div className="stats-row">
        <div className="stat-block reveal">
          <div className="stat-lbl">Proofs verified</div>
          <div className="big-num">
            <span data-count="128402" data-big="1">0</span>
          </div>
          <div className="stat-desc">
            Every record signed, hashed and anchored to a public ledger no actor can rewrite.
          </div>
        </div>
        <div className="stat-block reveal d1">
          <div className="stat-lbl">POT released</div>
          <div className="big-num">
            <span data-count="2.41" data-suffix="M" data-big="1">0</span>
          </div>
          <div className="stat-desc">
            Auto-settled the moment quorum closes — no invoices, no escrow agents, no delays.
          </div>
        </div>
        <div className="stat-block reveal d2">
          <div className="stat-lbl">Audit integrity</div>
          <div className="big-num">
            <span data-count="99.7" data-big="1">0</span>
            <span style={{ fontSize: "0.55em", verticalAlign: "0.18em" }}>%</span>
          </div>
          <div className="stat-desc">
            Across 412 independent verifier nodes, staked against their own reputation.
          </div>
        </div>
      </div>
    </section>
  );
}
