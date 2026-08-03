import { initiateDeveloperControlledWalletsClient } from "@circle-fin/developer-controlled-wallets";

const client = initiateDeveloperControlledWalletsClient({
  apiKey: process.env.CIRCLE_API_KEY!,
  entitySecret: process.env.CIRCLE_ENTITY_SECRET!,
});

async function main() {
  const response = await client.createWalletSet({
    name: "Mi Wallet Set",
  });
  console.log("WALLET_SET_ID:", response.data?.walletSet?.id);
}

main();