import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { UserConfig } from 'services/user/config';

export interface BalancesByAsset {
  assetExternalId: string
  assetId: number
  decimals: number
  balance: string
  assetName: string
  assetSymbol: string
  balanceUsd: string
  icon?: string
}

export interface UnifiedBalanceResponse {
  totalBalanceUsd: number
  balancesByAsset: Record<string, BalancesByAsset>
}

async function getFinancialData(userUuid?: string) {
  // If userUuid is not provided or is invalid, return default values instead of making API call
  if (!userUuid || userUuid.trim() === '') {
    console.log('📊 [getFinancialData] Skipping API call - userUuid not provided:', {
      userUuid,
      timestamp: new Date().toISOString()
    });
    return {
      user_id: '',
      username: null,
      balance_usd: '0',
      monthly_earning: null,
      all_time_profit: null
    };
  }

  const url = `${UserConfig.getUserBalance}?user_uuid=${userUuid}`;

  console.log('📊 [getFinancialData] API Call Started:', {
    url,
    userUuid,
    timestamp: new Date().toISOString()
  });

  const startTime = Date.now();

  try {
    const res = await client.get(url);
    const duration = Date.now() - startTime;

    console.log('📊 [getFinancialData] API Call Success:', {
      url,
      userUuid,
      duration: `${duration}ms`,
      success: res.data.success,
      data: res.data.data,
      timestamp: new Date().toISOString()
    });

    if (res.data.success === false) {
      console.warn('⚠️ [getFinancialData] API returned success=false:', {
        url,
        userUuid,
        response: res.data,
        errorMessage: res.data.error
      });
      return {
        user_id: '',
        username: null,
        balance_usd: '0',
        monthly_earning: null,
        all_time_profit: null
      };
    }
    
    return res.data.data as {
      user_id: string;
      username: string | null;
      balance_usd: string;
      monthly_earning: string | null;
      all_time_profit: string | null;
    };
  } catch (error: any) {
    const duration = Date.now() - startTime;
    const errorResponse = error?.response?.data;
    const errorMessage = errorResponse?.error || error?.message || 'Unknown error';
    
    console.error('❌ [getFinancialData] API Call Error:', {
      url,
      userUuid,
      duration: `${duration}ms`,
      statusCode: error?.response?.status,
      error: errorMessage,
      fullError: errorResponse,
      timestamp: new Date().toISOString()
    });

    // Return default values instead of throwing error to prevent UI crashes
    // The component will show placeholder values (*****)
    return {
      user_id: '',
      username: null,
      balance_usd: '0',
      monthly_earning: null,
      all_time_profit: null
    };
  }
}

async function getUnifiedBalanceData(): Promise<UnifiedBalanceResponse> {
  const url = UserConfig.unifiedBalance;
  const res = await client.get<UnifiedBalanceResponse>(url);
  return res.data;
}

function useGetFinancialData(userUuid?: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.getFinancialData, userUuid],
    queryFn: () => getFinancialData(userUuid),
    enabled: !!userUuid && userUuid.trim() !== '', // Only enable if userUuid is provided
    retry: 1, // Retry once on failure
    retryDelay: 1000, // Wait 1 second before retry
  });
}

function useGetUnifiedBalance(enabled: boolean) {
  return useQuery({
    queryKey: [QUERY_KEYS.getUnifiedBalance],
    queryFn: getUnifiedBalanceData,
    enabled,
  });
}

export default getFinancialData;
export { useGetFinancialData, useGetUnifiedBalance };
