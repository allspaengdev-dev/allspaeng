import { NextResponse } from "next/server";
import { ethers } from "ethers";

const RPC_URL = "https://rpc.testnet.arc.network";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fromAddress, toAddress, amount } = body;

    if (!fromAddress || !toAddress || !amount) {
      return NextResponse.json(
        { error: "Faltan parámetros" },
        { status: 400 }
      );
    }

    console.log(`💰 Transferencia automática: ${amount} USDC`);
    console.log(`📤 Desde: ${fromAddress}`);
    console.log(`📥 Hacia: ${toAddress}`);

    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(process.env.CIRCLE_ENTITY_SECRET || "", provider);

    const amountInBaseUnits = ethers.parseUnits(amount, 6);
    
    const tx = await wallet.sendTransaction({
      to: toAddress,
      value: amountInBaseUnits,
    });

    console.log(`✅ Transacción enviada: ${tx.hash}`);
    await tx.wait();

    return NextResponse.json({
      success: true,
      message: `✅ ${amount} USDC transferido automáticamente`,
      txHash: tx.hash,
    });

  } catch (error: any) {
    console.error("❌ Error en fund:", error);
    return NextResponse.json(
      { error: error.message || "Error al transferir" },
      { status: 500 }
    );
  }
}