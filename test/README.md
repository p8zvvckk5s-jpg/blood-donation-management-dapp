# Independent v3 regression evidence

## Current result

40 checks passed, 0 failed on an in-process Ganache chain on 29 November 2026. Actual timestamps and artifact hashes are recorded in `results/local-v3-regression.json`. This is a new independent suite, not the missing original 38-check script. Test transaction hashes belong to the temporary local chain and cannot be opened on Sepolia Etherscan.

Run `npm install` then `npm test` from the repository root. Dependencies are pinned in package.json. No public-chain writes are performed. Ganache may report an unavailable native uWS binary and use its JS fallback; the result is determined by explicit assertions.

The suite deploys `build/BloodDonation_v3.bytecode.txt` and uses `build/BloodDonation.abi.json`. It records the SHA-256 of `contracts/BloodDonation.sol` for provenance, but does not claim recompilation proves source-to-bytecode equivalence. Only the controlled lab fixture is compiled by local solc 0.8.30 (Shanghai target).

## Added coverage

- Same-role wrong receiver: prove roleOf is ReceiverHospital, then assert payment reverts with `not your case`, paid is unchanged and lab receives nothing. Separate cases cover service approval and receipt.
- Same-role wrong lab and collection hospital: reject operations on another institution's record.
- Failed payment: send a real local transaction to a rejecting lab fixture; assert receipt status 0, no logs, paid false, no retained funds. Then allow receipt and prove retry succeeds.
- Failed test still payable, unpaid qualified sample can move, and late settlement after use succeeds once.
- Exact fee snapshots and under/overpayment rejection.
- Nonzero patientRef and a demonstrated encoding: keccak256(abi.encode(bytes32 randomSalt, string syntheticAlias)). No identity is used. The contract cannot validate salt quality.
- Role revocation, state-order guards, duplicate actions, zero/unknown inputs, public record readability and 15-field ABI.

## Public deployment check

Run `npm run verify:sepolia` after the local suite. Results are saved in `results/sepolia-deployment-verification.json`. It compares transaction creation input, derived address and live runtime hash with the local-tested bytecode. The public RPC returned no historical receipt, so receipt status and receipt logs are not independently certified. Original deployment metadata and 15-check smoke results are preserved as team-supplied evidence.

## Remaining scope

This is contract behavior testing, not a security audit or frontend/backend end-to-end test. It does not establish medical accuracy, physical custody, backend privacy enforcement or production readiness. Original 38-check history is not reconstructed. A comprehensive malicious multi-record callback/reentrancy campaign remains outside this suite.
