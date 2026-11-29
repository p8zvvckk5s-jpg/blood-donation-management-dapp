# Session 8 contract design

Active v3 address: 0x64D765c88fB6b7201f6026B60a4AEEAD00Bd98a2 on Sepolia. Source and ABI are in contracts/ and build/.

Five states: Created, InLab, Tested, Transferred, Transfused. Receipt is a separate flag. Collection hospital creates and sends; assigned lab tests and transfers qualified units; designated receiver approves service, pays, confirms receipt and records use. Role and record assignment are both checked. Lab, receiver and fee are bound at creation with no reassignment.

Payment is receiver-to-lab, exact feeWei, once, after service approval and testing. Failed testing blocks transfer but remains payable. Payment never gates movement. CEI sets paid before external transfer, and failed transfer reverts the whole transaction. See test/README.md for independently executed coverage and boundaries.

getDonation returns 15 fields. hospital/resultHash/paid are canonical names. testCompleted is derived from status>=Tested; enum ordering must stay frozen. Numeric id differs from bytes32 donationId. patientRef is supplied as nonzero bytes32; the privacy design requires a salted synthetic reference generated off chain. Contract checks do not ensure anonymity or salt quality.

See session8/Song字段与权限/data-fields.md and session8/Hua业务设计 for business and privacy rules. Frontend/backend integration remains planned.
