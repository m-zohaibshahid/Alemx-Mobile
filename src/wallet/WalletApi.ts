import client from 'lib/utils/client';
import { WALLET_CONFIGS } from './WalletConfigs'
import { GetAllBalancesResponse, GetCrossmintTransfersParams, GetWalletBalanceResponse, SwapRequest, SwapResponse } from './screens/Wallet/hooks/type';

export interface CrossmintTransactionPayload {
  to: string;
  amount: string;
  token: string;
  chain: string;
  idempotencyKey: string;
}

export async function createStrigaUser(data: any) {

  try {
    const response = await client.post(WALLET_CONFIGS.CREATE_STRIGA_USER, data);
    console.log('✅ ~ createStrigaUser ~ response:', response);
    return response.data;
  } catch (error: any) {
    console.error('~ createStrigaUser ~ error:', {
      message: error?.message,
      status: error?.response?.status,
      data: error?.response?.data,
      headers: error?.config?.headers
    });
    throw error;
  }
}

export async function startKyc(data: any) {

  try {
    const response = await client.post(WALLET_CONFIGS.START_KYC, data);
    console.log('✅ ~ startKyc ~ response:', response);
    return response.data;
  } catch (error: any) {
    console.error(' startKyc ~ error:', {
      message: error?.message,
      status: error?.response?.status,
      data: error?.response?.data,
      headers: error?.config?.headers
    });
    throw error;
  }
}

export async function kycStatus() {

  try {
    const response = await client.get(WALLET_CONFIGS.KYC_STATUS);
    console.log('✅ ~ kycStatus ~ response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error(' ~ kycStatus ~ error:', {
      message: error?.message,
      status: error?.response?.status,
      data: error?.response?.data,
    });
    throw error;
  }
}

export async function verifyEmail(data: any) {

  try {
    const response = await client.post(WALLET_CONFIGS.VERIFY_EMAIL, data);
    console.log('✅ ~ verifyEmail ~ response:>>>>>>>>>', response);
    return response.data;
  } catch (error: any) {
    console.error(' ~ verifyEmail ~ error:', {
      message: error?.message,
      status: error?.response?.status,
      data: error?.response?.data,
      headers: error?.config?.headers
    });
    throw error;
  }
}

export async function verifyMobile(data: any) {
  const response = await client.post(WALLET_CONFIGS.VERIFY_MOBILE, data);
  return response.data;
}

export async function resendEmail(data: any) {


  try {
    const response = await client.post(WALLET_CONFIGS.RESEND_EMAIL, data);
    console.log('✅ ~ resendEmail ~ response:', response);
    return response.data;
  } catch (error: any) {
    console.error(' ~ resendEmail ~ error:', {
      message: error?.message,
      status: error?.response?.status,
      data: error?.response?.data,
      headers: error?.config?.headers
    });
    throw error;
  }
}

export async function resendSms(data: any) {
  const response = await client.post(WALLET_CONFIGS.RESEND_SMS, data);
  return response.data;
}

export async function depositWalletAddressApi(data: { currency: string }) {
  try {
    const response = await client.post(WALLET_CONFIGS.DEPOSIT_WALLET_ADDRESS, data);
    console.log('✅ ~ depositWalletAddressApi ~ response:', response);
    return response.data;
  } catch (error: any) {
    console.error('❌ ~ depositWalletAddressApi ~ error:', {
      message: error?.message,
      status: error?.response?.status,
      statusText: error?.response?.statusText,
      data: error?.response?.data,
      requestData: data
    });
    throw error;
  }
}

export const getUserCardsApi = async (limit = 100, offset = 0) => {
  const response = await client.get(WALLET_CONFIGS.GET_USER_CARDS, {
    params: { limit, offset }
  });
  return response.data;
};

export const blockUserCardApi = async (
  cardId: string,
  blockType: string = 'BLOCKEDBYCARDHOLDER'
) => {
  console.log('blockUserCardApi', cardId, blockType);
  const response = await client.post(`/striga/card/${cardId}/block`, {
    block_type: blockType
  });
  return response.data;
};

export const unblockUserCardApi = async (cardId: string) => {
  console.log('unblockUserCardApi', cardId);
  const response = await client.post(`/striga/card/${cardId}/unblock`);
  return response.data;
};

export const getUnifiedTransactionsApi = async ({
  limit = 10,
  offset = 0,
  tx_type
}: {
  limit?: number;
  offset?: number;
  tx_type?: string | string[] | null;
}) => {
  const response = await client.get('/wallet/unified-transactions', {
    params: { limit, offset, tx_type }
  });
  return response.data;
};

/**
 * Initiate Striga intraledger (user-to-user) transfer.
 * Returns a challenge_id which must be confirmed with OTP.
 */
