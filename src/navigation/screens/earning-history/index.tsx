import React, { useCallback, useMemo } from 'react';
import { Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';

import LoadingModal from 'components/modals/loading';
import useTransactions from 'services/wallet/use-transactions';
import { ALEMX_POINT_SYMBOL } from 'lib/constants/alemx-symbol';
import useWalletBalance from 'services/wallet/use-wallet-balance';
import TransactionCard from 'navigation/screens/wallet/transactions/transaction';
import type { EarnedAlem } from 'types/base/EarnedAlem';
import ScreenHeader from 'components/screen-header';

function EarningHistoryScreen() {
  const { data: balance } = useWalletBalance({
    asset_symbol: ALEMX_POINT_SYMBOL
  });

  const { data: transactionsData, isLoading: transactionsLoading } =
    useTransactions();

  const transactions = useMemo(() => {
    return transactionsData?.pages.map(i => i.data.data).flat();
  }, [transactionsData]);

  const renderTransaction = useCallback(({ item }: { item: EarnedAlem }) => {
    return <TransactionCard transaction={item} />;
  }, []);

  const balanceData = balance?.data?.[0];
  const currentBalance = balanceData?.funding_balance?.available_balance ?? 0;
  const symbol = balanceData?.asset_symbol ?? ALEMX_POINT_SYMBOL;

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader title='Recent History' />
      {transactionsLoading && <LoadingModal />}
      <View className='items-center mt-5'>
        <Text className='text-[64px] leading-[64px] font-int-medium text-white mt-2'>
          {currentBalance}
        </Text>
        <Text className='text-2xl font-int-regular text-white'>seconds</Text>
      </View>
      <View className='flex-1 min-w-[2px] min-h-[2px] mx-5 mt-5'>
        <FlashList
          data={transactions}
          renderItem={renderTransaction}
          estimatedItemSize={68}
          bounces={false}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}

export default EarningHistoryScreen;
