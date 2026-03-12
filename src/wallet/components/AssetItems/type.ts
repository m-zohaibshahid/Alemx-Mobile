import { AssetBalance } from "wallet/screens/Wallet/hooks/type";

export interface AssetItemProps {
  item: AssetBalance;
  selectingForBox?: 'sell' | 'receive' | null;
  actionType?: 'buy' | 'sell';
}
