import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ScreenHeader from 'components/screen-header';
import WalletHeader from 'components/wallet-header';
import WalletScreen from 'navigation/screens/wallet';
import EarningHistoryScreen from 'navigation/screens/earning-history';
import CreateCardScreen from '@app/wallet/screens/Wallet/components/BankCardsTab/CreateCard';
import type { WalletStackParamList } from 'types/navigation';

const Stack = createNativeStackNavigator<WalletStackParamList>();

function WalletStack() {
  return (
    <Stack.Navigator initialRouteName='Wallet'>
      <Stack.Screen
        name='Wallet'
        component={WalletScreen}
        options={{
          header: () => <WalletHeader title='Balance' />
        }}
      />
      <Stack.Screen
        name='EarningHistory'
        component={EarningHistoryScreen}
        options={{
          header: () => <ScreenHeader title='Recent History' />
        }}
      />
      <Stack.Screen
        name='CreateCard'
        component={CreateCardScreen}
        options={{
          header: () => <ScreenHeader title='Create Card' />
        }}
      />
    </Stack.Navigator>
  );
}

export default WalletStack;
