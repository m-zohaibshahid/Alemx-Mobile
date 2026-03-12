import { CrossmintWalletsResponse } from 'services/wallet/get-crossmint-wallets';
import type { AssetBalance } from 'types/services/wallet';

export type WalletSubView = 'main' | 'chooseToken';

export interface ProcessedAsset {
  symbol: string;
  assetExternalId: string;
  assetId: number;
  balance: string;
  balanceUsd: string;
  name: string;
  displayBalance: string;
}

export interface WalletFlowContainerProps {
  onClose: () => void;
  chatId?: string;
  chatName?: string;
  onSubViewChange?: (subView: WalletSubView) => void;
  walletSubView:string,
  setWalletSubView:any,
  crossmintWalletsData:any,
  walletBalancesData:any,
}

export interface WalletTabContentProps {
  amount: string;
  onAmountChange: (value: string) => void;
  selectedAsset: AssetBalance | undefined;
  selectedSymbol: string;
  onChooseToken: () => void;
  onSend: () => void;
  onClose: () => void;
  addQuick: (value: number) => void;
  setMax: () => void;
  isSending: boolean;
  recipientUserId: string | null;
}

export interface ChooseTokenListProps {
  assets?: ProcessedAsset[];
  selectedSymbol: string;
  onSelect: (assetExternalId: string) => void;
}

export function processAssets(
  balancesByAsset: Record<string, AssetBalance> | undefined
): ProcessedAsset[] {
  if (!balancesByAsset) return [];

  return Object.values(balancesByAsset)
    .filter(
      (asset): asset is AssetBalance =>
        !!(
          asset &&
          asset.assetSymbol &&
          asset.assetExternalId &&
          asset.balance !== undefined
        )
    )
    .map((asset) => ({
      symbol: asset.assetSymbol,
      assetExternalId: asset.assetExternalId,
      assetId: asset.assetId,
      balance: asset.balance,
      balanceUsd: asset.balanceUsd,
      name: asset.assetName || asset.assetSymbol,
      displayBalance: asset.balance,
    }))
    .sort((a, b) => {
      const balanceA = parseFloat(a.balance) || 0;
      const balanceB = parseFloat(b.balance) || 0;
      if (balanceB !== balanceA) return balanceB - balanceA;
      return a.name.localeCompare(b.name);
    });
}
