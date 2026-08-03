// src/app/api/circle/wallet/route.ts

import { NextResponse } from "next/server";
import { getOrCreateCircleWallet } from "@/lib/circleWallet";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userAddress } = body;

    if (!userAddress) {
      return NextResponse.json(
        { error: "Falta userAddress" },
        { status: 400 }
      );
    }

    console.log("📥 Creando/obteniendo wallet para:", userAddress);

    const wallet = await getOrCreateCircleWallet(userAddress);

    return NextResponse.json({
      success: true,
      wallet: {
        id: wallet.id,
        address: wallet.address,
        blockchain: wallet.blockchain,
        state: wallet.state,
      },
    });
  } catch (error: any) {
    console.error("❌ Error en /api/circle/wallet:", error);
    return NextResponse.json(
      { error: error.message || "Error al obtener wallet" },
      { status: 500 }
    );
  }
}