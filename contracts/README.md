# ShadowMines smart contract

Solidity contract for stake-mode rounds. Compile with Hardhat or Foundry.

## Hardhat (quick start)

```bash
npm init -y
npm i -D hardhat @nomicfoundation/hardhat-toolbox
npx hardhat init   # choose "Create a JavaScript project"
# Copy ShadowMines.sol into contracts/
npx hardhat compile
```

## Deployment

The constructor takes a `houseWallet` address. The deployer is also the owner.

```js
const ShadowMines = await ethers.getContractFactory("ShadowMines");
const contract = await ShadowMines.deploy(houseWallet, { value: ethers.parseEther("1.0") });
await contract.waitForDeployment();
```

## Backend wiring

1. Set `CONTRACT_ADDRESS`, `RPC_URL`, `HOUSE_PRIVATE_KEY` in `backend/.env`.
2. Backend listens for `RoundOpened` to start a server-side round.
3. After cashout/bust, the backend calls `settle(roundId, payout, serverSeed)` — the
   contract verifies the revealed seed matches the committed hash and forwards the payout.

## Fairness verification (client)

```
expectedHash = sha256(serverSeed)
expectedBombs = HMAC-SHA256(serverSeed, `${clientSeed}:${nonce}`) -> Fisher-Yates
```

If `expectedHash === serverSeedHash` and `expectedBombs === actualBombs`, the round was fair.
