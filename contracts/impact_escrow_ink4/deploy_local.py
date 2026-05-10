"""
ProofPort — local deploy isolation script.

ContractsApi v5 expects gas_limit: Option<Weight> (1+16 bytes for Some, 1 byte for None).
Sending a plain u64 (8 bytes) misaligns every field after gas_limit because
the first byte 0x00 is read as Option::None but 7 extra bytes remain.

Experiments:
  A. u64 gas_limit (original baseline — confirms decode panic)
  B. None gas_limit  (Option::None = 0x00 — should fix alignment)
  C. Weight struct via custom type registry

If all fail, runs the minimal contract isolation test.
"""

from pathlib import Path
import sys
import time
import json
import hashlib

from substrateinterface import Keypair, SubstrateInterface
from substrateinterface.contracts import ContractCode


WS_URL     = "ws://127.0.0.1:9944"
SIGNER_URI = "//Alice"

ARTIFACTS_DIR   = Path("/tmp/proofport-impact-ink4-v320/ink")
METADATA_FILE   = ARTIFACTS_DIR / "impact_escrow.json"
WASM_FILE       = ARTIFACTS_DIR / "impact_escrow.wasm"

MINIMAL_DIR     = Path("/tmp/ie_minimal/ink")
MINIMAL_META    = MINIMAL_DIR / "minimal.json"
MINIMAL_WASM    = MINIMAL_DIR / "minimal.wasm"

CONSTRUCTOR     = "new"
DRY_GAS_U64     = 500_000_000_000                                          # old Weight (u64)
DRY_GAS_NONE    = None                                                     # Option<Weight>::None
DRY_GAS_STRUCT  = {"ref_time": 500_000_000_000, "proof_size": 1_000_000}  # Weight v2 struct

# Custom type registry so substrate-interface can encode Option<Weight>.
WEIGHT_TYPES = {
    "types": {
        "Weight": {
            "type": "struct",
            "type_mapping": [
                ["ref_time", "Compact<u64>"],
                ["proof_size", "Compact<u64>"],
            ],
        },
    },
}

PASS = "\033[92mPASS\033[0m"
FAIL = "\033[91mFAIL\033[0m"
INFO = "\033[94mINFO\033[0m"


# ── SCALE encoding helpers ────────────────────────────────────────────────────

def ink_selector(name: str) -> bytes:
    """First 4 bytes of BLAKE2b-256(name) — matches ink! v4 selector."""
    return hashlib.blake2b(name.encode(), digest_size=32).digest()[:4]


def scale_compact(value: int) -> bytes:
    """SCALE compact integer encoding."""
    if value < 64:
        return bytes([value << 2])
    elif value < 16384:
        return (((value << 2) | 1) & 0xFFFF).to_bytes(2, "little")
    elif value < 1073741824:
        return (((value << 2) | 2) & 0xFFFFFFFF).to_bytes(4, "little")
    else:
        n = (value.bit_length() + 7) // 8
        return bytes([(n - 4) << 2 | 3]) + value.to_bytes(n, "little")


def scale_vec(data: bytes) -> bytes:
    """SCALE length-prefixed byte vector."""
    return scale_compact(len(data)) + data


def scale_option_some(inner: bytes) -> bytes:
    return b"\x01" + inner


def scale_option_none() -> bytes:
    return b"\x00"


def build_contracts_api_payload(
    origin_pubkey: bytes,
    value: int,
    ref_time: int,
    proof_size: int,
    wasm_bytes: bytes,
    constructor_data: bytes,
    salt: bytes,
) -> bytes:
    """
    ContractsApi v5 layout: gas_limit=Option<Weight>, with storage_deposit_limit.
    Used by Experiment D. Kept for reference.
    """
    buf = bytearray()
    buf += origin_pubkey
    buf += value.to_bytes(16, "little")
    buf += scale_option_some(
        scale_compact(ref_time) + scale_compact(proof_size)
    )
    buf += scale_option_none()                             # storage_deposit_limit = None
    buf += b"\x00"                                         # Code::Upload variant = 0
    buf += scale_vec(wasm_bytes)
    buf += scale_vec(constructor_data)
    buf += scale_vec(salt)
    return bytes(buf)


