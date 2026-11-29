# Role and record permissions

Blood Donation Process Management · Session 8 proposed design · Song Wenjing

For existing records, the contract checks that the record exists, the caller has the active role, the caller equals the institution stored on that record, and the workflow guard passes. One authorized test wallet represents each institution. A collection hospital becomes the recorded creator when it creates a record. Every “Deny” below applies even if the caller knows the sample ID.

| Action | Collection hospital | Lab / blood bank | Receiving hospital | Administrator | Success guard and effect |
|---|---|---|---|---|---|
| Create | Allow with active role | Deny | Deny | Deny | Unique nonempty ID, eligible lab and hospital, fixed fee. Store creator and assignments. |
| Send to lab | Allow for own record | Deny | Deny | Deny | Created → InLab. Destination is the assigned lab. |
| Approve service | Deny | Deny | Allow if designated | Deny | Created or InLab, once. Set serviceApproved for the bound lab and fee. |
| Record test | Deny | Allow if assigned | Deny | Deny | InLab and approved, once. Store outcome and report commitment, move to Tested. |
| Transfer | Deny | Allow if assigned | Deny | Deny | Tested and qualified. Transfer to the designated hospital, regardless of payment. |
| Confirm receipt | Deny | Deny | Allow if designated | Deny | Transferred and not previously confirmed. Set receiptConfirmed. |
| Record use | Deny | Deny | Allow if designated | Deny | Transferred and receipt confirmed. Move to Transfused once. |
| Pay test fee | Deny | Deny | Allow if designated | Deny | Approved, test complete, unpaid and exact fee. Pay assigned lab and commit paid status once. |
| Read protected identity | Allow own donor alias with explicit grant | Deny identity by default | Allow own recipient alias with explicit grant | Deny by default | Server checks active staff membership, purpose, record and field grant. All outcomes logged. |
| Register/revoke organization roles | Deny | Deny | Deny | Allow contract owner | Manage institutional eligibility. Identity grants are managed by the authorized backend data steward. |

Identity policy is the proposed least-privilege demo default. A lab may access its assigned simulated report through a separate scoped grant. Each wallet holds one on-chain role in v3. A staff member acting in different institutional roles uses the corresponding authorized wallets. Every action still checks the record relationship. All public contract fields, calldata and events are observable, including by users with no organization role.

