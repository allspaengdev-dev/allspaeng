// src/lib/gateway.ts

import { initiateDeveloperControlledWalletsClient } from "@circle-fin/developer-controlled-wallets";
import { ethers } from "ethers";

// ✅ CONSTANTES DE GATEWAY
export const GATEWAY_WALLET_ADDRESS = "0x0077777d7EBA4688BDeF3E311b846F25870A19B9";
export const ARC_USDC = "0x3600000000000000000000000000000000000000";
export const GATEWAY_API_BASE = "https://gateway-api-testnet.circle.com";

// ✅ VERIFICAR QUÉ ESTÁ LEYENDO NEXT.JS
console.log("🔍 ==== VERIFICANDO VARIABLES DE ENTORNO ====");
console.log("🔑 CIRCLE_API_KEY:", process.env.CIRCLE_API_KEY ? "✅ DEFINIDA" : "❌ UNDEFINED");
console.log("🔑 CIRCLE_ENTITY_SECRET length:", process.env.CIRCLE_ENTITY_SECRET?.length);
console.log("🔑 CIRCLE_ENTITY_SECRET value:", process.env.CIRCLE_ENTITY_SECRET);
console.log("🔑 ENTITY_SECRET (fallback):", process.env.ENTITY_SECRET ? "✅ DEFINIDA" : "❌ UNDEFINED");
console.log("🔍 ==== FIN VERIFICACIÓN ====");

// ✅ Variables de entorno
const CIRCLE_API_KEY = process.env.CIRCLE_API_KEY || "";
const ENTITY_SECRET = process.env.CIRCLE_ENTITY_SECRET || process.env.ENTITY_SECRET || "";

// ✅ Validación
if (!CIRCLE_API_KEY) {
  console.error("❌ ERROR: CIRCLE_API_KEY no está definida");
}
if (!ENTITY_SECRET) {
  console.error("❌ ERROR: CIRCLE_ENTITY_SECRET no está definida");
}
if (ENTITY_SECRET && ENTITY_SECRET.length !== 64) {
  console.error(`❌ ERROR: ENTITY_SECRET tiene ${ENTITY_SECRET.length} caracteres, debe tener 64`);
}

// ✅ Cliente de Circle
export const client = initiateDeveloperControlledWalletsClient({
  apiKey: CIRCLE_API_KEY,
  entitySecret: ENTITY_SECRET,
});

// ✅ Función para formatear USDC (6 decimales)
export function parseBalance(value: string): bigint {
  try {
    const cleanValue = value.trim();
    const amount = ethers.parseUnits(cleanValue, 6);
    console.log(`📊 parseBalance: ${cleanValue} -> ${amount.toString()}`);
    return amount;
  } catch (error) {
    console.error("❌ Error en parseBalance:", error);
    return BigInt(0);
  }
}

// ✅ Función para validar dirección Ethereum
export function isValidEthereumAddress(address: string): boolean {
  if (!address) return false;
  const cleanAddress = address.trim().toLowerCase();
  return /^0x[a-f0-9]{40}$/.test(cleanAddress);
}

// ✅ Función para limpiar dirección
export function cleanAddress(address: string): string {
  if (!address) return "";
  return address.trim().toLowerCase();
}

// ✅ Función para esperar confirmación de transacción
export async function waitForTxCompletion(txId: string, label: string) {
  console.log(`⏳ Esperando ${label} (txId=${txId})...`);
  
  let attempts = 0;
  const maxAttempts = 60;
  
  while (attempts < maxAttempts) {
    attempts++;
    try {
      const { data } = await client.getTransaction({ id: txId });
      const state = data?.transaction?.state;
      
      console.log(`📊 Estado (${attempts}/${maxAttempts}): ${state}`);
      
      if (state === "COMPLETE" || state === "CONFIRMED") {
        console.log(`✅ ${label} completado`);
        return data.transaction;
      }
      
      if (state === "FAILED" || state === "DENIED" || state === "CANCELLED") {
        throw new Error(`❌ ${label} falló: ${state}`);
      }
      
      await new Promise((resolve) => setTimeout(resolve, 3000));
    } catch (error) {
      console.error(`Error en ${label}:`, error);
      throw error;
    }
  }
  
  throw new Error(`❌ ${label} expiró después de ${maxAttempts} intentos`);
}