"use client";

import { useWallets } from "@/context/WalletContext";

export default function WalletList({ onSelect }: { onSelect?: (address: string) => void }) {
  const { savedWallets } = useWallets();

  if (savedWallets.length === 0) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-slate-400">No saved wallets yet</p>
        <p className="text-xs text-slate-400">Send a remittance to save one</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {savedWallets.map((wallet) => (
        <div
          key={wallet.address}
          className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg border border-slate-100"
        >
          <div>
            <div className="font-medium text-sm text-slate-700">{wallet.name}</div>
            <div className="font-mono text-xs text-slate-400">
              {wallet.address.slice(0, 8)}...{wallet.address.slice(-6)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">{wallet.transactions} tx</div>
            <button
              onClick={() => onSelect && onSelect(wallet.address)}
              className="text-xs text-[#3E74BB] hover:underline"
            >
              Use
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}