def build_contracts_api_payload_u64(
    origin_pubkey: bytes,
    value: int,
    gas_limit_u64: int,
    wasm_bytes: bytes,
    constructor_data: bytes,
    salt: bytes,
) -> bytes:
    """
    Older ContractsApi layout: gas_limit=u64 (plain 8-byte LE), NO storage_deposit_limit.

    Evidence: gas=u64 via runtime_call gives "buffer has still data left" with
    exactly 1 leftover byte (the SDL=None byte substrate-interface appends).
    That means gas, code, data, and salt all decode correctly — only the extra
    SDL byte is unexpected.  This layout drops SDL entirely.
    """
    buf = bytearray()
    buf += origin_pubkey                            # AccountId (32 bytes)
    buf += value.to_bytes(16, "little")             # Balance u128 (16 bytes)
    buf += gas_limit_u64.to_bytes(8, "little")      # u64 gas_limit (8 bytes, fixed)
    # NO storage_deposit_limit
    buf += b"\x00"                                  # Code::Upload variant = 0
    buf += scale_vec(wasm_bytes)                    # wasm bytes
    buf += scale_vec(constructor_data)              # constructor calldata
    buf += scale_vec(salt)                          # salt
    return bytes(buf)


def dry_run(substrate, keypair, wasm_bytes: bytes, data_hex: str, salt_hex: str, gas_limit,
            include_sdl: bool = True):
    """Call ContractsApi.instantiate dry-run. Returns (ok, result_or_error)."""
    wasm_hex = "0x" + wasm_bytes.hex()
    params = {
        "origin": keypair.ss58_address,
        "value":  0,
        "gas_limit": gas_limit,
        "code": {"Upload": wasm_hex},
        "data": data_hex,
        "salt": salt_hex,
    }
    if include_sdl:
        params["storage_deposit_limit"] = None
    print(f"  gas_limit : {gas_limit}")
    print(f"  data      : {data_hex}")
    print(f"  data_len  : {(len(data_hex) - 2) // 2} bytes")
    try:
        result = substrate.runtime_call("ContractsApi", "instantiate", params)
        return True, result
    except Exception as exc:
        return False, exc


def experiment(label: str, substrate, keypair, wasm_bytes: bytes, data_hex: str, gas_limit,
               include_sdl: bool = True):
    salt = "0x" + f"exp-{label}-{int(time.time())}".encode().hex()
    print(f"\n{'─'*60}")
    print(f"EXPERIMENT {label}")
    print(f"{'─'*60}")
    ok, res = dry_run(substrate, keypair, wasm_bytes, data_hex, salt, gas_limit, include_sdl=include_sdl)
    if ok:
        val = getattr(res, "value", None)
        gas_req = None
        if isinstance(val, dict):
            ok_val = val.get("Ok") or val.get("ok") or {}
            gas_req = ok_val.get("gas_required") if isinstance(ok_val, dict) else None
            gas_req = gas_req or val.get("gas_required")
        print(f"  [{PASS}] dry-run succeeded")
        print(f"  result value : {val}")
        print(f"  gas_required : {gas_req}")
        return True, gas_req
    else:
        print(f"  [{FAIL}] dry-run failed")
        print(f"  error : {type(res).__name__}: {res}")
        return False, None


# ── Main ──────────────────────────────────────────────────────────────────────

