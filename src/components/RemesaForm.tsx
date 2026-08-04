"use client";

import { useState, useEffect, useRef } from "react";
import { AppKit } from "@circle-fin/app-kit";
import { createViemAdapterFromProvider } from "@circle-fin/adapter-viem-v2";
import { discoverBrowserWallets, connectWallet } from "@/lib/wallet";
import { useWallets } from "@/context/WalletContext";
import WalletList from "./WalletList";
import { ethers } from "ethers";

const kit = new AppKit();

const RPC_URLS = [
  "https://rpc.testnet.arc.network",
  "https://arc-testnet.public.blastapi.io",
  "https://rpc.ankr.com/arc_testnet",
];

const balanceCache = new Map<string, { balance: string; timestamp: number }>();
const CACHE_DURATION = 30000;

export default function RemesaForm() {
  const [address, setAddress] = useState<string | null>(null);
  const [circleWalletAddress, setCircleWalletAddress] = useState<string | null>(null);
  const [adapter, setAdapter] = useState<any>(null);
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [log, setLog] = useState<string[]>([]);
  const [links, setLinks] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "connecting" | "sending" | "done" | "error">("idle");
  const [estimatedFee, setEstimatedFee] = useState<string>("0.00");
  const [actualFee, setActualFee] = useState<string | null>(null);
  const [usdcBalance, setUsdcBalance] = useState<string>("0.00");
  const [isLoadingBalance, setIsLoadingBalance] = useState<boolean>(false);
  
  const [gatewayBalance, setGatewayBalance] = useState<string>("0.00");
  const [isLoadingGateway, setIsLoadingGateway] = useState<boolean>(false);
  const [depositAmount, setDepositAmount] = useState<string>("");
  const [isDepositing, setIsDepositing] = useState<boolean>(false);
  
  const [fundAmount, setFundAmount] = useState<string>("");
  const [isFunding, setIsFunding] = useState<boolean>(false);
  const [circleBalance, setCircleBalance] = useState<string>("0.00");
  const [isLoadingCircle, setIsLoadingCircle] = useState<boolean>(false);

  const fetchingRef = useRef<boolean>(false);

  const { addWallet, addTransaction } = useWallets();

  useEffect(() => {
    if (amount && parseFloat(amount) > 0) {
      setEstimatedFee("0.01");
    } else {
      setEstimatedFee("0.00");
    }
  }, [amount]);

  // ✅ FUNCIÓN 1: Obtener Circle Wallet
  const getOrCreateCircleWallet = async (userAddress: string) => {
    try {
      console.log("🔄 Llamando a /api/circle/wallet para:", userAddress);
      const response = await fetch("/api/circle/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userAddress }),
      });
      
      const data = await response.json();
      console.log("📥 Respuesta de /api/circle/wallet:", data);
      
      if (data.success) {
        setCircleWalletAddress(data.wallet.address);
        console.log("✅ Circle Wallet Address:", data.wallet.address);
        return data.wallet;
      } else {
        console.error("❌ Error en /api/circle/wallet:", data.error);
      }
    } catch (error) {
      console.error("❌ Error obteniendo Circle Wallet:", error);
    }
  };

  // ✅ FUNCIÓN 2: Fondear Circle Wallet
  const handleFundCircleWallet = async () => {
    if (!address) return alert("Connect your wallet first.");
    if (!circleWalletAddress) return alert("Circle Wallet not available.");
    if (!fundAmount || parseFloat(fundAmount) <= 0) {
      return alert("Enter a valid amount.");
    }
    if (parseFloat(fundAmount) > parseFloat(usdcBalance)) {
      return alert("Insufficient USDC balance.");
    }

    setIsFunding(true);
    try {
      const sendResult = await kit.send({
        from: { adapter, chain: "Arc_Testnet" },
        to: circleWalletAddress,
        amount: fundAmount,
        token: "USDC",
      });

      console.log("📥 Resultado de kit.send():", sendResult);
      
      if (sendResult?.state === "success") {
        alert(`✅ ${fundAmount} USDC transferred to Circle Wallet`);
        setFundAmount("");
        
        balanceCache.clear();
        await new Promise(resolve => setTimeout(resolve, 5000));
        
        await fetchBalances(address, true);
        
        if (circleWalletAddress) {
          await fetchCircleWalletBalance(circleWalletAddress, true);
        }
        
        await fetchGatewayBalance(true);
        
        setTimeout(async () => {
          await fetchBalances(address, true);
          if (circleWalletAddress) {
            await fetchCircleWalletBalance(circleWalletAddress, true);
          }
          await fetchGatewayBalance(true);
        }, 3000);
      } else {
        alert(`❌ Transfer failed: ${sendResult?.state}`);
      }
    } catch (error: any) {
      console.error("❌ Error en fund:", error);
      alert(`❌ Error: ${error.message}`);
    } finally {
      setIsFunding(false);
    }
  };

  // ✅ FUNCIÓN 3: Depositar en Gateway
  const handleDepositToGateway = async () => {
    if (!address) return alert("Connect your wallet first.");
    if (!circleWalletAddress) return alert("Circle Wallet not available.");
    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      return alert("Enter a valid amount.");
    }
    
    await fetchCircleWalletBalance(circleWalletAddress, true);
    
    if (parseFloat(depositAmount) > parseFloat(circleBalance)) {
      return alert(`Insufficient Circle Wallet balance. You have ${circleBalance} USDC`);
    }

    setIsDepositing(true);
    try {
      const response = await fetch("/api/gateway/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userAddress: address,
          amount: depositAmount,
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        alert(`✅ ${depositAmount} USDC deposited to Gateway`);
        setDepositAmount("");
        balanceCache.clear();
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        await Promise.all([
          fetchBalances(address, true),
          fetchCircleWalletBalance(circleWalletAddress, true),
          fetchGatewayBalance(true)
        ]);
      } else {
        alert(`❌ Error: ${data.error}`);
      }
    } catch (error: any) {
      alert(`❌ Error: ${error.message}`);
    } finally {
      setIsDepositing(false);
    }
  };

  // ✅ FUNCIÓN 4: Enviar Remesa
  async function handleSendRemesa() {
    if (!adapter || !address) return alert("Connect your wallet first.");
    if (!recipient || !amount) return alert("Complete recipient and amount.");

    setStatus("sending");
    setLog([]);
    setLinks([]);
    setActualFee(null);

    const unsubscribe = kit.on("*", (payload: any) => {
      const label = payload?.values?.name ?? payload?.method ?? "event";
      const state = payload?.values?.state ?? "";
      setLog((l) => [...l, `${label}: ${state}`]);
      if (payload?.values?.explorerUrl) {
        setLinks((prev) => [...prev, payload.values.explorerUrl]);
      }
    });

    try {
      const sendResult = await kit.send({
        from: { adapter, chain: "Arc_Testnet" },
        to: recipient,
        amount,
        token: "USDC",
      });

      if (sendResult?.state === "success" && sendResult?.explorerUrl) {
        setLinks((prev) => [...prev, sendResult.explorerUrl]);
      }

      setActualFee(estimatedFee);

      const explorerUrl = sendResult?.explorerUrl || links[0] || null;
      
      addWallet(recipient, `Wallet ${recipient.slice(0, 6)}...`);
      addTransaction({
        recipient,
        amount,
        date: new Date().toISOString(),
        status: sendResult?.state === "success" ? "success" : "pending",
        explorerUrl: explorerUrl || undefined,
        fee: actualFee || estimatedFee
      });

      if (address) {
        balanceCache.clear();
        await fetchBalances(address, true);
      }

      setStatus("done");
    } catch (err) {
      console.error(err);
      
      addTransaction({
        recipient,
        amount,
        date: new Date().toISOString(),
        status: "failed"
      });
      
      setStatus("error");
    } finally {
      unsubscribe?.();
    }
  }

  // ✅ FUNCIÓN 5: Obtener saldo USDC (MetaMask) - CON PROXY
  const fetchBalances = async (walletAddress: string, forceRefresh: boolean = false) => {
    if (!walletAddress) return;
    
    if (!forceRefresh) {
      if (fetchingRef.current) return;
      
      const cached = balanceCache.get(`usdc_${walletAddress}`);
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        setUsdcBalance(cached.balance);
        return;
      }
    }
    
    fetchingRef.current = true;
    setIsLoadingBalance(true);
    
    try {
      console.log(`🔄 Obteniendo balance USDC para: ${walletAddress}${forceRefresh ? ' (FORZADO)' : ''}`);
      
      const response = await fetch("/api/rpc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: "eth_getBalance",
          params: [walletAddress, "latest"],
        }),
      });
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message || "Error en RPC");
      }
      
      const balanceRaw = BigInt(data.result);
      const balanceFormatted = ethers.formatUnits(balanceRaw, 6);
      const balanceValue = parseFloat(balanceFormatted).toFixed(2);
      
      balanceCache.set(`usdc_${walletAddress}`, {
        balance: balanceValue,
        timestamp: Date.now()
      });
      
      setUsdcBalance(balanceValue);
      console.log(`✅ Balance USDC ACTUALIZADO: ${balanceValue}`);
    } catch (error) {
      console.error("❌ Error fetching USDC balance:", error);
      setUsdcBalance("0.00");
    } finally {
      setIsLoadingBalance(false);
      fetchingRef.current = false;
    }
  };

  // ✅ FUNCIÓN 6: Obtener saldo Circle Wallet - CON PROXY
  const fetchCircleWalletBalance = async (walletAddress: string, forceRefresh: boolean = false) => {
    if (!walletAddress) return;
    
    if (!forceRefresh) {
      const cached = balanceCache.get(`circle_${walletAddress}`);
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        setCircleBalance(cached.balance);
        return;
      }
    }
    
    setIsLoadingCircle(true);
    
    try {
      console.log(`🔄 Obteniendo balance Circle Wallet para: ${walletAddress}${forceRefresh ? ' (FORZADO)' : ''}`);
      
      const response = await fetch("/api/rpc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: "eth_getBalance",
          params: [walletAddress, "latest"],
        }),
      });
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message || "Error en RPC");
      }
      
      const balanceRaw = BigInt(data.result);
      const balanceFormatted = ethers.formatUnits(balanceRaw, 6);
      const balanceValue = parseFloat(balanceFormatted).toFixed(2);
      
      balanceCache.set(`circle_${walletAddress}`, {
        balance: balanceValue,
        timestamp: Date.now()
      });
      
      setCircleBalance(balanceValue);
      console.log(`✅ Circle Wallet Balance ACTUALIZADO: ${balanceValue}`);
    } catch (error) {
      console.error("❌ Error fetching Circle Wallet balance:", error);
      setCircleBalance("0.00");
    } finally {
      setIsLoadingCircle(false);
    }
  };

