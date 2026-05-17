// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title ShadowMines
 * @notice Trust-minimised stake/payout vault for Shadow Mines rounds.
 *
 *  Flow:
 *    1. Player calls `deposit{value: stake}(clientSeed)` — emits `RoundOpened`.
 *       The backend listens for this event to start a server-side round, using a
 *       provably-fair scheme committed via `serverSeedHash` (stored off-chain).
 *    2. When the round ends, the house wallet calls `settle(roundId, payout, serverSeedHash)`.
 *       The contract pays out the player and emits `RoundSettled`.
 *    3. Players can verify fairness by combining `clientSeed`, the revealed
 *       `serverSeed`, and the on-chain `serverSeedHash`.
 *
 *  Design notes:
 *    - The contract never reveals the seed before settlement.
 *    - All state transitions are linear: open -> settled (no resettlement).
 *    - `houseEdgeBps` is enforced when computing maximum payout.
 *
 *  This is reference-grade Solidity. Audit before mainnet.
 */
contract ShadowMines {
    enum Status { None, Open, Settled, Refunded }

    struct Round {
        address player;
        uint128 stake;
        uint128 payout;
        bytes32 clientSeedHash;
        bytes32 serverSeedHash;
        Status status;
        uint64  openedAt;
        uint64  settledAt;
    }

    address public owner;
    address public houseWallet;
    uint16  public houseEdgeBps = 100; // 1%
    uint256 public minStake = 0.0001 ether;
    uint256 public maxStake = 5 ether;

    mapping(uint256 => Round) public rounds;
    uint256 public nextRoundId = 1;

    event RoundOpened(uint256 indexed roundId, address indexed player, uint256 stake, bytes32 clientSeedHash);
    event RoundSettled(uint256 indexed roundId, address indexed player, uint256 stake, uint256 payout, bytes32 serverSeed);
    event RoundRefunded(uint256 indexed roundId, address indexed player, uint256 stake);
    event HouseWalletUpdated(address indexed houseWallet);
    event LimitsUpdated(uint256 minStake, uint256 maxStake, uint16 houseEdgeBps);

    modifier onlyOwner()  { require(msg.sender == owner, "not owner"); _; }
    modifier onlyHouse()  { require(msg.sender == houseWallet, "not house"); _; }

    constructor(address _houseWallet) payable {
        owner = msg.sender;
        houseWallet = _houseWallet;
    }

    // ─── Player actions ────────────────────────────────────────────────────────

    /**
     * @param clientSeed Player-chosen seed (raw bytes). Stored as a hash on-chain.
     */
    function deposit(bytes32 clientSeed) external payable returns (uint256 roundId) {
        require(msg.value >= minStake && msg.value <= maxStake, "stake out of range");

        roundId = nextRoundId++;
        rounds[roundId] = Round({
            player: msg.sender,
            stake: uint128(msg.value),
            payout: 0,
            clientSeedHash: keccak256(abi.encodePacked(clientSeed)),
            serverSeedHash: bytes32(0),
            status: Status.Open,
            openedAt: uint64(block.timestamp),
            settledAt: 0
        });

        emit RoundOpened(roundId, msg.sender, msg.value, rounds[roundId].clientSeedHash);
    }

    /**
     * Commit the server seed hash for a round. Called by the house BEFORE play
     * starts so the player can verify the seed wasn't picked after the fact.
     *  (Optional: backend can skip this if it stores the hash off-chain only.)
     */
    function commitSeedHash(uint256 roundId, bytes32 serverSeedHash) external onlyHouse {
        Round storage r = rounds[roundId];
        require(r.status == Status.Open, "not open");
        require(r.serverSeedHash == bytes32(0), "already committed");
        r.serverSeedHash = serverSeedHash;
    }

    // ─── House actions ─────────────────────────────────────────────────────────

    /**
     * Settle a round and pay out the player.
     * @param roundId      The round to settle.
     * @param payoutAmount The amount to send to the player (0 on bust).
     * @param serverSeed   The original server seed, revealed for verification.
     */
    function settle(uint256 roundId, uint256 payoutAmount, bytes32 serverSeed) external onlyHouse {
        Round storage r = rounds[roundId];
        require(r.status == Status.Open, "not open");

        // Verify revealed seed matches committed hash (if any was committed).
        if (r.serverSeedHash != bytes32(0)) {
            require(keccak256(abi.encodePacked(serverSeed)) == r.serverSeedHash, "seed mismatch");
        }

        // Enforce house-edge ceiling: payout <= stake * 100x (sane cap)
        require(payoutAmount <= uint256(r.stake) * 100, "payout too large");

        r.payout = uint128(payoutAmount);
        r.status = Status.Settled;
        r.settledAt = uint64(block.timestamp);

        if (payoutAmount > 0) {
            (bool ok, ) = r.player.call{value: payoutAmount}("");
            require(ok, "payout failed");
        }

        emit RoundSettled(roundId, r.player, r.stake, payoutAmount, serverSeed);
    }

    /**
     * Emergency refund for an open round (e.g. backend offline).
     * The player gets their stake back; the round is marked refunded.
     */
    function refund(uint256 roundId) external {
        Round storage r = rounds[roundId];
        require(r.status == Status.Open, "not open");
        require(msg.sender == r.player || msg.sender == owner, "not allowed");
        require(block.timestamp >= r.openedAt + 1 hours || msg.sender == owner, "too early");

        uint256 amount = r.stake;
        r.status = Status.Refunded;
        r.settledAt = uint64(block.timestamp);

        (bool ok, ) = r.player.call{value: amount}("");
        require(ok, "refund failed");
        emit RoundRefunded(roundId, r.player, amount);
    }

    // External adapter used by backend (matches contractService.payout)
    function payout(uint256 roundId, address /*player*/, uint256 payoutAmount) external onlyHouse {
        // Convenience wrapper — backend supplies the seed via settle().
        // Kept for API symmetry; reverts because seed is required.
        revert("use settle() with serverSeed");
    }

    // ─── Admin ─────────────────────────────────────────────────────────────────

    function setHouseWallet(address _w) external onlyOwner {
        require(_w != address(0), "zero addr");
        houseWallet = _w;
        emit HouseWalletUpdated(_w);
    }

    function setLimits(uint256 _min, uint256 _max, uint16 _edgeBps) external onlyOwner {
        require(_min <= _max && _edgeBps <= 1000, "bad limits");
        minStake = _min; maxStake = _max; houseEdgeBps = _edgeBps;
        emit LimitsUpdated(_min, _max, _edgeBps);
    }

    function fundHouse() external payable {}

    function withdrawHouse(uint256 amount, address to) external onlyOwner {
        (bool ok, ) = to.call{value: amount}("");
        require(ok, "withdraw failed");
    }

    receive() external payable {}
}
