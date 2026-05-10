# Known Issues

## Contract deployment blocked on local Portaldot devnet

**Status**: Blocked — not a bug in the application logic  
**Impact**: On-chain integration unavailable; demo runs in mocked mode  
**Contract address**: None — `NEXT_PUBLIC_ESCROW_ADDRESS` is empty

---

### Summary

After exhaustive debugging we confirmed that contract deployment to the local `portaldot_dev` node (specVersion 1002) is blocked by a combination of four incompatibilities between the current tooling stack and the node's `pallet-contracts` version. None of these are fixable without either updating the node binary or using a live testnet.

---

### Root causes

#### 1. Metadata version mismatch (V9 vs V14)

The local node exposes **V9 SCALE metadata**. Modern tooling (`substrate-interface 1.8.1`, `cargo-contract 5.x`) requires V14 type-info metadata to auto-discover parameter types. Without V14 metadata, the library cannot determine the correct encoding for `Weight`, `Code`, or `storage_deposit_limit`.

#### 2. Old `Weight` type — single `u64`, not Weight V2 struct

The node's `pallet-contracts` uses the pre-Weight-V2 API: `gas_limit` is a single **Compact\<u64\>** (8 bytes SCALE-encoded). All modern tooling encodes `Weight` as a two-field struct `{ref_time: u64, proof_size: u64}` (Weight V2, introduced in Substrate ~0.9.33). Passing the V2 struct causes a decode error; passing a plain `u64` causes `substrate-interface` to append a `storage_deposit_limit` byte that the old node does not expect.

**Confirmed by raw `state_call`**: when the payload is constructed manually with `gas_limit` as a plain little-endian `u64` and **no** `storage_deposit_limit` field, the `ContractsApi::instantiate` dry-run returns a `DispatchError::Other` (all gas consumed) rather than a codec error. This proves the codec path is correct but the node rejects the WASM for a different reason (see item 4).

#### 3. `substrate-interface` enforces `storage_deposit_limit` unconditionally

`substrate-interface 1.8.1` raises `ValueError: Runtime Call param 'storage_deposit_limit' is missing` if the field is omitted. The old pallet-contracts API has no SDL parameter. There is no supported way to suppress this check without monkey-patching the library's internal type resolver.

#### 4. `ContractCode.deploy()` uses wrong parameter names

The high-level `ContractCode.deploy()` helper constructs the extrinsic with `value` and `storage_deposit_limit` kwargs that match the modern pallet-contracts API. The old node's extrinsic expects `endowment` and no SDL. Passing `value` results in `ValueError: Parameter 'endowment' not specified`; swapping to `endowment` breaks the modern tooling's type-resolution path.

---

### Experiments run

| # | Method | Gas encoding | SDL | Outcome |
|---|---|---|---|---|
| A | `runtime_call` | `None` (Option::None, 1 byte) | `None` | `Could not decode Code, variant doesn't exist` |
| B | `runtime_call` | plain `u64` (8 bytes) | `None` | `Input buffer has still data left after decoding!` |
| C | `runtime_call` | Weight V2 struct | `None` | `TypeError: int() argument must be a string…` |
| D | raw `state_call` | Option\<Weight\> | None | `Could not decode Code, variant doesn't exist` |
| E | `runtime_call` | plain `u64` | omitted | `ValueError: storage_deposit_limit missing` |
| F | raw `state_call` | plain `u64` LE, no SDL | — | Codec pass → `DispatchError::Other` (gas exhausted) |
| G | `ContractCode.deploy()` | auto | auto | `ValueError: Parameter 'endowment' not specified` |

Experiment F (raw `state_call` with manually assembled SCALE payload) is the furthest progress: the RPC endpoint accepted the codec and returned a meaningful dispatch error rather than a decode error. The dispatch error (`Other`) with all gas consumed on a ~15 KB WASM file — even a 100-byte minimal contract — suggests the node's WASM executor rejects the uploaded code before execution, likely because `cargo-contract 3.2.0` generates WASM that targets a different host-function interface than what this node version expects.

---

### Portaldot testnet

`wss://testnet-rpc.portaldot.io` — DNS does not resolve (testnet is not live as of 2026-05-09). Deployment to testnet was not possible.

---

### What would unblock deployment

Any one of the following:

1. **Updated Portaldot node binary** with V14 metadata and Weight V2 (`pallet-contracts >= 0.9.33`)
2. **Live Portaldot testnet** at `wss://testnet-rpc.portaldot.io`
3. **A pinned older `cargo-contract`** (pre-2.x) that generates WASM matching the old host-function interface — requires investigation

Once `NEXT_PUBLIC_ESCROW_ADDRESS` is populated with a live contract address the full on-chain flow in `lib/web3/` will activate automatically. No frontend changes are required.

---

### Impact on the demo

The frontend, wallet connection, and all UI flows are unaffected. The app runs against `lib/store.tsx` (React context reducer with mock seed data). All escrow state transitions — lock, submit, verify, release — are demonstrable in the browser without a chain connection.
