import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { FC, memo } from 'react';

import { WalletScreen } from '@app/wallet/screens/Wallet/WalletScreen';
import { DepositScreen } from '@app/wallet/screens/Deposit/DepositScreen';
import { DepositDetailsScreen } from '@app/wallet/screens/DepositDetails/DepositDetailsScreen';
import { WithdrawScreen } from '@app/wallet/screens/Withdraw/WithdrawScreen';
import { WithdrawDetailsScreen } from '@app/wallet/screens/WithdrawDetails/WithdrawDetailsScreen';
import { HistoryScreen } from '@app/wallet/screens/History/History';
import { WalletDetailsScreen } from '@app/wallet/screens/WalletDetails/WalletDetailsScreen';
import { CoinDetailsScreen } from '@app/wallet/screens/CoinDetails/CoinDetailsScreen';
import { TransferUserScreen } from '@app/wallet/screens/Transfer/TransferUserScreen';
import { TransferAssetScreen } from '@app/wallet/screens/Transfer/TransferAssetScreen';
import { TransferDetailsScreen } from '@app/wallet/screens/TransferDetails/TransferDetailsScreen';
import { TransactionDetailsScreen } from '@app/wallet/screens/TransactionDetails/TransactionDetails';
import { SwapScreen } from '@app/wallet/screens/Swap/Swap';
import { SwapAssetsScreen } from '@app/wallet/screens/SwapAssets/SwapAssets';
import { KYCScreen } from '@app/wallet/screens/KYC/KYCScreen';
import { EnterDetailsScreen } from '@app/wallet/screens/EnterDetails/EnterDetailsScreen';
import { OTPVerificationScreen } from '@app/wallet/screens/OTPVerification/OTPVerificationScreen';
import { EmailVerificationScreen } from '@app/wallet/screens/EmailVerification/EmailVerificationScreen';
import CreateCardScreen from '@app/wallet/screens/Wallet/components/BankCardsTab/CreateCard';

import { noHeaderOptions, WalletRoute } from './constants';
import { WalletParamList } from './types';
import { SellScreen } from 'wallet/screens/Sell/Sell';
import { SellDetailsScreen } from 'wallet/screens/SellDetails/SellDetails';
import { WalletCommingSoon } from 'wallet/screens/WalletComingSoon';
import TransactionSuccess from 'wallet/screens/TransactionSuccess';

const Wallet = createNativeStackNavigator<WalletParamList>();

export const WalletNavigator: FC = memo(() => {
  return (
    <Wallet.Navigator
      screenOptions={noHeaderOptions}
      initialRouteName={WalletRoute.Wallet}>
      <Wallet.Screen name={WalletRoute.Wallet} component={WalletScreen} />
      <Wallet.Screen name={WalletRoute.WalletCommingSoon} component={WalletCommingSoon} />
      <Wallet.Screen name={WalletRoute.WalletDetails} component={WalletDetailsScreen} />
      <Wallet.Screen name={WalletRoute.CoinDetails} component={CoinDetailsScreen} />
      <Wallet.Screen name={WalletRoute.Deposit} component={DepositScreen} />
      <Wallet.Screen name={WalletRoute.DepositDetails} component={DepositDetailsScreen} />
      <Wallet.Screen name={WalletRoute.Withdraw} component={WithdrawScreen} />
      <Wallet.Screen name={WalletRoute.History} component={HistoryScreen} />
      <Wallet.Screen name={WalletRoute.TransactionDetails} component={TransactionDetailsScreen} />
      <Wallet.Screen name={WalletRoute.TransferUser} component={TransferUserScreen} />
      <Wallet.Screen name={WalletRoute.TransferAsset} component={TransferAssetScreen} />
      <Wallet.Screen name={WalletRoute.TransferDetails} component={TransferDetailsScreen} />
      <Wallet.Screen name={WalletRoute.WithdrawDetails} component={WithdrawDetailsScreen} />
      <Wallet.Screen name={WalletRoute.Swap} component={SwapScreen} />
      <Wallet.Screen name={WalletRoute.SwapAssets} component={SwapAssetsScreen} />
      <Wallet.Screen name={WalletRoute.Sell} component={SellScreen} />
      <Wallet.Screen name={WalletRoute.SellDetails} component={SellDetailsScreen} />
      <Wallet.Screen name={WalletRoute.KYC} component={KYCScreen} />
      <Wallet.Screen name={WalletRoute.EnterDetails} component={EnterDetailsScreen} />
      <Wallet.Screen name={WalletRoute.OTPVerification} component={OTPVerificationScreen} />
      <Wallet.Screen name={WalletRoute.EmailVerification} component={EmailVerificationScreen} />
      <Wallet.Screen name={WalletRoute.CreateCard} component={CreateCardScreen} />
      <Wallet.Screen name={WalletRoute.TransactionSuccess} component={TransactionSuccess} />
    </Wallet.Navigator>
  );
});
