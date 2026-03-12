/**
 * Types for Wallet/Balance APIs
 */

export interface AssetBalance {
  assetExternalId: string;
  assetId: number;
  decimals: number;
  balance: string;
  assetName: string;
  assetSymbol: string;
  balanceUsd: string;
}

export interface UnifiedBalanceResponse {
  totalBalanceUsd: number;
  balancesByAsset: Record<string, AssetBalance>;
}

export enum CryptoCurrency {
  USDT_BSC = "USDXM"
}

export interface GetWalletBalanceResponse {
  success: boolean;
  walletId: string;
  balances: Record<string, { [key: string]: any }>;
  message?: string;
}

export interface WalletTransactionStatusRequest {
  transactionId: string;
  accountId: string;
}

export interface WalletTransactionStatusResponse {
  success: boolean;
  transactionId: string;
  transactions: Record<string, any>[];
  count: number;
  total: number;
  status: string;
  message: string;
}
// ---- wallet/unified-balances types ----

export type WalletAssetType = 'CRYPTO' | 'FIAT' | string;

export interface WalletBalance {
  id: number;
  asset_id: number;
  asset_symbol: string;
  asset_name: string;
  asset_type: WalletAssetType;
  balance_type: string;
  available_balance: string;
  locked_balance: string;
  status: string;
  provider: string | null;
  price_usd: string;
  available_balance_qud?: string; // keep flexible if backend typo changes
  available_balance_usd?: string;
  locked_balance_usd?: string;
  total_balance_usd?: string;
}

export interface WalletBalanceResponse {
  id: number;
  asset_id: number;
  asset_symbol: string;
  asset_name: string;
  asset_type: WalletAssetType;
  balance_type: string;
  available_balance: string;
  locked_balance: string;
  status: string;
  provider: string | null;
  price_usd: string;
  available_balance_qud?: string; // keep flexible if backend typo changes
  available_balance_usd?: string;
  locked_balance_usd?: string;
  total_balance_usd?: string;
  success: boolean;
  balances: WalletBalance[];
  count: number;
  total_portfolio_usd: string;
  pricing_timestamp: string;
  message: string;
  balances_by_asset: Record<string, AssetBalance>;
  asset_symbols: string[];
}
