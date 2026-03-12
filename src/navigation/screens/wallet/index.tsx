import React from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// import WalletUsers from 'navigation/screens/wallet/users';
// import WalletActions from 'navigation/screens/wallet/actions';
import WalletBalance from 'navigation/screens/wallet/balance';
// import MyWalletAssets from 'navigation/screens/wallet/my-assets';
import MyTransactions from 'navigation/screens/wallet/transactions';
import WalletHeader from 'components/wallet-header';

function BalanceDetailScreen() {
  return (
    <SafeAreaView className='flex-1' edges={['left', 'right']}>
      <WalletHeader title='Balance' />
      <ScrollView
        className='flex-1 pl-3'
        bounces={false}
        showsVerticalScrollIndicator={false}>
        {/* <WalletUsers /> */}
        <WalletBalance />
        {/* <WalletActions /> */}
        {/* <MyWalletAssets /> */}
        <MyTransactions />
      </ScrollView>
    </SafeAreaView>
  );
}

export default BalanceDetailScreen;
