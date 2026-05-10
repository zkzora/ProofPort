# ProofPort

> **On-chain proof escrow for real-world bounties — built for Portaldot.**

Sponsors lock POT. Workers submit signed evidence. Independent verifiers reach quorum. Rewards release automatically when the chain agrees. No middlemen, no disputed invoices, no reversible payouts.

---

## Overview

Most bounty platforms resolve disputes through human judgement — slow, subjective, and opaque. ProofPort replaces that with a verifiable on-chain protocol.

**The three actors:**

| Actor | Role |
|---|---|
| **Sponsor** | Creates a task, defines quorum requirements, locks POT reward in escrow |
| **Worker** | Submits cryptographically-signed evidence (photo+geo, CSV, GitHub tag, sensor log, etc.) |
| **Verifier** | Reviews evidence independently and signs an on-chain approval or rejection |

**The core flow:**

```
Create Task → Lock Escrow → Submit Proof → Verifier Quorum → Auto-Release Reward
```

Every step produces an auditable on-chain record. The escrow contract releases funds deterministically — quorum closes, payment goes out, with no human in the loop.

---

## Why This Matters

Real-world work verification is broken. Supply-chain documentation, field research, data labelling, and infrastructure audits all rely on trust in a single party. When that trust breaks, there is no audit trail and no recourse.

ProofPort makes verification a shared, public, and tamper-proof process:

- **Hash-anchored evidence** — every attachment is SHA-256 hashed into a signed manifest before submission. Integrity is verifiable forever.
- **Staked independent verifiers** — verifiers put POT at stake against their own reputation. Bad approvals are slashable; honest ones earn.
- **Single source of truth** — sponsors, workers, and verifiers all read from the same on-chain log. No exports, no reconciliation, no disputes by email.
- **Deterministic settlement** — the contract pays the moment quorum closes. The code is the escrow agent.

---

## Built for Portaldot

ProofPort is designed from the ground up for the Portaldot ecosystem:

- **POT as gas and reward token** — all bounty rewards are denominated in POT. Gas for contract interactions is paid in POT.
- **ink! smart contract** — the `impact_escrow` contract is written in ink! and targets Portaldot's Substrate-based `pallet-contracts` runtime.
- **Polkadot.js wallet integration** — wallet connection and account management use `@polkadot/extension-dapp` and `@polkadot/api`, standard tooling for the Polkadot/Substrate ecosystem.
- **Reproducible local environment** — the full application stack is demonstrated against a local `portaldot_dev` node (`--dev --tmp`), confirming the integration is Portaldot-specific and not chain-agnostic.

Deployment compatibility findings for the current `portaldot_dev` binary (specVersion 1002) are documented in [KNOWN_ISSUES.md](KNOWN_ISSUES.md).

---

## MVP Features

### Application

| Feature | Status |
|---|---|
| Landing page — hero, proof flow explainer, stats | ✅ |
| Task board — create, filter, stats grid, activity log | ✅ |
| Task detail — submission panel, quorum progress tracker | ✅ |
| Proof submission — hash, metadata, attachment count | ✅ |
| Verifier review queue — approve / reject with comment | ✅ |
| Treasury view — escrowed POT, settlement history | ✅ |
| My Submissions — worker submission history | ✅ |
| Alerts — on-chain event feed | ✅ |
| Settings — wallet, network, and app config | ✅ |

### Wallet & Chain

| Feature | Status |
|---|---|
| Polkadot.js extension connection | ✅ |
| Multi-account selector | ✅ |
| Live balance display | ✅ |
| Chain status indicator | ✅ |
| `@polkadot/api` RPC scaffold (ready for live contract) | ✅ |

### Contract

| Feature | Status |
|---|---|
| ink! v5 contract source (`contracts/impact_escrow/`) | ✅ |
| ink! v4 contract source (`contracts/impact_escrow_ink4/`) | ✅ |
| Unit tests — 18 / 18 passing | ✅ |
| Deployment to local Portaldot devnet | ⚠️ Blocked — see KNOWN_ISSUES.md |

---

## Demo Flow