export const initiateIntraledgerTransferApi = async ({
  receiver_user_id,
  currency,
  amount,
  memo
}: {
  receiver_user_id: string;
  currency: string;
  amount: string;
  memo?: string;
}) => {
  console.log('initiateIntraledgerTransferApi>>>>>>>>>>>>>', receiver_user_id, currency, amount, memo);
  const response = await client.post('/striga/wallet/transfer/intraledger', {
    receiver_user_id,
    currency,
    amount,
    memo // Optional, max 100 characters
  });
  console.log('✅ ~ initiateIntraledgerTransferApi ~ response:', response.data);
  return response.data;
};

/**
 * Confirm Striga transaction with OTP code.
 */
export const confirmStrigaTransactionApi = async ({
  challenge_id,
  verification_code
}: {
  challenge_id: string;
  verification_code: string;
}) => {
  const response = await client.post('/striga/wallet/transaction/confirm', {
    challenge_id,
    verification_code
  });
  return response.data;
};

/**
 * Resend OTP for an existing Striga transaction challenge.
 */
export const resendStrigaTransactionOtpApi = async ({
  challenge_id
}: {
  challenge_id: string;
}) => {
  const response = await client.post('/striga/wallet/transaction/resend-otp', {
    challenge_id
  });
  return response.data;
};

/**
 * Get Striga trade quote for displaying converted amounts (no swap executed).
 *
 * Example:
 * GET /striga/trade/quote?from=USDC&to=EUR&amount=123.45&rate_side=price
 */
export const getStrigaQuoteApi = async ({
  from,
  to,
  amount,
  rate_side = 'price'
}: {
  from: string;
  to: string;
  amount: number | string;
  rate_side?: 'price' | 'buy' | 'sell' | string;
}) => {
  try {
    const amountNum = Number(amount);
    // API: GET /striga/trade/quote?from=USDC&to=EUR&amount=120
    // Body: { "currency": 120 }
    // Note: GET with body is non-standard, but backend may accept it
    const response = await client.request({
      method: 'GET',
      url: '/striga/trade/quote',
      params: {
        from,
        to,
        amount: amountNum
      },
      data: {
        currency: amountNum
      }
    });
    console.log('✅ ~ getStrigaQuoteApi ~ response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ ~ getStrigaQuoteApi ~ error:', {
      message: error?.message,
      status: error?.response?.status,
      statusText: error?.response?.statusText,
      data: error?.response?.data,
      errors: error?.response?.data?.errors,
      validationErrors: error?.response?.data?.validationErrors,
    });
    throw error;
  }
};


export const getAllTransactionsApi = async () => {
  const response = await client.get(WALLET_CONFIGS.GET_ALL_TRANSACTIONS);
  console.log('✅ ~ getAllTransactionsApi ~ response:', response);
  return response.data;
};
export const getUnifiedBalanceApi = async ({
}: {

  }) => {
  const response = await client.get(WALLET_CONFIGS.GET_UNIFIED_BALANCE);
  return response.data;
};

export const createVirtualCardApi = async ({
  nameOnCard,
  threeDSecurePassword,
  type = 'VIRTUAL'
}: {
  nameOnCard: string;
  threeDSecurePassword: string;
  type?: 'VIRTUAL' | 'PHYSICAL' | string;
}) => {
  console.log('createVirtualCardApi', nameOnCard, threeDSecurePassword, type);
  try {
    const response = await client.post('/striga/card/create', {
      nameOnCard,
      threeDSecurePassword,
      type
    });
    console.log('✅ ~ createVirtualCardApi ~ response:', response);
    return response.data;
  } catch (error: any) {
    console.error('❌ ~ createVirtualCardApi ~ error:', {
      message: error?.message,
      status: error?.response?.status,
      statusText: error?.response?.statusText,
      data: error?.response?.data,
      errors: error?.response?.data?.errors,
      validationErrors: error?.response?.data?.validationErrors,
      requestData: { nameOnCard, threeDSecurePassword, type }
    });
    throw error;
  }
};

export const getAssetsApi = async ({
  search = null,
  sort_by = null,
  is_essential = null,
  cursor = null,
  limit = 20
}: {
  search?: string | null;
  sort_by?: string | null;
  is_essential?: boolean | null;
  cursor?: number | null;
  limit?: number;
}) => {
  const response = await client.get(WALLET_CONFIGS.GET_ASSETS, {
    params: {
      search,
      sort_by,
      is_essential,
      cursor,
      limit
    }
  });

  return response.data;
};

export async function getExchangeRates(data: any = {}) {
  const response = await client.post(WALLET_CONFIGS.STRIGA_TRADE_RATES, data);
  return response.data;
}

export async function swapCurrencies(data: SwapRequest): Promise<SwapResponse> {
  const response = await client.post(WALLET_CONFIGS.STRIGA_TRADE_SWAP, data);
  return response.data;
}

export const fetchWalletBalance = async () => {
  const res = await client.get(WALLET_CONFIGS.GET_WALLET_BALANCE);
  return res.data as GetWalletBalanceResponse;
}

export const getAllBalancesApi = async (): Promise<GetAllBalancesResponse> => {
  const response = await client.get(WALLET_CONFIGS.GET_WALLET_BALANCES);
  return response.data;
};
/**
 * Feature notification opt-in APIs
 *
 * POST /user/notify/{feature} - subscribe user to be notified when feature becomes available
 * GET  /user/notify/{feature} - check current subscription status
 */
