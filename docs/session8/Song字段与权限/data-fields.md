# Data dictionary — frozen against BloodDonation v3 ABI

Version: 2026-11-29. Confirmed against the delivered v3 ABI and source, not an independent on-chain verification.
Sepolia chainId: 11155111. Deployment: 0x64D765c88fB6b7201f6026B60a4AEEAD00Bd98a2.
All records and identity aliases are fictional. Public chain fields remain observable regardless of UI filtering.

## 1. Contract record: getDonation(uint256 id) returns one tuple with 15 fields

| ABI field | Solidity type | Meaning / storage | Read access | Write rule |
|---|---|---|---|---|
| donationId | bytes32 | Unique synthetic business sample ID / chain | Public | Collection hospital supplies once at creation |
| recordHash | bytes32 | Integrity commitment to synthetic off-chain record / chain | Public | Nonzero, fixed at creation |
| resultHash | bytes32 | Integrity commitment to synthetic report / chain | Public | Assigned lab supplies a nonzero value in recordTest, after service approval and sendToLab |
| patientRef | bytes32 | Commitment to a synthetic off-chain recipient reference / chain | Public | Designated receiver supplies a nonzero value in markTransfused, after receipt. Proposed encoding uses a random salt and canonical synthetic reference; salt and mapping stay protected off chain. Contract checks nonzero only, not whether it is salted. No anonymity guarantee. |
| hospital | address | Collection institution that created this record / chain | Public | Derived from msg.sender at creation; fixed |
| lab | address | Assigned lab and fee recipient / chain | Public | Bound at creation; fixed |
| receiver | address | Designated receiving hospital and payer / chain | Public | Bound at creation; fixed |
| feeWei | uint256 | Per-record fee snapshot / chain | Public | Fixed at creation; demo 1000000000000000 wei (0.001 test ETH) |
| qualified | bool | Simulated test outcome / chain | Public | Assigned lab writes once; meaningful only after test completion |
| serviceApproved | bool | Hospital accepted lab and fee / chain | Public | Designated receiver approves once in Created or InLab |
| paid | bool | Successful settlement flag / chain | Public | payServiceFee sets true; rejected or failed transfer reverts changes |
| receiptConfirmed | bool | Designated hospital confirmed receipt / chain | Public | Set once in Transferred; does not advance status |
| status | enum Status (ABI uint8) | Created=0, InLab=1, Tested=2, Transferred=3, Transfused=4 / chain | Public | Contract enforces forward transitions and institutional assignment |
| createdAt | uint256 | Creation block timestamp, Unix seconds / chain | Public | Contract sets at creation |
| updatedAt | uint256 | Most recent record mutation timestamp, Unix seconds / chain | Public | Contract updates on workflow actions, service approval and payment |

## 2. Locator, registry and derived values (not additional tuple fields)

| Field | Meaning and demo example | Storage | Who may read | Who may write and why |
|---|---|---|---|---|
| chainId | Sepolia 11155111 | QR / app config / DB key | Public | Maintainer pins the approved network |
| contractAddress | 0x64D765c88fB6b7201f6026B60a4AEEAD00Bd98a2 | QR / app config / DB key | Public | Maintainer pins the v3 deployment; old deployments are separate |
| id | uint256 internal index, starts at 1 | Chain lookup key / QR / DB key | Public | Contract assigns at creation. Different from bytes32 donationId |
| roleOf(address) | None=0, DonationHospital=1, Laboratory=2, ReceiverHospital=3 | Chain mapping outside the Donation tuple | Public | Contract owner calls setRole. One role per wallet. None removes business-role eligibility; no separate chain active field |
| owner | Contract administrator address | Chain, outside tuple | Public | Deployment / transferOwnership. Does not automatically grant protected identity access |
| testCompleted | Derived status >= Tested (numeric status >= 2), including unqualified Tested records | UI / API derived condition, not a stored ABI field | Public | Recompute from confirmed chain state; depends on frozen v3 enum ordering |
| Received label | status == Transferred && receiptConfirmed | UI derived label | Public | No Received enum state |
| transaction hash / event / block time | Receipts, logs and block metadata | Chain receipt / event / block | Public | Network assigns tx metadata; contract emits events. ServiceFeePaid has no explicit timestamp, use block time |

## 3. Protected off-chain data

| Field | Meaning and demo example | Storage | Who may read | Who may write and why |
|---|---|---|---|---|
| report and nonce | Identity-free synthetic report and randomly generated commitment nonce | Protected DB | Assigned lab and staff with explicit report grant | Assigned lab submits through protected service. Nonce stays private. |
| donorAlias / recipientAlias | SYN-D-17 / SYN-R-04 | Protected DB identity mapping | Creator's granted staff / designated hospital's granted staff respectively | Scoped staff manage their own fields. Recipient alias is optional and tied to simulated use. |
| Staff account and membership | STAFF-DEMO-07, institution and active status | Protected DB / auth service | Account owner where applicable and authorized steward | Steward provisions and revokes membership. Authentication secrets stay server-side. |
| Record grant | Staff, locator, field scope, purpose, expiry | Protected DB | Steward and authorization service | Steward grants/revokes. Scope is evaluated on each request. |
| Access audit | Timestamp, staff ID if known, internal locator reference, outcome and reason code | Protected DB audit store | Authorized audit staff | API appends on success and denial. No identity values, credentials or raw payloads. |

**QR payload example** `https://demo.example/record/11155111/C-DEMO/42` uses a reserved domain and symbolic address. The printed label says DEMO. Generate only after confirmed creation. Reprinting reproduces the same locator. The label contains no identity, credentials, report, or access token and can be copied.

**Report commitment proposal** Hash a versioned canonical encoding of the synthetic report plus a random nonce. Authorized verifiers recompute with protected inputs. A hash supports integrity checking and has no general anonymity guarantee. Public metadata can be correlated. Keep real identities and real clinical material out of the entire demo, including logs and source control.


