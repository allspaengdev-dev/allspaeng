// src/app/page.tsx

"use client";

import RemesaForm from "@/components/RemesaForm";
import TransactionHistory from "@/components/TransactionHistory";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0f1f38] via-[#1c3a63] to-[#3E74BB] flex flex-col items-center justify-center px-4 py-8">
      {/* Header */}
      <div className="w-full max-w-7xl text-center mb-8 text-white space-y-3">
        <h1 className="text-4xl md:text-5xl font-bold">ALLSPAENG</h1>
        <p className="text-white/80 max-w-2xl mx-auto">
          Send digital dollars to anyone, anywhere in seconds.
          Predictable fees, instant finality, and full transparency.
        </p>
      </div>

      {/* Grid de TRES columnas */}
      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-7 gap-6">
        {/* Columna Izquierda (3/7) - Formulario */}
        <div className="lg:col-span-3">
          <RemesaForm />
        </div>

        {/* Columna Central (2/7) - Historial + Social */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white/95 backdrop-blur rounded-2xl shadow-xl p-6 border border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <span>📊</span> Recent Activity
            </h2>
            <TransactionHistory />
          </div>

          <div className="bg-white/95 backdrop-blur rounded-2xl shadow-xl p-6 border border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <span>🌐</span> Community
            </h2>
            <div className="space-y-3">
              <a
                href="https://twitter.com/ALLSPAENG"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-3 bg-black rounded-lg hover:bg-slate-800 transition border border-slate-700"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 flex items-center justify-center">
                    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-medium text-white">@ALLSPAENG</div>
                    <div className="text-xs text-slate-400">Follow us on X</div>
                  </div>
                </div>
                <span className="text-slate-400">→</span>
              </a>
            </div>
          </div>
        </div>

        {/* Columna Derecha (2/7) - Faucet y Estadísticas */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white/95 backdrop-blur rounded-2xl shadow-xl p-6 border border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <span>🪙</span> Get Test USDC
            </h2>
            <div className="space-y-4">
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <p className="text-sm text-slate-700 mb-3">
                  Need USDC on Arc Testnet? Get free tokens from the official Circle faucet.
                </p>
                <a
                  href="https://faucet.circle.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-block text-center py-3 rounded-xl bg-[#3E74BB] text-white font-semibold hover:bg-[#325f9b] transition"
                >
                  🪙 Go to Faucet
                </a>
              </div>
              <div className="text-xs text-slate-400 space-y-1">
                <p>📌 <span className="font-medium">Instructions:</span></p>
                <ol className="list-decimal list-inside space-y-1 pl-2">
                  <li>Connect your wallet</li>
                  <li>Select &quot;USDC&quot; and &quot;Arc Testnet&quot;</li>
                  <li>Request up to 100 USDC (daily limit)</li>
                  <li>Wait 1-2 minutes for delivery</li>
                </ol>
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur rounded-2xl shadow-xl p-6 border border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <span>💡</span> Quick Stats
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-emerald-50 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-emerald-600">0.01</div>
                <div className="text-xs text-slate-500">Avg. Fee (USDC)</div>
              </div>
              <div className="bg-blue-50 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-blue-600">&lt;1s</div>
                <div className="text-xs text-slate-500">Finality Time</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-purple-600">USDC</div>
                <div className="text-xs text-slate-500">Gas Token</div>
              </div>
              <div className="bg-orange-50 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-orange-600">Arc</div>
                <div className="text-xs text-slate-500">Network</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="w-full max-w-7xl mt-8 text-center">
        <p className="text-white/40 text-xs">
          ⚡ Powered by <span className="text-white/60">Arc</span> · Circle
        </p>
        <p className="text-white/30 text-xs mt-1">
          ALLSPAENG — Instant Cross-Border Payments
        </p>
      </div>
    </main>
  );
}