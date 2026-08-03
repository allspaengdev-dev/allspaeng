// src/lib/circleApi.ts

import axios from 'axios';

// Configuración de Circle API
const CIRCLE_API_URL = 'https://api.circle.com/v1/w3s';

// 🔥 TU NUEVA API KEY
const CIRCLE_API_KEY = 'c4cbbf5af9dc214669248675402bacf8:7ffbb0bf09857d696a9d39069b8f4f2f';

export interface TokenBalance {
  token: {
    symbol: string;
    name: string;
    decimals: number;
    address?: string;
  };
  amount: string;
}

export interface WalletBalanceResponse {
  data: {
    tokenBalances: TokenBalance[];
  };
}

export interface WalletListResponse {
  data: {
    wallets: {
      walletId: string;
      address: string;
      state: string;
      createDate?: string;
      // ... otros campos
    }[];
  };
}

/**
 * Obtiene el balance de una wallet de Circle
 * GET /v1/w3s/wallets/{walletId}/balances
 */
export async function getWalletBalance(
  walletId: string,
  userToken?: string
): Promise<TokenBalance[]> {
  try {
    console.log('🔍 Fetching balance for walletId:', walletId);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${CIRCLE_API_KEY}`
    };

    if (userToken) {
      headers['Authorization'] = `Bearer ${userToken}`;
    }

    const response = await axios.get<WalletBalanceResponse>(
      `${CIRCLE_API_URL}/wallets/${walletId}/balances`,
      { headers }
    );

    console.log('✅ Balance response:', response.data);
    return response.data.data.tokenBalances || [];
  } catch (error: any) {
    console.error('❌ Error fetching wallet balance:', error?.response?.status, error?.response?.data);
    return [];
  }
}

/**
 * Obtiene la lista de wallets del usuario autenticado
 * GET /v1/w3s/wallets
 */
export async function getWallets(userToken?: string): Promise<any[]> {
  try {
    console.log('🔍 Fetching wallets...');

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${CIRCLE_API_KEY}`
    };

    if (userToken) {
      headers['Authorization'] = `Bearer ${userToken}`;
    }

    const response = await axios.get<WalletListResponse>(
      `${CIRCLE_API_URL}/wallets`,
      { headers }
    );

    console.log('✅ Wallets encontradas:', response.data.data.wallets);
    return response.data.data.wallets || [];
  } catch (error: any) {
    console.error('❌ Error fetching wallets:', error?.response?.status, error?.response?.data);
    return [];
  }
}

/**
 * Filtra el balance de USDC de una lista de tokenBalances
 */
export function getUsdcBalance(tokenBalances: TokenBalance[]): string {
  const usdcEntry = tokenBalances.find(
    (t) => 
      t.token?.symbol?.toUpperCase() === 'USDC' || 
      t.token?.name?.toUpperCase().includes('USDC')
  );
  console.log('🔍 USDC entry:', usdcEntry);
  return usdcEntry ? parseFloat(usdcEntry.amount).toFixed(2) : '0.00';
}

/**
 * Filtra el balance de EURC de una lista de tokenBalances
 */
export function getEurcBalance(tokenBalances: TokenBalance[]): string {
  const eurcEntry = tokenBalances.find(
    (t) => 
      t.token?.symbol?.toUpperCase() === 'EURC' || 
      t.token?.name?.toUpperCase().includes('EURC')
  );
  console.log('🔍 EURC entry:', eurcEntry);
  return eurcEntry ? parseFloat(eurcEntry.amount).toFixed(2) : '0.00';
}