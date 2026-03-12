import { FC } from 'react';
import { WalletParamList } from '@app/wallet/navigation/types';
import { AppColorValue } from '@app/wallet/common/theme';

export enum AccountValueButtonsId {
  Deposit = 'deposit',
  Withdraw = 'withdraw',
  Buy = 'buy',
  Swap = 'swap',
  History = 'history',
  Sell = 'sell',
  SellDetails = 'SellDetails',
}

export type AccountValueButtonsList = {
  Button: FC<{ color: AppColorValue }>;
  title: string;
  route: keyof WalletParamList;
  id: AccountValueButtonsId;
};
