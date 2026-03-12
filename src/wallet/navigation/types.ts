// Wallet Redux types removed
type AppUserWalletsDto = any;
type UnifiedBalanceByNetworkDto = any;
type UserData = any;
import { ModifiedWallet } from '@app/wallet/components/WalletsList/WalletsList';
import { ReactElement } from 'react';
import { CryptoItem } from '@app/wallet/screens/Wallet/components/CryptocurrenciesList/CryptocurrenciesList';

import { WalletRoute } from './constants';
import { Asset } from 'wallet/screens/SellDetails/type';

export type WalletParamList = {
  [WalletRoute.Wallet]: undefined;
  [WalletRoute.WalletDetails]: { item: UnifiedBalanceByNetworkDto };
  [WalletRoute.CoinDetails]: { item: CryptoItem };
  [WalletRoute.Deposit]: undefined;
  [WalletRoute.DepositDetails]: { item: AppUserWalletsDto };
  [WalletRoute.Withdraw]: undefined;
  [WalletRoute.WithdrawDetails]: { item: ModifiedWallet };
  [WalletRoute.History]: undefined;
  [WalletRoute.TransactionSuccess]: {};
  [WalletRoute.TransactionDetails]: {
    header: ReactElement;
    title: string;
    rows: { [key: string]: string | React.ReactNode };
  };
  [WalletRoute.TransferUser]: { item: UnifiedBalanceByNetworkDto } | undefined;
  [WalletRoute.TransferAsset]: { user: UserData };
  [WalletRoute.TransferDetails]: {
    user: UserData;
    item: UnifiedBalanceByNetworkDto;
  };
  [WalletRoute.Swap]: undefined;
  [WalletRoute.WalletCommingSoon]: undefined;
  [WalletRoute.SwapAssets]: undefined;
  [WalletRoute.KYC]: { token?: string } | undefined;
  [WalletRoute.Sell]: {
    selectingForBox?: 'sell' | 'receive';
    currentSellAsset?: Asset;
    currentReceiveAsset?: Asset;
    fromValue?: string;
    toValue?: string;
  };
  [WalletRoute.SellDetails]: {
    asset?: Asset;
    actionType: 'buy' | 'sell';
    selectingForBox?: 'sell' | 'receive';
    selectedAsset?: Asset;
    selectedSellAsset?: Asset;
    selectedReceiveAsset?: Asset;
    fromValue?: string;
    toValue?: string;
  };
  [WalletRoute.EnterDetails]: undefined;
  [WalletRoute.OTPVerification]: {
    phoneNumber?: string;
    countryCode?: string;
    email?: string;
    challenge_id?: string;
    transactionType?: 'transfer' | 'mobile';
    transferSummary?: {
      receiverName?: string;
      currency?: string;
      amount?: string;
      memo?: string;
    };
  } | undefined;
  [WalletRoute.EmailVerification]: { email?: string } | undefined;
  [WalletRoute.CreateCard]: undefined;
};
