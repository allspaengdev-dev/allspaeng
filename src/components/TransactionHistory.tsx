"use client";

import { useState } from "react";
import { useWallets } from "@/context/WalletContext";
import { formatDistanceToNow } from "date-fns";

export default function TransactionHistory() {
  const { transactions, getWalletName } = useWallets();
  const [isOpen, setIsOpen] = useState(true);

  if (transactions.length === 0) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-slate-400">No transactions yet</p>
        <p className="text-xs text-slate-400">Send your first remittance</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-60 overflow-y-auto">
      {transactions.slice(0, 5).map((tx) => (
        <div
          key={tx.id}
          className="bg-slate-50 rounded-lg p-3 border border-slate-100 text-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="font-medium text-slate-700">
                {getWalletName(tx.recipient)}
              </span>
              <span className="text-xs text-slate-400 block font-mono">
                {tx.recipient.slice(0, 8)}...{tx.recipient.slice(-6)}
              </span>
            </div>
            <div className="text-right">
              <div className="font-medium text-emerald-600">
                ${tx.amount} USDC
              </div>
              <div className="text-xs text-slate-400">
                {formatDistanceToNow(new Date(tx.date), { addSuffix: true })}
              </div>
              {tx.fee && (
                <div className="text-xs text-slate-400">
                  Fee: ${tx.fee} USDC
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              tx.status === "success" 
                ? "bg-emerald-100 text-emerald-700" 
                : tx.status === "pending" 
                ? "bg-yellow-100 text-yellow-700"
                : "bg-red-100 text-red-700"
            }`}>
              {tx.status === "success" ? "✅ Success" : 
               tx.status === "pending" ? "⏳ Pending" : "❌ Failed"}
            </span>
            {tx.explorerUrl && (
              <a
                href={tx.explorerUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#3E74BB] hover:underline"
              >
                View ↗
              </a>
            )}
          </div>
        </div>
      ))}
      {transactions.length > 5 && (
        <p className="text-xs text-slate-400 text-center">
          + {transactions.length - 5} more transactions
        </p>
      )}
    </div>
  );
}