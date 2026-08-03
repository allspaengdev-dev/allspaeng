// src/app/api/gateway/deposit/route.ts

import { NextResponse } from "next/server";
import { 
  client, 
  GATEWAY_WALLET_ADDRESS, 
  ARC_USDC, 
  waitForTxCompletion,
  cleanAddress,
  isValidEthereumAddress,
  parseBalance
} from "@/lib/gateway";
import { getOrCreateCircleWallet } from "@/lib/circleWallet";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log("📥 Body recibido:", body);
    
    let { userAddress, amount } = body;
    
    // ✅ Validaciones
    if (!userAddress) {
      return NextResponse.json({ error: "Falta userAddress" }, { status: 400 });
    }
    if (!amount) {
      return NextResponse.json({ error: "Falta amount" }, { status: 400 });
    }
    
    // ✅ Limpiar dirección del usuario (MetaMask)
    const cleanUserAddress = cleanAddress(userAddress);
    if (!isValidEthereumAddress(cleanUserAddress)) {
      return NextResponse.json(
        { error: `Dirección inválida: ${cleanUserAddress}` },
        { status: 400 }
      );
    }
    
    // ✅ Obtener Circle Wallet para este usuario
    console.log("🔄 Obteniendo Circle Wallet para:", cleanUserAddress);
    const circleWallet = await getOrCreateCircleWallet(cleanUserAddress);
    
    if (!circleWallet || !circleWallet.address) {
      return NextResponse.json(
        { error: "No se pudo obtener la Circle Wallet" },
        { status: 500 }
      );
    }
    
    const circleWalletAddress = cleanAddress(circleWallet.address);
    console.log(`📍 Circle Wallet: ${circleWalletAddress}`);
    
    // ✅ Validar que la Circle Wallet es válida
    if (!isValidEthereumAddress(circleWalletAddress)) {
      return NextResponse.json(
        { error: `Circle Wallet inválida: ${circleWalletAddress}` },
        { status: 400 }
      );
    }
    
    // ✅ Convertir monto
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      return NextResponse.json({ error: `Monto inválido: ${amount}` }, { status: 400 });
    }
    
    const amountInBaseUnits = parseBalance(amount);
    console.log(`💰 Amount: ${amount} USDC = ${amountInBaseUnits.toString()} unidades base`);

    // ✅ PASO 1: Approve - Autorizar al Gateway a gastar USDC
    console.log("📤 PASO 1: Approve USDC para Gateway...");
    
    const approveParams = {
      walletAddress: circleWalletAddress,
      blockchain: "ARC-TESTNET",
      contractAddress: ARC_USDC,
      abiFunctionSignature: "approve(address,uint256)",
      abiParameters: [
        GATEWAY_WALLET_ADDRESS,
        amountInBaseUnits.toString(),
      ],
      fee: { type: "level", config: { feeLevel: "MEDIUM" } },
    };
    
    console.log("📤 approveParams:", JSON.stringify(approveParams, null, 2));
    
    const approveTx = await client.createContractExecutionTransaction(approveParams);

    const approveTxId = approveTx.data?.id;
    if (!approveTxId) throw new Error("No se pudo crear approveTx");
    console.log(`✅ Approve creado: ${approveTxId}`);

    await waitForTxCompletion(approveTxId, "Approval USDC");

    // ✅ PASO 2: Deposit - Depositar en Gateway
    console.log("📤 PASO 2: Deposit en Gateway...");
    
    const depositParams = {
      walletAddress: circleWalletAddress,
      blockchain: "ARC-TESTNET",
      contractAddress: GATEWAY_WALLET_ADDRESS,
      abiFunctionSignature: "deposit(address,uint256)",
      abiParameters: [
        ARC_USDC,
        amountInBaseUnits.toString(),
      ],
      fee: { type: "level", config: { feeLevel: "MEDIUM" } },
    };
    
    console.log("📤 depositParams:", JSON.stringify(depositParams, null, 2));

    const depositTx = await client.createContractExecutionTransaction(depositParams);

    const depositTxId = depositTx.data?.id;
    if (!depositTxId) throw new Error("No se pudo crear depositTx");
    console.log(`✅ Deposit creado: ${depositTxId}`);

    await waitForTxCompletion(depositTxId, "Depósito en Gateway");

    return NextResponse.json({
      success: true,
      message: `✅ ${amount} USDC depositado en Gateway`,
      approveTxId,
      depositTxId,
      circleWalletAddress,
    });

  } catch (error: any) {
    console.error("❌ Error en depósito:", error);
    
    let errorMessage = error.message || "Error al depositar";
    
    if (error.response?.data) {
      console.error("📦 Response data:", JSON.stringify(error.response.data, null, 2));
      errorMessage = error.response.data?.message || errorMessage;
    }
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}