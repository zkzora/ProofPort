# Demo Script — ProofPort (2–3 min)

> **Setup**: run `npm run dev` in `proofport/`, open `http://localhost:3000`, have Polkadot.js browser extension installed with any account.

---

## 0 — Open (10 s)

Open the landing page. Let the hero animation settle — point out the cinematic particle field and the live "Quorum engine" network diagram.

> "This is ProofPort — a proof-of-work escrow platform built on Portaldot. Sponsors lock POT, workers submit signed evidence, verifiers reach quorum on-chain. The escrow releases automatically."

---

## 1 — Connect wallet (20 s)

Click **Connect wallet** in the top-right corner.

- Polkadot.js extension pops up → approve the connection
- Button changes to **Open app**

> "Wallet connected via @polkadot/extension-dapp. The app reads the active account and will use it as the signer for any future on-chain calls — once a contract is deployed. For this demo the escrow runs in mocked mode."

---

## 2 — Browse the task board (30 s)

Click **Create Task** or navigate to `/tasks`.

Point out:
- **Stats grid** — active tasks, awaiting verification, escrowed POT, quorum success rate
- **Task list** — categories, reward amounts, quorum progress bars, deadlines
- **Activity log** on the right — live event feed with tx hashes and verifier signatures
- **Escrow card** — total locked POT, recent releases

> "Every task has a quorum threshold. Here you can see 'Cold-chain Rotterdam → Hamburg' needs 4 of 5 verifiers. The escrow is locked until quorum closes."

---

## 3 — Create a task (30 s)

Click **+ New Task**.

Fill in:
- Title: `Infrastructure survey — Portaldot node 7`
- Category: `Infrastructure`
- Proof type: `photo+geo`
- Reward: `500` POT
- Quorum: `3`
- Deadline: any future date

Click **Create Task** → new task appears in the list instantly.

> "A sponsor creates the task and the reward gets locked in the escrow contract. In production this fires an `instantiate` call to the impact_escrow ink! contract. The contract stores the task on-chain and holds the POT until quorum closes."

---

## 4 — Submit a proof (30 s)

Click on any `open` task to open the detail view.

Click **Submit Proof**. Fill in:
- Proof link: any URL
- Metadata note: `Camera: Pixel 8, GPS ±4m, timestamp verified`
- Toggle "I confirm the hash of all attachments…"

Click **Submit** → status changes to `submitted`, activity log shows the new event.

> "The worker hashes all attachments into a signed manifest. In production that manifest hash is written to the contract via `submit_proof`."

---

## 5 — Verify and close quorum (30 s)

Navigate to `/verify`.

The pending submission from step 4 appears in the queue. Click **Approve**, optionally add a comment.

Repeat approval two more times (switch to another task in the queue if needed) to demonstrate quorum closing.

Navigate back to `/tasks` — the task status is now `released` and the activity log shows the settlement event with a tx hash.

> "When the quorum threshold is met the contract auto-releases the escrow to the worker. No human intermediary, no invoice, no delay."

---

## 6 — Treasury view (20 s)

Navigate to `/treasury`.

Point out:
- **Escrowed POT** — total locked across all active tasks
- **Released (30d)** / **Slashed (30d)**
- **Pending settlement** — next payout in the queue
- **Median settlement time**

> "The treasury view gives sponsors and auditors a live snapshot of every unit of value in the system."

---

## 7 — Contract source (20 s)

> "The full ink! contract is at `contracts/impact_escrow/`. The v5 version has 18 of 18 unit tests passing. The v4 version targets the local Portaldot devnet. Deployment is blocked by a pallet-contracts API compatibility gap documented in KNOWN_ISSUES.md — the on-chain integration is ready to activate the moment a contract address is available."

---

## Close (10 s)

> "ProofPort — proof you can verify on-chain. Built for Portaldot."

---

*Total: ~2 min 30 s*
