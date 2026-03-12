export enum WalletRoute {
  Wallet = 'Wallet',
  WalletDetails = 'WalletDetails',
  CoinDetails = 'CoinDetails',
  Deposit = 'Deposit',
  DepositDetails = 'DepositDetails',
  Withdraw = 'Withdraw',
  WithdrawDetails = 'WithdrawDetails',
  History = 'History',
  TransactionDetails = 'TransactionDetails',
  TransferUser = 'TransferUser',
  TransferAsset = 'TransferAsset',
  TransferDetails = 'TransferDetails',
  Swap = 'Swap',
  SwapAssets = 'SwapAssets',
  KYC = 'KYC',
  EnterDetails = 'EnterDetails',
  OTPVerification = 'OTPVerification',
  EmailVerification = 'EmailVerification',
  CreateCard = 'CreateCard',
  Sell = 'Sell',
  SellDetails = 'SellDetails',
  WalletCommingSoon = 'WalletCommingSoon',
  TransactionSuccess = 'TransactionSuccess',
}

export const noHeaderOptions = { headerShown: false };

export const noGestureOptions = { gestureEnabled: false };

export const noHeaderNoGestureOptions = {
  ...noHeaderOptions,
  ...noGestureOptions
};

export const transparentModalOptions = {
  presentation: 'transparentModal'
} as const;
