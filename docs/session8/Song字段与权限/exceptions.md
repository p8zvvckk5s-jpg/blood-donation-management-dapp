# Exceptions and acceptance cases

All cases are proposed acceptance tests. Use synthetic records and institution test wallets. On contract rejection, expect no workflow mutation or success event. On API denial, expect no protected payload and an audit entry.

| Case | Setup and action | Expected result |
|---|---|---|
| A01 Wrong hospital pays | Different active hospital calls payment for completed DEMO-001 | Reject, paid=false and no service fee transferred |
| A02 Wrong lab reports | Different active lab submits an approved InLab record result | Reject, result and state unchanged |
| A03 Identity access denied | Signed-in staff has no grant for the requested record, or an admin has only the chain owner role | Deny with generic response, no identity fields, audit outcome |
| A04 QR leak check | Decode label and inspect anonymous browser/API response, chain calldata and events | Locator and simulated public metadata only. No identities, reports, secrets or identity grants |
| A05 Failed eligibility | Assigned lab records an unqualified result, then attempts transfer. Designated hospital pays after completed test | Transfer rejected, sample stays Tested. Exact payment succeeds once |
| A06 Unpaid eligible sample | Transfer qualified Tested record, confirm receipt, record use, then pay | Movement and use succeed while unpaid. Later settlement succeeds once |
| A07 Missing record | Request unknown id in a protected lookup and attempt a contract write | Contract rejects. API uses generic protected response without revealing identity existence |
| A08 Early or duplicate action | Report before approval, approve twice, confirm twice, record use before receipt | Reject each invalid action |
| A09 Payment failure, retry and duplicate | Wrong amount or rejected transfer, then successful exact payment, then repeat | Failure leaves unpaid, retry can succeed, duplicate rejected. Network gas may still apply |
| A10 Successful scoped lookup | Staff has active same-institution membership and valid grant for one alias | Return only that alias, cache disabled, success audit entry |
| A11 Revoked access | Revoke staff/grant and replay lookup with previously valid session | Deny request and log outcome |
| A12 Failed or pending creation | Cancel or revert transaction, then attempt to print formal label | Withhold formal label until confirmed valid record |

