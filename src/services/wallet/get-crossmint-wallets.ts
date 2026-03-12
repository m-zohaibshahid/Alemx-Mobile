/**
 * Crossmint Wallets API - Get all Alemx wallets for the authenticated user
 * 
 * GET /wallet/ncw
 * 
 * Returns all Crossmint wallets associated with the user
 */

import { useQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { WalletConfig } from './config';

export interface CrossmintWallet {
  walletId: string;
  provider: string;
  status: string;
  accountCount: number;
  chainType: string;
  walletSubType: string;
  signerType: string;
  onChainAddress: string;
  walletLocator: string;
  metadata?: Record<string, any>;
}

export interface CrossmintWalletsResponse {
  success: boolean;
  wallets: CrossmintWallet[];
  totalCount: number;
  provider: string;
  message: string;
}

/**
 * Fetch all Crossmint wallets from API
 */
export async function getCrossmintWallets(): Promise<CrossmintWalletsResponse> {
  try {
    const res = await client.get(WalletConfig.crossmintWallets);
    return res.data as CrossmintWalletsResponse;
  } catch (error: any) {
    console.error('Failed to fetch Crossmint wallets', {
      message: error?.message,
      status: error?.response?.status,
      data: error?.response?.data
    });
    throw error;
  }
}

/**
 * TanStack Query Hook for Crossmint wallets
 */
export function useCrossmintWallets(options?: {
  enabled?: boolean;
  staleTime?: number;
}) {
  return useQuery({
    queryKey: [QUERY_KEYS.crossmintWallets],
    queryFn: getCrossmintWallets,
    staleTime: options?.staleTime ?? 5 * 60 * 1000,
    enabled: options?.enabled ?? true,
    retry: 1,
  });
}
