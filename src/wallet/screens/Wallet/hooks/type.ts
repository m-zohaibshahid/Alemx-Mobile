import { ImageSourcePropType } from "react-native";

export type CardStatus = 'ACTIVE' | 'FROZEN' | 'BLOCKED' | 'PENDING' | 'FALSE';

export type CardType = 'VIRTUAL' | 'PHYSICAL';

export interface CardItem {
  id: string;
  name: string;
  type: CardType;
  status: CardStatus;
  maskedCardNumber: string;
  expiryData: string;
  expiryMonth?: number;
  expiryYear?: number;
  cvv?: string;
  balance?: number;
  isVirtual?: boolean;
  last4?: string;
  brand?: string;
}

export interface Transaction {
  id: string;
  type: string;
  from: string;
  amount: number;
  currency: string;
  date: string;
  isPositive: boolean;
  created_at?: string;
  transaction_type?: string;
  tx_type?: string;
  metadata?: {
    bank_account?: {
      label: string;
    };
  };
}

export interface TransactionGroup {
  date: string;
  transactions: Transaction[];
  timestamp: number;
}

export interface Asset {
  id: number;
  name: string;
  symbol: string;
  networkId: number;
  externalId: string;
  decimals: number;
  isEssential: boolean;
  contractAddress: string | null;
  image: string | null;
  network: {
    id: number;
    name: string;
    nativeAssetSymbol: string;
    isEvmCompatible: boolean;
    isTest: boolean;
    image: string;
  };
}

export interface AssetsResponse {
  data: Asset[];
  next_cursor: number | null;
}

export interface UseAssetsParams {
  search?: string;
  sort_by?: string | null;
  is_essential?: boolean;
  limit?: number;
}

export interface SwapRequest {
  from_currency: string;
  to_currency: string;
  amount: string;
  memo?: string;
}

export interface SwapResponse {
  success: boolean;
  transactionId?: string;
  status?: string;
  ticker?: string;
  error?: string;
}

export interface GetWalletBalanceResponse {
  success: boolean;
  walletId: string;
  balances: Record<string, { [key: string]: any }>;
  message?: string;
}

export interface AssetBalance {
  id: number;
  asset_id: number;
  asset_symbol: string;
  asset_name: string;
  asset_type: string;
  balance_type: string;
  available_balance: string;
  locked_balance: string;
  status: string;
  price_usd: number;
  available_balance_usd: number;
  image: ImageSourcePropType | null;
  actionType: string;
}

export interface GetAllBalancesResponse {
  success: boolean;
  balances: AssetBalance[];
  count: number;
  message: string;
}

export interface GetCrossmintTransfersParams {
  page?: string | null;
  per_page?: string | null;
  date_from?: string | null;
  date_to?: string | null;
  type?: string | null;
  status?: string | null;
}
