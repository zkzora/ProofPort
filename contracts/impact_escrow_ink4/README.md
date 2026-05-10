# ImpactEscrow — ProofPort MVP Contract

ink! v5 smart contract for the ProofPort protocol, targeting **Portaldot Testnet only**.

---

## Overview

`ImpactEscrow` implements a three-party escrow flow:

```
Sponsor  →  create_task (payable)   → funds locked on-chain
Worker   →  submit_proof            → proof hashes recorded
Verifiers → review_submission (×N) → quorum triggers auto-release
```

Once the approval count reaches `verifier_quorum`, the contract automatically transfers the reward to the worker. Hard-rejection (majority of `verifier_target` votes to reject) marks the submission finalized with status `Rejected`.

---

## Prerequisites

| Tool | Version |
|---|---|
| Rust | stable (≥ 1.75) |
| `cargo-contract` | v4+ |
| `rustup` target | `wasm32-unknown-unknown` |

```bash
# Install Rust target
rustup target add wasm32-unknown-unknown

# Install cargo-contract
cargo install cargo-contract --version "^4" --locked
```

---

## Build

```bash
cd contracts/impact_escrow
cargo contract build --release
```

Output artifacts are placed in `target/ink/`:
- `impact_escrow.wasm`  — contract bytecode
- `impact_escrow.json`  — ABI / metadata
- `impact_escrow.contract` — bundled deployment artifact

---

## Tests

Unit tests run in the standard Rust test harness (no node required):

```bash
cd contracts/impact_escrow
cargo test
```

Covered scenarios (18 tests):
- Task creation with correct and incorrect funding
- Zero / invalid quorum rejection
- Proof submission guards (unfunded, already has submission, wrong state)
- Deadline enforcement
- Review — approval accumulation and quorum trigger
- Reward released event sequence
- Hard-rejection logic (majority of `verifier_target`)
- Duplicate review guard
- Getter messages

---

## Deploy to Portaldot Testnet

> **Testnet only.** There is no mainnet support and no mainnet fallback.

### 1. Get testnet tokens

Visit the Portaldot testnet faucet (ask in the team Discord) and fund your SS58 account with POT.

### 2. Deploy via `cargo-contract`

```bash
cargo contract instantiate \
  --constructor new \
  --suri "//Alice" \
  --url wss://testnet-rpc.portaldot.io \
  --execute
```

Replace `//Alice` with your actual account suri or use `--suri` with a mnemonic.

### 3. Note the contract address

The CLI prints the instantiated contract address after deployment. Copy it — you will need it for the frontend config:

```
# C:\ProofPort\proofport\.env.local
NEXT_PUBLIC_ESCROW_ADDRESS=<your-deployed-address>
```

---

## Message Reference

### `create_task` (payable)

```
create_task(reward, deadline, verifier_quorum, verifier_target, proof_type, manifest_hash) → Result<TaskId>
```

| Param | Type | Notes |
|---|---|---|
| `reward` | `Balance` | Planck units. Transferred value must be ≥ reward. |
| `deadline` | `u64` | Block number deadline. Pass `0` for no deadline. |
| `verifier_quorum` | `u32` | Minimum approvals for release. Must be > 0 and ≤ target. |
| `verifier_target` | `u32` | Expected total verifier count. Used for hard-reject threshold. |
| `proof_type` | `String` | Short descriptor e.g. `"photo+geo"`. |
| `manifest_hash` | `[u8; 32]` | SHA-256 of the off-chain task manifest. |

### `submit_proof`

```
submit_proof(task_id, proof_hash, metadata_hash) → Result<SubmissionId>
```

One active submission per task. Task must be `Open` and funded.

### `review_submission`

```
review_submission(submission_id, approved: bool) → Result<()>
```

Each account may only vote once per submission. Quorum triggers auto-release.

### Read-only getters

- `get_task(task_id)` → `Option<Task>`
- `get_submission(submission_id)` → `Option<Submission>`
- `task_count()` → `u64`
- `submission_count()` → `u64`
- `quorum_progress(submission_id)` → `Option<(u32, u32)>` — `(approvals, quorum)`
- `has_reviewed(submission_id, verifier)` → `bool`

---

## Events

| Event | Trigger |
|---|---|
| `TaskCreated` | New task instantiated |
| `TaskFunded` | Escrow funded (emitted alongside TaskCreated in MVP) |
| `ProofSubmitted` | Worker submitted proof |
| `ProofApproved` | Verifier cast approval vote |
| `ProofRejected` | Verifier cast rejection vote |
| `QuorumReached` | Approval count hit quorum threshold |
| `RewardReleased` | Transfer to worker executed |
| `TaskFinalized` | Task reached terminal state (Released or Rejected) |

---

## Happy Path (end-to-end)

```
1. Sponsor: create_task(reward=10_000_000_000_000, deadline=0, quorum=3, target=5, ...)
   → emits TaskCreated + TaskFunded
   → returns task_id = 0

2. Worker:  submit_proof(task_id=0, proof_hash=..., metadata_hash=...)
   → emits ProofSubmitted
   → returns submission_id = 0

3. Verifier A: review_submission(submission_id=0, approved=true)  → approvals=1
4. Verifier B: review_submission(submission_id=0, approved=true)  → approvals=2
5. Verifier C: review_submission(submission_id=0, approved=true)  → approvals=3 ≥ quorum
   → emits QuorumReached + RewardReleased + TaskFinalized
   → 10 POT transferred to worker
```

---

## Error Reference

| Error | Meaning |
|---|---|
| `TaskNotFound` | Invalid task id |
| `SubmissionNotFound` | Invalid submission id |
| `TaskNotFunded` | Task exists but escrow not funded |
| `TaskAlreadyFunded` | Attempted to fund twice |
| `TaskAlreadyFinalized` | Task already in terminal state |
| `SubmissionAlreadyFinalized` | Submission already resolved |
| `TaskAlreadyHasSubmission` | One active submission per task (MVP) |
| `DuplicateReview` | Account already voted on this submission |
| `QuorumInvalid` | quorum = 0 or quorum > target |
| `InsufficientFunding` | Transferred value < reward |
| `Unauthorized` | Reserved for future role checks |
| `TransferFailed` | Chain transfer to worker failed |
| `DeadlinePassed` | Submission after block deadline |
| `InvalidState` | Task not in expected state for operation |

---

## Architecture Notes

- **One submission per task (MVP):** Simplifies state management. Multi-round retry is a Phase 5+ concern.
- **No role whitelist:** Any account may verify in this MVP. A verifier registry contract is planned for Phase 5.
- **Funding at creation:** Reward is locked when `create_task` is called. Separate top-up is not supported in MVP.
- **Hard-reject threshold:** `floor(verifier_target / 2) + 1` rejections mark the submission hard-rejected.
- **Testnet only:** The Portaldot Testnet RPC is `wss://testnet-rpc.portaldot.io`. No mainnet config exists in this codebase.