The full application flow is walkable in a browser. See [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for the complete script (~2m 30s).

1. Open `http://localhost:3000` — landing page with animated network diagram and proof flow explainer
2. Click **Connect wallet** — Polkadot.js extension connects, balance loads
3. Navigate to `/tasks` — task board with live stats, POT escrow totals, activity log
4. Click **+ New Task** — create a task with reward, quorum, and proof type
5. Open a task → **Submit Proof** — attach hash, metadata note, confirm submission
6. Navigate to `/verify` — pending submission appears in the verifier queue
7. Approve — quorum updates, task transitions to `released`, settlement event logged
8. Navigate to `/treasury` — escrowed POT, release history, pending settlement

At every step, on-chain state is represented accurately. Application state runs against an in-memory reducer (`lib/store.tsx`). The `lib/web3/` scaffold is wired; a single environment variable (`NEXT_PUBLIC_ESCROW_ADDRESS`) activates live contract writes when a deployment is available.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Browser (Next.js 16 · React 19 · Tailwind CSS 4)           │
│                                                             │
│  /          /tasks      /tasks/[id]   /verify   /treasury  │
│  Landing    Task board  Task detail   Verifier  Escrow      │
│                                       queue     snapshot    │
│                                                             │
│  lib/store.tsx          — app state (React context reducer) │
│  lib/web3/provider.ts   — wallet + RPC integration layer    │
│  lib/web3/contracts.ts  — contract address + readiness gate │
└────────────────────────────┬────────────────────────────────┘
                             │ @polkadot/api (WebSocket RPC)
                             │ @polkadot/extension-dapp (signer)
                             │
                    ws://127.0.0.1:9944
                    (portaldot_dev --dev --tmp)
                             │
┌────────────────────────────▼────────────────────────────────┐
│  Portaldot node — specVersion 1002                          │
│  pallet-contracts · Substrate runtime                       │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│  impact_escrow (ink!)                                        │
│                                                             │
│  create_task(title, quorum, reward)                         │
│  submit_proof(task_id, hash, metadata)                      │
│  verify_proof(task_id, submission_id, approve)              │
│  release_funds(task_id)                                     │
│                                                             │
│  State: tasks · submissions · escrow_balances               │
│  Escrow lifecycle: locked → pending_release → released      │
└─────────────────────────────────────────────────────────────┘
```

---

## Smart Contract

| Property | Value |
|---|---|
| Contract name | `impact_escrow` |
| Language | ink! (Rust) |
| Versions included | v5.0 (`contracts/impact_escrow/`) · v4.3.0 (`contracts/impact_escrow_ink4/`) |
| Responsibilities | Task escrow, quorum enforcement, proof anchoring, slash logic, auto-settlement |
| Unit tests | 18 / 18 passing |
| Deployment status | Source included · deployment compatibility documented in KNOWN_ISSUES.md |

**Contract interface:**

```rust
// Core messages
fn create_task(title: String, quorum: u8, reward: Balance)
fn submit_proof(task_id: TaskId, proof_hash: Hash, metadata: String)
fn verify_proof(task_id: TaskId, submission_id: SubId, approve: bool)
fn release_funds(task_id: TaskId)

// Escrow state machine
locked → pending_release → released
                        → slashed
```

**Supported proof types:**

`photo+geo` · `csv+signature` · `github-tag` · `link+hash` · `sensor-log` · `document+hash`

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.2.5 (App Router) |
| UI | React 19.2.4, Tailwind CSS 4 |
| Animation | Framer Motion 12 |
| Chain | Portaldot (Substrate, specVersion 1002) |
| Wallet | @polkadot/extension-dapp 0.63.1 |
| RPC client | @polkadot/api 16.5.6 |
| Contract language | ink! v5.0 / v4.3.0 |
| Contract build | cargo-contract 5.x (v5) · 3.2.0 (v4) |
| Language | TypeScript (strict) |

---

## Running the Project

### Prerequisites

| Tool | Version | Required for |
|---|---|---|
| Node.js | ≥ 20 | Frontend |
| npm | ≥ 10 | Package manager |
| Git | any | Clone repo |
| Rust + cargo | stable | Contract tests (optional) |
| Polkadot.js browser extension | latest | Wallet connection (optional) |

---

### Step 1 — Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/proofport.git
cd proofport
```

---

### Step 2 — Install frontend dependencies

```bash
cd proofport
npm install
```

---

### Step 3 — Start the development server

```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

The app runs fully in mocked mode by default — no wallet, no node, no contract required. Every flow (create task, submit proof, verify, release) is interactive immediately.

---

### Step 4 — Connect a wallet *(optional)*

1. Install the [Polkadot.js extension](https://polkadot.js.org/extension/) in your browser
2. Create or import any account
3. Click **Connect wallet** on the landing page or in the sidebar
4. Approve the connection in the extension popup

The app reads your account address and balance. On-chain writes are gated by `NEXT_PUBLIC_ESCROW_ADDRESS` — leave it empty (default) to stay in mocked mode.

---

### Step 5 — Run contract tests *(optional, requires Rust)*

```bash
# Install Rust if needed: https://rustup.rs
rustup target add wasm32-unknown-unknown

# Install cargo-contract
cargo install cargo-contract --version "^5"

# Run tests
cd contracts/impact_escrow
cargo test
```

Expected output:

```
test result: ok. 18 passed; 0 failed; 0 ignored
```

---

### Step 6 — Verify lint and build

```bash
cd proofport
npm run lint    # should exit with no errors
npm run build   # should compile all 10 routes cleanly
```

---

### Step 7 — Run against a local Portaldot node *(optional)*

If you have the `portaldot_dev` binary:

```bash
# Purge any old state
./portaldot_dev purge-chain --dev -y

# Start a fresh ephemeral node
./portaldot_dev --dev --tmp --alice
# → listening on ws://127.0.0.1:9944
```

The frontend connects automatically once a wallet is attached. Chain read (balance, block number) works immediately. Contract writes require a deployed `impact_escrow` address — see [KNOWN_ISSUES.md](KNOWN_ISSUES.md) for current deployment status.

---

### Environment variables

Create `proofport/.env.local` if you need to override defaults:

```bash
# Portaldot node WebSocket endpoint (default: local devnet)
NEXT_PUBLIC_PORTALDOT_WS=ws://127.0.0.1:9944

# Deployed contract address — leave empty for mocked mode
NEXT_PUBLIC_ESCROW_ADDRESS=
```

---

> Full reproduction guide with troubleshooting: **[REPRODUCE.md](REPRODUCE.md)**

---

## Current Status

| Area | Status |
|---|---|
| Frontend — all routes, flows, and components | ✅ Complete |
| Wallet connection and chain read integration | ✅ Complete |
| ink! contract source (v4 + v5) | ✅ Included |
| Contract unit tests | ✅ 18 / 18 passing |
| `npm run lint` | ✅ Passes |
| `npm run build` | ✅ Passes (10 routes, TypeScript clean) |
| Demo flow | ✅ Walkable end-to-end |
| Contract deployment | ⚠️ Tooling compatibility blocker — documented |
| Live contract address | — Not claimed |

The on-chain write integration (`lib/web3/`) is architecturally complete. Activating it requires one environment variable pointing to a deployed contract address. The deployment blocker is a tooling compatibility issue between `substrate-interface 1.8.1` / `cargo-contract 3.x` and the available `portaldot_dev` binary — not a design or logic issue with the contract itself.

---

## Known Limitations

Contract deployment to the current `portaldot_dev` binary (specVersion 1002, V9 metadata) is blocked by a `pallet-contracts` API incompatibility with modern tooling. Seven distinct deployment approaches were attempted and the findings are fully documented with exact error messages, root cause analysis, and the specific tooling changes that would unblock deployment.

Full diagnosis: **[KNOWN_ISSUES.md](KNOWN_ISSUES.md)**

---

## Repository Contents

```
ProofPort/
├── README.md                  This file
├── DEMO_SCRIPT.md             2m 30s walkthrough script for reviewers
├── REPRODUCE.md               Exact reproduction steps
├── KNOWN_ISSUES.md            Deployment compatibility analysis
│
├── proofport/                 Next.js frontend application
│   ├── app/                   App Router pages (/, /tasks, /verify, /treasury, …)
│   ├── components/            UI components (dashboard, tasks, verify, layout, …)
│   ├── lib/
│   │   ├── store.tsx          Application state (React context reducer)
│   │   ├── mock-data.ts       Seed data for demo
│   │   ├── types.ts           Shared TypeScript types
│   │   └── web3/              Chain integration (provider, contracts, config)
│   └── .env.local             NEXT_PUBLIC_ESCROW_ADDRESS (empty — no deployment)
│
└── contracts/
    ├── impact_escrow/         ink! v5 contract (recommended)
    │   ├── lib.rs
    │   ├── Cargo.toml
    │   └── README.md
    └── impact_escrow_ink4/    ink! v4.3.0 contract (targets portaldot_dev)
        ├── lib.rs
        └── Cargo.toml
```

---

## License

MIT — open source, auditable, forkable.

---

*ProofPort · Portaldot Hackathon 2026*
