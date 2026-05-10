# Reproduction Guide

Steps to run ProofPort locally and follow the full demo.

---

## Prerequisites

| Tool | Version | Purpose |
|---|---|---|
| Node.js | ≥ 20 | Frontend |
| npm | ≥ 10 | Package manager |
| Rust + cargo | stable | Contract tests |
| cargo-contract | 5.x (v5 tests) / 3.2.0 (v4 deploy) | Build + test |
| Polkadot.js extension | latest | Wallet (optional for mocked demo) |
| portaldot_dev binary | specVersion 1002 | Local devnet (optional) |

---

## 1. Frontend — mocked demo (no node required)

```bash
cd proofport
npm install
npm run dev
```

Open `http://localhost:3000`.

The app runs against in-memory mock state. All flows — create task, submit proof, verify, release — are fully interactive.

---

## 2. Lint and build

```bash
cd proofport
npm run lint
npm run build
```

Both should exit 0 with no errors.

---

## 3. Contract unit tests (ink! v5)

Requires Rust stable + `cargo-contract`.

```bash
# Install cargo-contract if not present
cargo install cargo-contract --version "^5"

cd contracts/impact_escrow
cargo test
```

Expected output: `test result: ok. 18 passed; 0 failed`.

---

## 4. Contract build (ink! v4 — for Portaldot devnet)

Requires `cargo-contract 3.2.0` and `wasm32-unknown-unknown` target.

```bash
rustup target add wasm32-unknown-unknown

# cargo-contract 3.x is required for ink! v4.3
cargo install cargo-contract --version "^3" --force

cd contracts/impact_escrow_ink4
cargo contract build --release
```

Artifacts are written to `target/ink/`.

> **Note**: deployment to the local node is currently blocked — see [KNOWN_ISSUES.md](KNOWN_ISSUES.md).

---

## 5. Local Portaldot devnet (optional)

If you have the `portaldot_dev` binary:

```bash
# Purge any old chain state first
./portaldot_dev purge-chain --dev -y

# Start fresh ephemeral node
./portaldot_dev --dev --tmp --alice
```

The node listens on `ws://127.0.0.1:9944`.

The frontend connects automatically when the wallet is connected and the node is reachable. Because `NEXT_PUBLIC_ESCROW_ADDRESS` is empty, the app stays in mocked mode even when the node is running.

---

## 6. Wallet setup (optional)

1. Install the [Polkadot.js extension](https://polkadot.js.org/extension/)
2. Create or import an account
3. For local devnet: use the development mnemonic or fund via `--alice` account
4. Visit `http://localhost:3000` and click **Connect wallet**

---

## 7. Environment variables

```bash
# proofport/.env.local
NEXT_PUBLIC_ESCROW_ADDRESS=    # leave empty for mocked mode
                                # set to a deployed contract address for live mode
```

---

## Troubleshooting

**`npm run dev` fails with ENOENT**  
Make sure you are running from the `proofport/` subdirectory, not the repo root.

**Wallet extension not detected**  
The app gracefully degrades — click "Explore" to browse tasks without connecting.

**`cargo test` fails with missing host functions**  
Make sure you are on Rust stable and have the `wasm32-unknown-unknown` target: `rustup target add wasm32-unknown-unknown`.

**Node stuck / not producing blocks**  
Run `./portaldot_dev purge-chain --dev -y` and restart with `--tmp`.
