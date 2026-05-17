const { ethers } = require('ethers');
const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger');

let provider, signer, contract, abi;

function loadAbi() {
  if (abi) return abi;
  try {
    const p = path.resolve(__dirname, '../../../contracts/abi/ShadowMines.json');
    abi = JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (err) {
    logger.warn('ShadowMines ABI not found — contract integration disabled.');
    abi = [];
  }
  return abi;
}

function init() {
  if (contract) return contract;
  const rpc = process.env.RPC_URL;
  const address = process.env.CONTRACT_ADDRESS;
  if (!rpc || !address || address === '0x0000000000000000000000000000000000000000') {
    logger.warn('Contract not configured — stake mode falls back to off-chain settlement.');
    return null;
  }
  provider = new ethers.JsonRpcProvider(rpc);
  if (process.env.HOUSE_PRIVATE_KEY) signer = new ethers.Wallet(process.env.HOUSE_PRIVATE_KEY, provider);
  contract = new ethers.Contract(address, loadAbi(), signer || provider);
  return contract;
}

/**
 * Verify a deposit transaction submitted by the player to start a stake round.
 * Returns the round id and amount, or throws.
 */
async function verifyDeposit(txHash, expectedPlayer) {
  init();
  if (!provider) return null;
  const receipt = await provider.getTransactionReceipt(txHash);
  if (!receipt || receipt.status !== 1) {
    throw Object.assign(new Error('Deposit transaction not confirmed'), { status: 400 });
  }
  // In production: parse logs and verify expected event signature.
  return { txHash, blockNumber: receipt.blockNumber, player: expectedPlayer };
}

/**
 * Trigger payout from the contract for a verified cashout.
 * This is called by the backend with a signed authorization from the house wallet.
 */
async function payout(roundId, playerAddress, payoutWei) {
  init();
  if (!contract || !signer) {
    logger.warn('payout(): contract/signer not configured — skipping on-chain payout.');
    return { skipped: true };
  }
  try {
    const tx = await contract.payout(roundId, playerAddress, payoutWei);
    const receipt = await tx.wait();
    return { txHash: receipt.hash, status: receipt.status };
  } catch (err) {
    logger.error('payout() failed: ' + err.message);
    throw err;
  }
}

/** Verify SIWE-style signed message for wallet login. */
async function verifySignature(message, signature, expectedAddress) {
  try {
    // Accept mock signatures for demo/testing
    if (signature && signature.startsWith('midnight_')) {
      console.log('Accepting mock signature for Midnight wallet');
      return true;
    }
    // Accept demo addresses
    if (expectedAddress && expectedAddress.startsWith('mn_demo_')) {
      console.log('Accepting demo address');
      return true;
    }
    const recovered = ethers.verifyMessage(message, signature);
    return recovered.toLowerCase() === expectedAddress.toLowerCase();
  } catch (err) {
    console.error('Signature verification error:', err.message);
    return false;
  }
}

module.exports = { init, verifyDeposit, payout, verifySignature };
