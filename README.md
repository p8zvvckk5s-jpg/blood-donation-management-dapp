# Blood Donation Process Management DApp

## Session 8 detailed design review

Group 2 presents its updated design on 2 December 2026. This educational prototype uses fictional records and Sepolia test ETH.

## Business scope

The collection hospital creates a record, binds the lab, designated receiver and fee, generates a label after confirmation, and sends the sample to the lab. The designated receiver approves the service before the assigned lab records a result. Qualified samples may be transferred to that hospital for receipt and use. Failed samples cannot be transferred normally, but completed testing remains payable.

The receiver is also the payer. It pays the assigned lab exactly the per-record fee (demo: 0.001 Sepolia test ETH). Unpaid qualified records may move, and late payment is permitted after transfer, receipt or use. Duplicate payment is rejected. Reassignment and third-party payment are outside this prototype.

## Architecture

- On-chain write: browser frontend, MetaMask, Sepolia RPC, BloodDonation contract.
- Public read: browser frontend through Sepolia RPC, without transaction signing.
- Private identity: frontend, authenticated Web/API, protected database and audit log. Check session, institution, record assignment and field-level grant.
- QR contains only network, approved contract address and numeric record id. It grants no identity access and does not authenticate a physical sample.

## Deployment supplied by the contract lead

- Network: Ethereum Sepolia, chainId 11155111.
- v3 address: 0x64D765c88fB6b7201f6026B60a4AEEAD00Bd98a2.
- Deployment transaction: 0xaf5d666b209ca56c0da254a62fb8d80ad768e3a2b1a4201e7cd0b52f361dbf49.
- Source: contracts/BloodDonation.sol. ABI and metadata: build/.
- Old deployments, including 0x3962…61d9 and 0xdc67…7df1, are not the v3 interface.

## Implementation and validation status

Independent local regression on 29 November 2026: **40 passed, 0 failed**, executed against the exact creation bytecode supplied by the contract lead. Includes a different registered receiver hitting `not your case`, wrong laboratory/collection institution, failed transfers with rollback and retry, unqualified-but-payable testing, late payment, duplicate payment and salted synthetic patient references.

The read-only Sepolia verification confirms chainId 11155111, the creation transaction input matches the supplied bytecode, the deployment address derived from sender/nonce matches v3, and the live runtime SHA-256 matches the runtime exercised by the local suite. The public RPC did not return the historical receipt; no independent receipt-status claim is made. No public-network transaction was sent during these checks.

The lead's original 15-check Sepolia smoke report is retained at `build/smoke-report-v3.json`. It combines real transactions with static rejection calls. The original separately reported 38-check suite was not supplied and is not presented as independently reproduced. The new 40-check suite and its machine-readable result are under `test/`.

Frontend, QR, Web/API, database and end-to-end validation remain planned. AI alerts are optional future work and cannot judge blood safety or execute payments.

## Reproduce the independent checks

Use Node.js 20 or 22 LTS, then:

```sh
npm install
npm test
# Optional read-only RPC check, after npm test:
npm run verify:sepolia
```

Tests use an in-process Ganache chain and temporary local accounts. No real/private key, API token, faucet, external RPC or test ETH is needed for `npm test`. `verify:sepolia` reads public data only. `solc` 0.8.30 compiles the controlled test fixture with Shanghai target; it does not recompile or replace the lead's main-contract artifact, reported as compiled with 0.8.20. See `test/README.md` for evidence boundaries.

## Session 8 ownership

| Member | Module | Slides |
|---|---|---|
| Hua Yujing | Business rules and overall proposal | 1–2 |
| Song Wenjing | Roles, fields and privacy | 3–4 |
| Long Yuan | State machines, contract and security | 5–7 |
| Zhang Chenyu | Web architecture, interactions and validation | 8–10 |

See docs/session8 for the integrated design documents. Sepolia is accepted for the course; an additional cloud deployment is extra credit. Medical identity data, secrets and full clinical reports must not be published. The demo uses fictional data throughout.

## Session 8 presentation

Integrated 10-slide design deck: https://chatgpt.com/codex/pages/page_c2990e8cd660819185405c557c3d79c1

The deck link may require the owner's account. The bilingual per-slide script is public at [docs/session8/presentation-script.md](docs/session8/presentation-script.md). It reflects the independent 40-check result and the remaining frontend/backend work.
