// src/app/api/arc/balance/route.ts

import { NextResponse } from "next/server";
import { ethers } from "ethers";

export async function POST(request: Request) {
  try {
    const { walletAddress } = await request.json();
    if (!walletAddress) {
      return NextResponse.json({ error: "Falta walletAddress" }, { status: 400 });
    }

    // ✅ Usar el RPC de Arc DESDE EL SERVIDOR (sin CORS)
    const provider = new ethers.JsonRpcProvider("https://rpc.testnet.arc.network");
    
    // Obtener balance nativo de Arc (USDC es el token nativo)
    const balanceRaw = await provider.getBalance(walletAddress);
    const balanceFormatted = ethers.formatUnits(balanceRaw, 6);
    
    return NextResponse.json({
      success: true,
      balance: balanceFormatted,
      formatted: `${parseFloat(balanceFormatted).toFixed(2)} USDC`,
    });

  } catch (error: any) {
    console.error("❌ Error al obtener balance de Arc:", error);
    return NextResponse.json(
      { error: error.message || "Error al obtener balance" },
      { status: 500 }
    );
  }
}