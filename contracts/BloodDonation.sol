// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title  BloodDonation
 * @notice Blood donation process management on Ethereum — Session 8 design (v3).
 *
 * v3 changes vs the deployed Session 7 version:
 *  - createDonation binds lab, receiver and a per-record fee snapshot up front
 *    (no reassignment later; receiver is fixed at creation).
 *  - approveService: the designated receiver explicitly accepts the lab and the
 *    fee before any test result can be recorded.
 *  - Payment: payer = record's receiver, payee = record's lab, fixed feeWei,
 *    allowed only after the test is completed (regardless of qualified), exactly
 *    once. Payment is independent of sample movement: transferred / received /
 *    used records may still be paid (catch-up), but never twice.
 *  - Role.Payer removed: payment authority derives from record ownership.
 *  - Global setServiceFee / treasury removed.
 *
 * Sample state machine (forward-only):
 *   Created --sendToLab--> InLab --recordTest--> Tested
 *           --transferUnit--> Transferred --markTransfused--> Transfused
 * Payment dimension (independent): unapproved -> approved -> payable -> paid.
 *
 * Privacy: on chain we store only ids, participant addresses, statuses,
 * timestamps, hashes and an anonymous patient ref (a hash, never identity
 * text). Donor/recipient identity and lab reports stay off chain.
 */