def main():
    print(f"[{INFO}] Connecting to {WS_URL} ...")
    substrate = SubstrateInterface(
        url=WS_URL,
        ss58_format=42,
        type_registry_preset="substrate-node-template",
        type_registry=WEIGHT_TYPES,
    )
    substrate.init_runtime()
    print(f"[{INFO}] Runtime: {substrate.name} — spec {substrate.get_block_runtime_version(substrate.get_chain_head())}")

    keypair = Keypair.create_from_uri(SIGNER_URI)
    print(f"[{INFO}] Signer: {keypair.ss58_address}")

    # ── Check files ───────────────────────────────────────────────────────────
    if not METADATA_FILE.exists() or not WASM_FILE.exists():
        print(f"[{FAIL}] Missing artifacts at {ARTIFACTS_DIR}")
        return 1

    wasm_bytes = WASM_FILE.read_bytes()
    meta_json  = json.loads(METADATA_FILE.read_text())

    print(f"[{INFO}] Contract wasm: {len(wasm_bytes)} bytes")
    print(f"[{INFO}] ink! version in metadata: "
          + str(meta_json.get("version", meta_json.get("source", {}).get("language", "?"))))

    # Load code via substrate-interface to use its encoder
    code = ContractCode.create_from_contract_files(
        wasm_file=str(WASM_FILE),
        metadata_file=str(METADATA_FILE),
        substrate=substrate,
    )

    # ── Compute constructor data three ways ───────────────────────────────────

    # A: library with args={}  (original baseline)
    try:
        data_a = code.metadata.generate_constructor_data(name=CONSTRUCTOR, args={}).to_hex()
    except Exception as e:
        data_a = None
        print(f"[{FAIL}] A: generate_constructor_data(args={{}}) raised: {e}")

    # B: library with args=None
    try:
        data_b = code.metadata.generate_constructor_data(name=CONSTRUCTOR, args=None).to_hex()
    except Exception as e:
        data_b = None
        print(f"[{FAIL}] B: generate_constructor_data(args=None) raised: {e}")

    # C: raw 4-byte ink! selector only
    selector = ink_selector(CONSTRUCTOR)
    data_c = "0x" + selector.hex()

    print(f"\n[{INFO}] Constructor data comparison:")
    print(f"  A (args={{}})   : {data_a}")
    print(f"  B (args=None)  : {data_b}")
    print(f"  C (raw 4-byte) : {data_c}")

    # Run each data variant with both gas_limit formats (u64 and Weight struct).
    # The runtime is ContractsApi v5 which expects Option<Weight>, but
    # substrate-interface 1.8.x may only be able to encode a plain u64 here.
    results = {}

    # Use only the canonical 4-byte selector (all three data variants are identical).
    selector_bytes = bytes.fromhex(data_c[2:])  # strip 0x

    # Experiments A–C via runtime_call (gas_limit encoding variants).
    data_hex = data_c
    for gas_label, gas_val in [
        ("None  (Option::None → 0x00)", DRY_GAS_NONE),
        ("u64   (plain 8-byte — baseline)", DRY_GAS_U64),
        ("struct (Weight v2 via type registry)", DRY_GAS_STRUCT),
    ]:
        key = gas_label.split()[0]
        label = f"gas={gas_label}"
        ok, gas = experiment(label, substrate, keypair, wasm_bytes, data_hex, gas_val)
        results[key] = (ok, gas, data_hex, gas_val)
        if ok:
            break

    # Experiment D — bypass runtime_call entirely.
    # Manually SCALE-encode every field and call state_call directly.
    # Uses Option<Weight> for gas_limit + SDL — hypothesis v5 API.
    print(f"\n{'─'*60}")
    print("EXPERIMENT D  raw state_call  Option<Weight> gas + SDL")
    print(f"{'─'*60}")
    salt_bytes = f"exp-D-{int(time.time())}".encode()
    raw_payload = build_contracts_api_payload(
        origin_pubkey=keypair.public_key,
        value=0,
        ref_time=DRY_GAS_U64,
        proof_size=1_000_000,
        wasm_bytes=wasm_bytes,
        constructor_data=selector_bytes,
        salt=salt_bytes,
    )
    print(f"  payload_len : {len(raw_payload)} bytes")
    print(f"  payload_hex : {raw_payload.hex()[:80]}…")
    try:
        rpc_result = substrate.rpc_request(
            "state_call",
            ["ContractsApi_instantiate", "0x" + raw_payload.hex()],
        )
        raw_hex = rpc_result.get("result", "")
        print(f"  [{PASS}] state_call returned result")
        print(f"  raw_result : {raw_hex[:120]}…")
        results["D"] = (True, None, data_hex, None)
    except Exception as exc:
        print(f"  [{FAIL}] state_call failed")
        print(f"  error : {type(exc).__name__}: {exc}")
        results["D"] = (False, None, data_hex, None)

    # Experiment F — raw state_call with u64 gas, NO storage_deposit_limit.
    # Hypothesis: runtime has older ContractsApi with gas_limit=u64 and no SDL.
    # Evidence: gas=u64 via runtime_call gives exactly 1 leftover byte ("buffer
    # has still data left") — that leftover byte is the SDL=None that
    # substrate-interface always appends.  Sending raw bytes without SDL should
    # decode cleanly.
    print(f"\n{'─'*60}")
    print("EXPERIMENT F  raw state_call  u64 gas, NO SDL")
    print(f"{'─'*60}")
    salt_f = f"exp-F-{int(time.time())}".encode()
    payload_f = build_contracts_api_payload_u64(
        origin_pubkey=keypair.public_key,
        value=0,
        gas_limit_u64=DRY_GAS_U64,
        wasm_bytes=wasm_bytes,
        constructor_data=selector_bytes,
        salt=salt_f,
    )
    print(f"  payload_len : {len(payload_f)} bytes")
    print(f"  payload_hex : {payload_f.hex()[:80]}…")
    print(f"  gas bytes   : {payload_f[48:56].hex()}  (u64 LE at offset 48)")
    try:
        rpc_result_f = substrate.rpc_request(
            "state_call",
            ["ContractsApi_instantiate", "0x" + payload_f.hex()],
        )
        raw_hex_f = rpc_result_f.get("result", "")
        print(f"  [{PASS}] state_call returned result")
        print(f"  raw_result : {raw_hex_f[:200]}")
        results["F"] = (True, None, data_hex, DRY_GAS_U64)
    except Exception as exc:
        print(f"  [{FAIL}] state_call failed")
        print(f"  error : {type(exc).__name__}: {exc}")
        results["F"] = (False, None, data_hex, DRY_GAS_U64)

    # Experiment E — same as u64 but WITHOUT storage_deposit_limit field.
    # Hypothesis: the Portaldot runtime's ContractsApi.instantiate does not have
    # storage_deposit_limit as a parameter. The 1-byte None we're sending for it
    # is the exact leftover byte that causes "Input buffer has still data left."
    print(f"\n{'─'*60}")
    print("EXPERIMENT E  gas=u64  NO storage_deposit_limit")
    print(f"{'─'*60}")
    ok_e, gas_e = experiment("E  no-SDL  gas=u64", substrate, keypair, wasm_bytes, data_hex,
                             DRY_GAS_U64, include_sdl=False)
    results["E"] = (ok_e, gas_e, data_hex, DRY_GAS_U64)

    # ── Find first success and deploy for real ────────────────────────────────
    winner = next((v for v in results.values() if v[0]), None)

    if winner:
        ok, gas_req, winning_data, winning_gas = winner
        print(f"\n[{PASS}] A dry-run experiment succeeded.")

        # gas_req comes from runtime_call parse; state_call experiments leave it None.
        # Fall back to the gas we successfully used in the dry-run.
        if gas_req is None:
            gas_req = winning_gas or DRY_GAS_U64
            print(f"[{INFO}] gas_required not parsed from response — "
                  f"using dry-run gas={gas_req} as deployment gas_limit")

        salt = "0x" + f"deploy-{int(time.time())}".encode().hex()

        # Inspect what Contracts.instantiate_with_code expects in this runtime.
        print(f"\n[{INFO}] Inspecting Contracts.instantiate_with_code params from metadata...")
        try:
            meta = substrate.get_metadata_call_function("Contracts", "instantiate_with_code")
            if meta:
                for field in meta.get("args") or meta.get("fields") or []:
                    print(f"  param: {field}")
        except Exception as e:
            print(f"  (could not read metadata: {e})")

        # Try compose_call without SDL first (matches older pallet-contracts API).
        # If that raises a missing-param error, fall back to including SDL=None.
        print(f"\nDeploying for real with gas={gas_req} data={winning_data} ...")
        for attempt, call_params in enumerate([
            # Attempt 1: no SDL (matches older runtime where SDL panics)
            {
                "endowment": 0,
                "gas_limit": gas_req,
                "code": "0x" + wasm_bytes.hex(),
                "data": winning_data,
                "salt": salt,
            },
            # Attempt 2: with SDL=None (newer API)
            {
                "endowment": 0,
                "gas_limit": gas_req,
                "storage_deposit_limit": None,
                "code": "0x" + wasm_bytes.hex(),
                "data": winning_data,
                "salt": salt,
            },
        ], start=1):
            print(f"  Attempt {attempt}: params={list(call_params.keys())}")
            try:
                call = substrate.compose_call(
                    call_module="Contracts",
                    call_function="instantiate_with_code",
                    call_params=call_params,
                )
                print(f"  [{PASS}] compose_call succeeded")
                break
            except Exception as ce:
                print(f"  [{FAIL}] compose_call error: {ce}")
                call = None
        if call is None:
            print(f"[{FAIL}] All compose_call attempts failed — cannot deploy.")
            return 1
        extrinsic = substrate.create_signed_extrinsic(call=call, keypair=keypair)
        receipt = substrate.submit_extrinsic(extrinsic, wait_for_inclusion=True)

        print(f"Extrinsic: {receipt.extrinsic_hash}")
        print(f"Success  : {receipt.is_success}")
        for ev in receipt.triggered_events:
            try:
                print(f"EVENT {ev.event_module.name}.{ev.event.name}: {ev.params}")
            except Exception:
                print(f"EVENT_RAW {getattr(ev, 'value', ev)}")

        if not receipt.is_success:
            print(f"[{FAIL}] {receipt.error_message}")
            return 1

        # Extract contract address
        addr = None
        for ev in receipt.triggered_events:
            try:
                if ev.event_module.name == "Contracts" and ev.event.name == "Instantiated":
                    for p in ev.params:
                        if p.get("name") == "contract":
                            addr = p["value"]
            except Exception:
                pass
        if addr:
            print(f"\n[{PASS}] CONTRACT ADDRESS: {addr}")
            # Write to env.local for frontend
            env_path = Path("/mnt/c/ProofPort/proofport/.env.local")
            if env_path.exists():
                txt = env_path.read_text()
                import re
                txt = re.sub(r"NEXT_PUBLIC_ESCROW_ADDRESS=.*", f"NEXT_PUBLIC_ESCROW_ADDRESS={addr}", txt)
                env_path.write_text(txt)
                print(f"[{INFO}] Wrote address to {env_path}")
        else:
            print(f"[{FAIL}] Instantiated event not found — address unknown")
        return 0

    # ── All 3 failed — run minimal contract test ──────────────────────────────
    print(f"\n{'═'*60}")
    print("ALL EXPERIMENTS FAILED — Running minimal contract isolation")
    print(f"{'═'*60}")

    if not MINIMAL_META.exists() or not MINIMAL_WASM.exists():
        print(f"[{FAIL}] Minimal contract artifacts not found at {MINIMAL_DIR}")
        print("  Build it first:")
        print("    wsl -d Ubuntu -- bash -c 'cd /tmp/ie_minimal && ~/.cargo/bin/cargo contract build --release 2>&1'")
        return 1

    min_wasm = MINIMAL_WASM.read_bytes()
    min_data = "0x" + ink_selector("new").hex()
    print(f"  minimal wasm : {len(min_wasm)} bytes")
    print(f"  minimal data : {min_data}")

    ok_m = False
    for gas_label, gas_val in [("u64", DRY_GAS_U64), ("struct", DRY_GAS_STRUCT)]:
        ok_m, _ = experiment(f"MINIMAL  raw selector  gas={gas_label}", substrate, keypair, min_wasm, min_data, gas_val)
        if ok_m:
            break

    print(f"\n{'═'*60}")
    print("CONCLUSION")
    print(f"{'═'*60}")
    if ok_m:
        print(f"[{PASS}] Minimal contract PASSES — blocker is specific to ImpactEscrow ABI/encoding.")
        print("  Next: diff ImpactEscrow vs minimal metadata; look for complex types in constructor selector.")
    else:
        print(f"[{FAIL}] Minimal contract ALSO FAILS — blocker is node/runtime compatibility.")
        print("  Evidence: even the simplest zero-arg constructor panics with the same error.")
        print("  Recommended escalation to Portaldot team:")
        print()
        print("  Subject: pallet-contracts ContractsApi.instantiate decode panic on local devnet")
        print()
        print("  We are attempting to deploy an ink! v4 contract using substrate-interface 1.8.1.")
        print("  ContractsApi.instantiate dry-run panics with:")
        print("    'Input buffer has still data left after decoding!'")
        print("  This occurs even for a zero-arg constructor sending only a 4-byte selector.")
        print("  Please share:")
        print("    1. The binary commit / build of portaldot_dev that was tested with contracts")
        print("    2. The expected ink! version (v4 or v5)")
        print("    3. The expected cargo-contract version")
        print("    4. The expected substrate-interface version (if Python SDK)")
        print("    5. A known-working minimal deploy example / test script")

    return 1


if __name__ == "__main__":
    sys.exit(main())
