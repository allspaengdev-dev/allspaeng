// src/context/WalletContext.tsx

"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type SavedWallet = {
  address: string;
  name: string;
  lastUsed: string;
  transactions: number;
};

export type Transaction = {
  id: string;
  recipient: string;
  amount: string;
  date: string;
  status: "success" | "pending" | "failed";
  txHash?: string;
  explorerUrl?: string;
  fee?: string;
};

type WalletContextType = {
  savedWallets: SavedWallet[];
  transactions: Transaction[];
  addWallet: (address: string, name: string) => void;
  addTransaction: (tx: Omit<Transaction, "id">) => void;
  getWalletName: (address: string) => string;
  clearHistory: () => void;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [savedWallets, setSavedWallets] = useState<SavedWallet[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("allspaeng_wallets");
    if (saved) setSavedWallets(JSON.parse(saved));

    const history = localStorage.getItem("allspaeng_transactions");
    if (history) setTransactions(JSON.parse(history));
  }, []);

  useEffect(() => {
    localStorage.setItem("allspaeng_wallets", JSON.stringify(savedWallets));
  }, [savedWallets]);

  useEffect(() => {
    localStorage.setItem("allspaeng_transactions", JSON.stringify(transactions));
  }, [transactions]);

  const addWallet = (address: string, name: string) => {
    if (!address) return;
    
    setSavedWallets((prev) => {
      const exists = prev.find((w) => w.address.toLowerCase() === address.toLowerCase());
      if (exists) {
        return prev.map((w) =>
          w.address.toLowerCase() === address.toLowerCase()
            ? { ...w, lastUsed: new Date().toISOString(), transactions: w.transactions + 1 }
            : w
        );
      }
      return [...prev, {
        address,
        name: name || `Wallet ${prev.length + 1}`,
        lastUsed: new Date().toISOString(),
        transactions: 1
      }];
    });
  };

  const addTransaction = (tx: Omit<Transaction, "id">) => {
    const newTx: Transaction = {
      ...tx,
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(7)}`
    };
    setTransactions((prev) => [newTx, ...prev]);
  };

  const getWalletName = (address: string): string => {
    const wallet = savedWallets.find(
      (w) => w.address.toLowerCase() === address.toLowerCase()
    );
    return wallet?.name || address.slice(0, 6) + "..." + address.slice(-4);
  };

  const clearHistory = () => {
    setTransactions([]);
    localStorage.removeItem("allspaeng_transactions");
  };

  return (
    <WalletContext.Provider value={{
      savedWallets,
      transactions,
      addWallet,
      addTransaction,
      getWalletName,
      clearHistory
    }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallets() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallets must be used within a WalletProvider");
  }
  return context;
}