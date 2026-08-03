// src/app/api/circle/balance/route.ts

import { NextResponse } from "next/server";
import { client } from "@/lib/circleWallet";

export async function POST(request: Request) {
  try {
    const { walletId } = await request.json();
    if (!walletId) {
      return NextResponse.json({ error: "Falta walletId" }, { status: 400 });
    }

    // ✅ Usar la API de Circle para obtener el balance (sin CORS)
    const response = await client.getWallet({
      id: walletId,
    });

    const wallet = response.data?.wallet;
    if (!wallet) {
      return NextResponse.json({ error: "Wallet no encontrada" }, { status: 404 });
    }

    // El balance viene en la respuesta de la wallet de Circle
    const balance = wallet.balance || "0";
    
    return NextResponse.json({
      success: true,
      balance: balance,
      formatted: `${parseFloat(balance).toFixed(2)} USDC`,
    });

  } catch (error: any) {
    console.error("❌ Error al obtener balance:", error);
    return NextResponse.json(
      { error: error.message || "Error al obtener balance" },
      { status: 500 }
    );
  }
}