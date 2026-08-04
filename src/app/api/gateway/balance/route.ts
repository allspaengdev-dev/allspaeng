// src/app/api/gateway/balance/route.ts

import { NextResponse } from "next/server";
import { GATEWAY_API_BASE, cleanAddress, isValidEthereumAddress } from "@/lib/gateway";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log("📥 Balance request:", body);
    
    let { walletAddress } = body;
    
    if (!walletAddress) {
      return NextResponse.json(
        { error: "Falta walletAddress" },
        { status: 400 }
      );
    }
    
    // ✅ LIMPIAR DIRECCIÓN
    const cleanAddr = cleanAddress(walletAddress);
    console.log(`📍 Dirección para balance: ${cleanAddr}`);
    
    // ✅ VALIDAR FORMATO
    if (!isValidEthereumAddress(cleanAddr)) {
      return NextResponse.json(
        { error: `Dirección inválida: ${cleanAddr}` },
        { status: 400 }
      );
    }

    // ✅ CONSULTAR SALDO EN GATEWAY USANDO LA DIRECCIÓN DIRECTAMENTE
    const response = await fetch(`${GATEWAY_API_BASE}/v1/balances`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        token: "USDC",
        sources: [{ 
          domain: 26, 
          depositor: cleanAddr  // ✅ USAR LA DIRECCIÓN DIRECTAMENTE
        }],
      }),
    });

    console.log("📤 Gateway response status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Gateway error:", errorText);
      throw new Error(`Error al consultar balance: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log("📥 Gateway response data:", JSON.stringify(data, null, 2));
    
    // ✅ EXTRAER EL BALANCE
    const balances = data.balances || [];
    let totalBalance = 0;
    
    if (balances.length > 0) {
      // ✅ SUMAR TODOS LOS BALANCES (por si hay múltiples)
      totalBalance = balances.reduce((sum: number, item: any) => {
        return sum + parseFloat(item.balance || "0");
      }, 0);
    }
    
    const balance = totalBalance.toFixed(2);

    return NextResponse.json({
      success: true,
      balance: balance,
      formatted: `${balance} USDC`,
      details: balances,
    });

  } catch (error: any) {
    console.error("❌ Error al consultar balance:", error);
    return NextResponse.json(
      { error: error.message || "Error al consultar balance" },
      { status: 500 }
    );
  }
}