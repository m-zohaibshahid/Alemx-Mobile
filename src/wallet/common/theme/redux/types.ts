export type AppThemeState = {
  isDarkTheme: boolean | undefined;
};

export type AssetNetwork = {
  id: number;
  name: string;
  nativeAssetSymbol: string;
  isEvmCompatible: boolean;
  isTest: boolean;
  image?: string;
};

export type AssetsData = {
  id: number;
  name: string;
  symbol: string;
  networkId: number;
  externalId: string;
  decimals: null;
  isEssential: boolean;
  contractAddress: string | null;
  image: string;
  network: AssetNetwork;
  available_balance?: string | number;
  asset_symbol?: string;
  price_usd?: number;
  available_balance_usd?: number;
};