contract BloodDonation {
    // ---------------------------------------------------------- types
    enum Status { Created, InLab, Tested, Transferred, Transfused }
    enum Role   { None, DonationHospital, Laboratory, ReceiverHospital } // Payer removed

    struct Donation {
        bytes32 donationId;       // business sample id (unique)
        bytes32 recordHash;       // off-chain record checksum
        bytes32 resultHash;       // lab report checksum
        bytes32 patientRef;       // anonymous patient ref (hash, not identity)
        address hospital;         // collection hospital (creator)
        address lab;              // assigned laboratory   (bound at creation)
        address receiver;         // assigned receiver = payer (bound at creation)
        uint256 feeWei;           // service fee snapshot (accepted terms)
        bool    qualified;        // test result
        bool    serviceApproved;  // receiver accepted lab + fee
        bool    paid;             // fee settled exactly once
        bool    receiptConfirmed; // receiver confirmed physical receipt
        Status  status;
        uint256 createdAt;
        uint256 updatedAt;
    }

    // ---------------------------------------------------------- state
    address public owner;

    mapping(address => Role) public roleOf;
    mapping(bytes32 => bool) private donationIdUsed;
    mapping(uint256 => Donation) private donations;
    uint256 public donationCount; // auto-increment, ids start at 1

    // ---------------------------------------------------------- events
    event DonationCreated(uint256 indexed id, address indexed hospital,
                          address lab, address receiver, uint256 feeWei,
                          bytes32 recordHash, uint256 ts);
    event ServiceApproved(uint256 indexed id, address indexed receiver,
                          uint256 feeWei, uint256 ts);
    event SentToLab(uint256 indexed id, address indexed lab, uint256 ts);
    event TestResultRecorded(uint256 indexed id, bytes32 resultHash,
                             bool qualified, uint256 ts);
    event SentToHospital(uint256 indexed id, address indexed receiver, uint256 ts);
    event ReceiptConfirmed(uint256 indexed id, address indexed receiver, uint256 ts);
    event Transfused(uint256 indexed id, bytes32 patientRef, uint256 ts);
    event ServiceFeePaid(uint256 indexed id, address indexed payer, uint256 amount);
    event RoleGranted(address indexed account, uint8 role);

    // ---------------------------------------------------------- modifiers
    modifier onlyOwner()    { require(msg.sender == owner, "not owner"); _; }
    modifier onlyHospital() { require(roleOf[msg.sender] == Role.DonationHospital, "not hospital"); _; }
    modifier onlyLaboratory(){ require(roleOf[msg.sender] == Role.Laboratory, "not lab"); _; }
    modifier onlyReceiver() { require(roleOf[msg.sender] == Role.ReceiverHospital, "not receiver"); _; }
    modifier validId(uint256 id) {
        require(id > 0 && id <= donationCount, "no such donation");
        _;
    }
    modifier onlyOwningHospital(uint256 id) {
        require(donations[id].hospital == msg.sender, "not your donation");
        _;
    }
    modifier onlyAssignedLab(uint256 id) {
        require(donations[id].lab == msg.sender, "not your lab task");
        _;
    }
    modifier onlyAssignedReceiver(uint256 id) {
        require(donations[id].receiver == msg.sender, "not your case");
        _;
    }

    // ---------------------------------------------------------- construction
    constructor() {
        owner = msg.sender;
    }

    // ---------------------------------------------------------- admin
    function setRole(address account, Role role) external onlyOwner {
        require(account != address(0), "zero address");
        roleOf[account] = role;
        emit RoleGranted(account, uint8(role));
    }

    function transferOwnership(address to) external onlyOwner {
        require(to != address(0), "zero address");
        owner = to;
    }

    // ---------------------------------------------------------- create / approve
    /// Create a record and bind lab, receiver and the fee snapshot in one step.
    /// No reassignment is possible afterwards (BR02/BR06).
    function createDonation(
        bytes32 _donationId,
        bytes32 _recordHash,
        address _lab,
        address _receiver,
        uint256 _feeWei
    ) external onlyHospital returns (uint256 id) {
        require(_donationId != bytes32(0), "donation id required");
        require(!donationIdUsed[_donationId], "donation id already used");
        require(_recordHash != bytes32(0), "record hash required");
        require(_lab != address(0) && roleOf[_lab] == Role.Laboratory, "lab not registered");
        require(_receiver != address(0) && roleOf[_receiver] == Role.ReceiverHospital, "receiver not registered");
        require(_feeWei > 0, "fee required");

        donationIdUsed[_donationId] = true;
        id = ++donationCount;
        donations[id] = Donation({
            donationId: _donationId,
            recordHash: _recordHash,
            resultHash: bytes32(0),
            patientRef: bytes32(0),
            hospital: msg.sender,
            lab: _lab,
            receiver: _receiver,
            feeWei: _feeWei,
            qualified: false,
            serviceApproved: false,
            paid: false,
            receiptConfirmed: false,
            status: Status.Created,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });
        emit DonationCreated(id, msg.sender, _lab, _receiver, _feeWei, _recordHash, block.timestamp);
    }

    /// The designated receiver accepts this record's lab and fee.
    /// Allowed at Created or InLab (physical dispatch may precede approval),
    /// but never after the test result is recorded (UC03).
    function approveService(uint256 id)
        external onlyReceiver validId(id) onlyAssignedReceiver(id)
    {
        Donation storage d = donations[id];
        require(d.status == Status.Created || d.status == Status.InLab, "already tested");
        require(!d.serviceApproved, "already approved");
        d.serviceApproved = true;
        d.updatedAt = block.timestamp;
        emit ServiceApproved(id, msg.sender, d.feeWei, block.timestamp);
    }

    // ---------------------------------------------------------- sample movement
    function sendToLab(uint256 id)
        external onlyHospital validId(id) onlyOwningHospital(id)
    {
        Donation storage d = donations[id];
        require(d.status == Status.Created, "bad state");
        d.status = Status.InLab;
        d.updatedAt = block.timestamp;
        emit SentToLab(id, d.lab, block.timestamp);
    }

    /// Test result can only be recorded after the receiver approved the service.
    /// qualified=false terminates normal movement here but the completed test
    /// remains payable (payment dimension is independent).
    function recordTest(uint256 id, bytes32 _resultHash, bool _qualified)
        external onlyLaboratory validId(id) onlyAssignedLab(id)
    {
        Donation storage d = donations[id];
        require(d.status == Status.InLab, "bad state");
        require(d.serviceApproved, "service not approved");
        require(_resultHash != bytes32(0), "result hash required");
        d.resultHash = _resultHash;
        d.qualified = _qualified;
        d.status = Status.Tested;
        d.updatedAt = block.timestamp;
        emit TestResultRecorded(id, _resultHash, _qualified, block.timestamp);
    }

    /// Ship a qualified unit to the receiver bound at creation.
    /// Unpaid records may still move: payment is not a precondition (BR09, P09).
    function transferUnit(uint256 id)
        external onlyLaboratory validId(id) onlyAssignedLab(id)
    {
        Donation storage d = donations[id];
        require(d.status == Status.Tested, "bad state");
        require(d.qualified, "unit not qualified");
        d.status = Status.Transferred;
        d.updatedAt = block.timestamp;
        emit SentToHospital(id, d.receiver, block.timestamp);
    }

    /// Record physical receipt; does not advance status (receiptConfirmed flag).
    function confirmReceipt(uint256 id)
        external onlyReceiver validId(id) onlyAssignedReceiver(id)
    {
        Donation storage d = donations[id];
        require(d.status == Status.Transferred, "bad state");
        require(!d.receiptConfirmed, "receipt already confirmed");
        d.receiptConfirmed = true;
        d.updatedAt = block.timestamp;
        emit ReceiptConfirmed(id, msg.sender, block.timestamp);
    }

    function markTransfused(uint256 id, bytes32 _patientRef)
        external onlyReceiver validId(id) onlyAssignedReceiver(id)
    {
        Donation storage d = donations[id];
        require(d.status == Status.Transferred, "bad state");
        require(d.receiptConfirmed, "receipt not confirmed");
        require(_patientRef != bytes32(0), "patient ref required");
        d.patientRef = _patientRef;   // anonymous ref (hash) — never identity text
        d.status = Status.Transfused;
        d.updatedAt = block.timestamp;
        emit Transfused(id, _patientRef, block.timestamp);
    }

    // ---------------------------------------------------------- payment
    /**
     * Settle the testing service fee. Payer = record's receiver, payee = record's
     * lab, amount = record's feeWei snapshot. Allowed once the test is completed
     * (regardless of qualified) — including after transfer / receipt / use — and
     * exactly once. Not gated on status==Tested alone.
     */
    function payServiceFee(uint256 id)
        external payable onlyReceiver validId(id) onlyAssignedReceiver(id)
    {
        Donation storage d = donations[id];
        require(d.serviceApproved, "service not approved");
        require(d.status >= Status.Tested, "test not completed");
        require(!d.paid, "fee already paid");
        require(msg.value == d.feeWei, "wrong amount");

        d.paid = true;                       // effects before interaction
        d.updatedAt = block.timestamp;
        emit ServiceFeePaid(id, msg.sender, msg.value);

        (bool ok, ) = d.lab.call{value: msg.value}("");   // direct transfer, no escrow
        require(ok, "transfer failed");      // revert unsets paid -> retry allowed
    }

    // ---------------------------------------------------------- views
    function donationExists(uint256 id) external view returns (bool) {
        return id > 0 && id <= donationCount;
    }

    /// Full public record (a struct return keeps the ABI a single tuple and
    /// avoids stack-too-deep on the 14 fields). Public-chain data: the frontend
    /// must not pretend filtering makes it private.
    function getDonation(uint256 id) external view validId(id) returns (Donation memory) {
        return donations[id];
    }

    /// Record ids visible to msg.sender by ownership (not by role alone).
    function getDonationIdsByRole() external view returns (uint256[] memory) {
        Role r = roleOf[msg.sender];
        uint256 n = donationCount;
        uint256[] memory tmp = new uint256[](n);
        uint256 k = 0;
        for (uint256 i = 1; i <= n; i++) {
            Donation storage d = donations[i];
            bool visible = false;
            if (r == Role.DonationHospital && d.hospital == msg.sender) visible = true;
            else if (r == Role.Laboratory && d.lab == msg.sender) visible = true;
            else if (r == Role.ReceiverHospital && d.receiver == msg.sender) visible = true;
            if (visible) tmp[k++] = i;
        }
        uint256[] memory out = new uint256[](k);
        for (uint256 j = 0; j < k; j++) out[j] = tmp[j];
        return out;
    }
}
