// src/lib/circleWallet.ts

import { initiateDeveloperControlledWalletsClient } from "@circle-fin/developer-controlled-wallets";

// ✅ Cliente de Circle
const CIRCLE_API_KEY = process.env.CIRCLE_API_KEY || "";
const CIRCLE_ENTITY_SECRET = process.env.CIRCLE_ENTITY_SECRET || "";

if (!CIRCLE_API_KEY) {
  console.error("❌ ERROR: CIRCLE_API_KEY no está definida");
}
if (!CIRCLE_ENTITY_SECRET) {
  console.error("❌ ERROR: CIRCLE_ENTITY_SECRET no está definida");
}

export const client = initiateDeveloperControlledWalletsClient({
  apiKey: CIRCLE_API_KEY,
  entitySecret: CIRCLE_ENTITY_SECRET,
});

// ✅ Variable para almacenar el Wallet Set ID (se obtiene al crear)
let WALLET_SET_ID: string | null = null;

// ✅ Crear Wallet Set (solo una vez)
export async function createWalletSet(name: string = "ALLSPAENG Wallet Set") {
  try {
    console.log(`🔄 Creando Wallet Set: "${name}"...`);
    const response = await client.createWalletSet({
      name: name,
    });
    
    const walletSet = response.data?.walletSet;
    if (!walletSet || !walletSet.id) {
      throw new Error("No se pudo crear el Wallet Set");
    }
    
    // ✅ Guardar el ID devuelto por Circle
    WALLET_SET_ID = walletSet.id;
    console.log(`✅ Wallet Set creado: ID=${WALLET_SET_ID}`);
    console.log(`📋 Guarda este ID en .env.local como WALLET_SET_ID=${WALLET_SET_ID}`);
    
    return walletSet;
  } catch (error) {
    console.error("❌ Error creando Wallet Set:", error);
    throw error;
  }
}

// ✅ Obtener o crear Wallet Set
export async function getOrCreateWalletSet() {
  // Si ya tenemos el ID, usarlo
  if (WALLET_SET_ID) {
    return WALLET_SET_ID;
  }
  
  // Si está en .env.local, usarlo
  if (process.env.WALLET_SET_ID) {
    WALLET_SET_ID = process.env.WALLET_SET_ID;
    console.log(`✅ Wallet Set ID desde .env: ${WALLET_SET_ID}`);
    return WALLET_SET_ID;
  }
  
  // Si no existe, crear uno nuevo
  console.log("🔄 No hay Wallet Set. Creando uno nuevo...");
  const walletSet = await createWalletSet();
  return walletSet.id;
}

// ✅ Crear Wallet en Arc Testnet
export async function createCircleWallet(walletSetId: string) {
  try {
    console.log(`🔄 Creando wallet en Arc Testnet con walletSetId: ${walletSetId}`);
    
    const response = await client.createWallets({
      walletSetId: walletSetId,
      blockchains: ["ARC-TESTNET"],
      count: 1,
      accountType: "SCA",
    });
    
    console.log("✅ Wallet Circle creada:", response.data?.wallets[0]);
    return response.data?.wallets[0];
  } catch (error) {
    console.error("❌ Error creando wallet:", error);
    throw error;
  }
}

// ✅ Obtener wallet por refId
export async function getWalletByRefId(refId: string) {
  try {
    const response = await client.listWallets({
      refId: refId,
    });
    return response.data?.wallets?.[0] || null;
  } catch (error) {
    console.error("❌ Error obteniendo wallet:", error);
    return null;
  }
}

// ✅ Actualizar wallet con refId
export async function updateWalletRefId(walletId: string, refId: string, name: string) {
  try {
    const response = await client.updateWallet({
      id: walletId,
      refId: refId,
      name: name,
    });
    console.log("✅ Wallet actualizada:", response.data?.wallet);
    return response.data?.wallet;
  } catch (error) {
    console.error("❌ Error actualizando wallet:", error);
    throw error;
  }
}

// ✅ Obtener o crear wallet para un usuario
export async function getOrCreateCircleWallet(userAddress: string) {
  try {
    // ✅ Primero, obtener o crear el Wallet Set
    const walletSetId = await getOrCreateWalletSet();
    
    if (!walletSetId) {
      throw new Error("❌ No se pudo obtener/crear Wallet Set");
    }
    
    console.log(`📋 Usando Wallet Set ID: ${walletSetId}`);

    // 1. Buscar si ya existe una wallet con este refId
    const existingWallet = await getWalletByRefId(userAddress);
    
    if (existingWallet) {
      console.log("✅ Wallet Circle existente:", existingWallet.id);
      return existingWallet;
    }

    // 2. Si no existe, crear una nueva
    console.log("🔄 Creando nueva wallet Circle para:", userAddress);
    const newWallet = await createCircleWallet(walletSetId);
    
    if (!newWallet) {
      throw new Error("No se pudo crear la wallet Circle");
    }

    // 3. Asignar refId al usuario
    await updateWalletRefId(
      newWallet.id,
      userAddress,
      `User ${userAddress.slice(0, 6)}`
    );

    console.log("✅ Wallet Circle creada y asignada:", newWallet.id);
    return newWallet;
  } catch (error) {
    console.error("❌ Error en getOrCreateCircleWallet:", error);
    throw error;
  }
}

// ✅ Obtener balance de la wallet Circle
export async function getCircleWalletBalance(walletId: string) {
  try {
    const response = await client.getWallet({
      id: walletId,
    });
    return response.data?.wallet;
  } catch (error) {
    console.error("❌ Error obteniendo balance:", error);
    return null;
  }
}