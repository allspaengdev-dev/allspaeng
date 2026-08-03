// src/app/layout.tsx

import type { Metadata } from "next";
import "./globals.css";
import { WalletProvider } from "@/context/WalletContext";

export const metadata: Metadata = {
  title: "ALLSPAENG — Instant Cross-Border Payments with Arc",
  description: "Send digital dollars across borders in seconds using Circle's Arc network.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>
          {children}
        </WalletProvider>
      </body>
    </html>
  );
}