export async function subscribeFeatureNotify(
  feature: string,
  region?: string
): Promise<{ subscribed: boolean; feature: string; region: string | null }> {
  const res = await client.post(`/user/notify/${feature}`, region ? { region } : {});
  return res.data;
}

export async function getFeatureNotifyStatus(
  feature: string
): Promise<{ subscribed: boolean; feature: string; region: string | null }> {
  const res = await client.get(`/user/notify/${feature}`);
  return res.data;
}

/**
 * Get all exchange rates from Striga.
 * POST /striga/trade/rates
 * Returns all supported ticker pairs with their rates.
 */
export async function getStrigaRatesApi(): Promise<{
  success: boolean;
  rates: Record<string, {
    price: string;
    buy: string;
    sell: string;
    timestamp: number;
    hTimestamp: string;
    currency: string | null;
  }>;
  message: string;
}> {
  try {
    const response = await client.post('/striga/trade/rates');
    console.log('✅ ~ getStrigaRatesApi ~ response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ ~ getStrigaRatesApi ~ error:', {
      message: error?.message,
      status: error?.response?.status,
      statusText: error?.response?.statusText,
      data: error?.response?.data,
    });
    throw error;
  }
}

// Crossmint Wallet API functions

export const getCrossmintWalletsApi = async () => {
  const response = await client.get(WALLET_CONFIGS.GET_CROSSMINT_WALLETS);
  return response.data;
};

export const createCrossmintWalletApi = async () => {
  const response = await client.post(
    WALLET_CONFIGS.CREATE_CROSSMINT_WALLET
  );
  return response.data;
};

export const getCrossmintBalancesApi = async (asset = null) => {
  const response = await client.get(
    WALLET_CONFIGS.GET_CROSSMINT_WALLET_BALANCES,
    {
      params: asset ? { asset } : {},
    }
  );

  return response.data;
};

export async function createCrossmintTransaction(data: CrossmintTransactionPayload) {
  try {
    const response = await client.post(WALLET_CONFIGS.CREATE_CROSSMINT_WALLET_TRANSACTIONS, data);
    return response.data;
  } catch (error: any) {
    console.log('createCrossmintTransaction ~ error:', error);
    throw error;
  }
}

export async function listCrossmintTransactions(params?: {
  page?: string;
  per_page?: string;
  date_from?: string;
  date_to?: string;
}) {
  try {
    const response = await client.get(
      WALLET_CONFIGS.GET_LIST_CROSSMINT_WALLET_TRANSACTIONS,
      { params }
    );
    return response.data;
  } catch (error: any) {
    console.error('~ listCrossmintTransactions ~ error:', error);
    throw error;
  }
}

export async function withdrawCrossmintWallet(data: {
  token: string;
  amount: string;
  address: string;
  chain: string;
  idempotencyKey: string;
}) {
  try {
    const response = await client.post(
      WALLET_CONFIGS.WITHDRAW_CROSSMINT_WALLET,
      data
    );

    return response.data;
  } catch (error: any) {
    console.error('~ withdrawCrossmintWallet ~ error:', error);
    throw error;
  }
}

export async function getCrossmintNetworks(asset: string) {
  try {
    const response = await client.get(
      `${WALLET_CONFIGS.GET_CROSSMINT_WALLET_NETWORKS}/${asset}`
    );

    return response.data;
  } catch (error: any) {
    console.error('~ getCrossmintNetworks ~ error:', error);
    throw error;
  }
}

export async function getCrossmintDepositAddress(data: {
  asset: string;
  network: string;
}) {
  try {
    const response = await client.post(
      WALLET_CONFIGS.WALLET_DEPOSIT_ADDRESS,
      data
    );

    return response.data;
  } catch (error: any) {
    console.error('~ getCrossmintDepositAddress ~ error:', error);
    throw error;
  }
}

export async function createCrossmintP2PTransfer(data: {
  receiverUserId: string;
  amount: string;
  asset: string;
}) {
  try {
    const response = await client.post(
      WALLET_CONFIGS.WALLET_P2P_TRANSFER,
      data
    );

    return response.data;
  } catch (error: any) {
    console.error('~ createCrossmintP2PTransfer ~ error:', error);
    throw error;
  }
}
export async function getCrossmintTransfers(
  params?: GetCrossmintTransfersParams
) {
  try {
    const response = await client.get(
      WALLET_CONFIGS.GET_CROSSMINT_TRANSFERS,
      {
        params: {
          page: params?.page ?? '1',
          per_page: params?.per_page ?? '20',
          date_from: params?.date_from ?? null,
          date_to: params?.date_to ?? null,
          type: params?.type ?? null,
          status: params?.status ?? 'COMPLETED',
        },
      }
    );

    return response.data;
  } catch (error: any) {
    console.error('~ getCrossmintTransfers ~ error:', error);
    throw error;
  }
}