// ✅ FUNCIÓN 7: Obtener saldo Gateway (CORREGIDA)
const fetchGatewayBalance = async (forceRefresh: boolean = false) => {
  if (!circleWalletAddress) {
    console.log("⚠️ Circle Wallet no disponible para consultar Gateway");
    setGatewayBalance("0.00");
    return;
  }
  
  if (forceRefresh) {
    setIsLoadingGateway(true);
  }
  
  try {
    console.log(`🔄 Consultando balance de Gateway para: ${circleWalletAddress}`);
    
    // ✅ USAR LA DIRECCIÓN DE CIRCLE WALLET
    const response = await fetch("/api/gateway/balance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        walletAddress: circleWalletAddress 
      }),
    });

    const data = await response.json();
    console.log("📥 Respuesta de Gateway balance:", data);
    
    if (data.success) {
      const balanceValue = parseFloat(data.balance).toFixed(2);
      setGatewayBalance(balanceValue);
      console.log(`✅ Gateway Balance ACTUALIZADO: ${balanceValue} USDC`);
    } else {
      console.error("❌ Error en Gateway balance:", data.error);
      setGatewayBalance("0.00");
    }
  } catch (error) {
    console.error("Error fetching Gateway balance:", error);
    setGatewayBalance("0.00");
  } finally {
    if (forceRefresh) {
      setIsLoadingGateway(false);
    }
  }
};
  // ✅ FUNCIÓN 8: Refrescar balances manualmente
  const handleRefreshBalances = async () => {
    console.log("🔄 Refrescando balances manualmente...");
    balanceCache.clear();
    
    if (address) {
      await fetchBalances(address, true);
    }
    
    if (circleWalletAddress) {
      await fetchCircleWalletBalance(circleWalletAddress, true);
      await fetchGatewayBalance(true);
    }
    
    console.log("✅ Balances refrescados");
  };

  // ✅ CONECTAR WALLET
  async function handleConnect() {
    setStatus("connecting");
    try {
      const providers = await discoverBrowserWallets();
      const selected =
        providers.find((p) => p.info.rdns === "io.metamask" || p.info.name === "MetaMask") ??
        providers[0];

      if (!selected) {
        alert("No wallet found. Please install MetaMask and try again.");
        setStatus("idle");
        return;
      }

      const { connectedAddress } = await connectWallet(selected.provider);
      const a = await createViemAdapterFromProvider({ provider: selected.provider });

      setAddress(connectedAddress);
      setAdapter(a);
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      await fetchBalances(connectedAddress);
      
      const wallet = await getOrCreateCircleWallet(connectedAddress);
      
      if (wallet) {
        setCircleWalletAddress(wallet.address);
        await fetchCircleWalletBalance(wallet.address);
        await fetchGatewayBalance();
      }
      
      setStatus("idle");
    } catch (err) {
      console.error(err);
      setStatus("idle");
    }
  }

  return (
    <div className="w-full bg-white/95 backdrop-blur rounded-2xl shadow-xl p-6 md:p-8 space-y-6 border border-slate-100">
      {!address ? (
        <button
          onClick={handleConnect}
          disabled={status === "connecting"}
          className="w-full py-3 rounded-xl bg-[#3E74BB] text-white font-semibold hover:bg-[#325f9b] transition disabled:opacity-60"
        >
          {status === "connecting" ? "Connecting..." : "Connect Wallet"}
        </button>
      ) : (
        <div className="space-y-3">
          <div className="text-sm text-slate-500 bg-slate-50 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span>Connected:</span>
              <span className="font-mono text-slate-700">{address.slice(0, 6)}...{address.slice(-4)}</span>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-emerald-50 to-blue-50 rounded-lg p-3 border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="text-xs text-slate-500 font-medium mb-2">💰 Balances</div>
              <button
                onClick={handleRefreshBalances}
                className="text-[10px] text-[#3E74BB] hover:underline"
              >
                🔄 Refresh
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white/70 rounded-lg p-2 text-center">
                <div className="text-xs text-slate-400">USDC (Arc)</div>
                <div className="font-bold text-emerald-600 text-xs">
                  {isLoadingBalance ? "..." : `${usdcBalance} USDC`}
                </div>
              </div>
              <div className="bg-white/70 rounded-lg p-2 text-center border-2 border-purple-200">
                <div className="text-xs text-slate-400">Circle Wallet</div>
                <div className="font-bold text-purple-600 text-xs">
                  {isLoadingCircle ? "..." : `${circleBalance} USDC`}
                </div>
              </div>
              <div className="bg-white/70 rounded-lg p-2 text-center border-2 border-blue-200">
                <div className="text-xs text-slate-400">Gateway</div>
                <div className="font-bold text-blue-600 text-xs">
                  {isLoadingGateway ? "..." : `${gatewayBalance} USDC`}
                </div>
              </div>
            </div>
          </div>

          {circleWalletAddress && (
            <div className="bg-green-50 rounded-lg p-3 border border-green-200">
              <div className="text-xs text-slate-500 font-medium mb-2">💳 Fund Circle Wallet</div>
              <div className="flex gap-2">
                <input
                  value={fundAmount}
                  onChange={(e) => setFundAmount(e.target.value)}
                  placeholder="Amount (USDC)"
                  className="flex-1 border border-green-200 rounded-lg px-3 py-1.5 text-sm"
                  disabled={isFunding}
                />
                <button
                  onClick={handleFundCircleWallet}
                  disabled={isFunding || !fundAmount}
                  className="px-4 py-1.5 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition disabled:opacity-50"
                >
                  {isFunding ? "⏳" : "Fund (Signature)"}
                </button>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                🔐 Transfer USDC from your wallet to Circle Wallet
              </p>
            </div>
          )}

          {circleWalletAddress && (
            <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
              <div className="text-xs text-slate-500 font-medium mb-2">⚡ Deposit to Gateway</div>
              <div className="flex gap-2">
                <input
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="Amount (USDC)"
                  className="flex-1 border border-purple-200 rounded-lg px-3 py-1.5 text-sm"
                  disabled={isDepositing}
                />
                <button
                  onClick={handleDepositToGateway}
                  disabled={isDepositing || !depositAmount}
                  className="px-4 py-1.5 rounded-lg bg-purple-600 text-white text-sm font-medium hover:bg-purple-700 transition disabled:opacity-50"
                >
                  {isDepositing ? "⏳" : "Deposit"}
                </button>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                ⚡ Deposit USDC from Circle Wallet to Gateway
              </p>
            </div>
          )}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Recipient address on Arc
          </label>
          <input
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="0x..."
            className="w-full border border-slate-200 rounded-lg px-3 py-2 font-mono text-sm"
          />
          <WalletList onSelect={(addr) => setRecipient(addr)} />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Amount (USDC)</label>
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="10.00"
            className="w-full border border-slate-200 rounded-lg px-3 py-2"
          />
        </div>

        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">💰 Transaction Fee</span>
            <span className="text-lg font-bold text-emerald-600">
              {estimatedFee} USDC
            </span>
          </div>
          {actualFee && status === "done" && (
            <div className="text-xs text-emerald-500 text-right mt-1">
              ✅ Fee charged: {actualFee} USDC
            </div>
          )}
        </div>

        <button
          onClick={handleSendRemesa}
          disabled={status === "sending"}
          className="w-full py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition disabled:opacity-60"
        >
          {status === "sending" ? "Sending remittance..." : "🚀 Send Remittance"}
        </button>
        <p className="text-[10px] text-slate-400 text-center mt-0">
          🔐 This transaction requires your signature
        </p>
      </div>

      {log.length > 0 && (
        <div className="bg-slate-900 text-emerald-400 rounded-xl p-4 font-mono text-xs space-y-1 max-h-48 overflow-y-auto">
          {log.map((l, i) => (
            <div key={i}>&gt; {l}</div>
          ))}
        </div>
      )}

      {links.length > 0 && (
        <div className="space-y-1">
          {links.map((l, i) => (
            <a
              key={i}
              href={l}
              target="_blank"
              rel="noreferrer"
              className="block text-sm text-[#3E74BB] hover:underline break-all"
            >
              View transaction #{i + 1} on explorer ↗
            </a>
          ))}
        </div>
      )}

      {status === "done" && (
        <p className="text-emerald-600 font-medium text-center">✅ Remittance completed! 🎉</p>
      )}
      {status === "error" && (
        <p className="text-red-600 font-medium text-center">
          Something went wrong. Check the browser console for details.
        </p>
      )}
    </div>
  );
}