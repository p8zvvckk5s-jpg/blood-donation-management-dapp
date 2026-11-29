# Privacy and project data flow

![Project data-flow preview](../diagrams/privacy-flow.png)

```mermaid
flowchart TD
  Q[DEMO QR: chain, contract and index] --> B[Staff browser / project front end]
  B -->|Load pages, login and request identity fields| A[Project Web/API]
  B -->|Read contract state, receipts and events| N[Sepolia RPC node]
  B -->|Request transaction signature| M[MetaMask]
  M -->|Submit signed transaction| N
  N -->|Read and execute on Sepolia| C[BloodDonation contract]
  A --> V{Valid session, active role, matching institution and scoped grant?}
  V -->|Yes, query by record locator| D[(Protected DB: synthetic mapping and reports)]
  D -->|Return allowed fields to API| A
  V -->|No| X[Generic denial, no protected fields]
  A -->|Filtered response| B
  X --> B
  A -->|Log success or denial| L[(Protected access log)]
```

**Public path.** After creation finalizes, the browser generates/downloads the DEMO label from the validated locator. A scan opens a record view. The app loads over HTTPS and reads public contract state and event history through Sepolia RPC. Staff authorize writes in MetaMask. The wallet submits the signed transaction through RPC and the contract checks role, record assignment and state. The front end refreshes both status dimensions from confirmed results.

**Protected path.** A staff user signs in through the Web/API. The design requires authenticated organization membership and a server-controlled session (secure, HttpOnly, SameSite cookie with expiry and revocation is one option). The API validates the locator against the allowed network/deployment, resolves the confirmed assignment from trusted chain state or a verified projection, and evaluates active membership, matching institution, requested fields and a current record grant. Wallet connection and QR possession alone confer no identity access. Use a parameterized DB lookup, filter allowed fields on the server, use HTTPS and `Cache-Control: no-store`, and log outcomes without protected content. Deny by default when the assignment or authorization cannot be confirmed. Use generic denial for unauthorized or unknown protected records and restrict audit-log access. Adopt equivalent authorization for writes and report access. The DB stays behind the API with service credentials and restricted access.

**Success and failure.** For DEMO-001, authorized collection staff may receive SYN-D-17 by grant. Another organization, an anonymous scanner or a chain administrator without a grant receives no identity fields. The role registry and staff identity authorization have separate owners. Revocations apply on the next request. QR links can be copied and cannot establish custody or authenticity.

**Status.** Session 8 proposed Web/API and DB design. Provider, schema and API routes await Zhang Chenyu's interface decision.

