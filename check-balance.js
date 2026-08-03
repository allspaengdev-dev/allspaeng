// check-balance.js

const { ethers } = require('ethers');

const RPC_URL = "https://rpc.testnet.arc.network";
const CIRCLE_WALLET = "0x0a9d36f1c6abaa5894c24620241446b033f1851";

async function checkBalance() {
  try {
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const balanceRaw = await provider.getBalance(CIRCLE_WALLET);
    const balanceFormatted = ethers.formatUnits(balanceRaw, 6);
    console.log(`✅ Circle Wallet Balance: ${balanceFormatted} USDC`);
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

checkBalance();