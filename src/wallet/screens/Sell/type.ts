import { Asset } from "../SellDetails/type";

export interface SellScreenRouteParams {
  selectingForBox?: 'sell' | 'receive' | null;
  currentSellAsset?: Asset;
  currentReceiveAsset?: Asset;
  fromValue?: string;
  toValue?: string;
  actionType?: 'buy' | 'sell';
}
