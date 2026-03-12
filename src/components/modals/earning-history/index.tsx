import React, { useCallback, useMemo } from 'react';
import { Text, View } from 'react-native';
import Modal from 'react-native-modal';
import { FlashList } from '@shopify/flash-list';

import IconButton from 'components/icon-button';
import Caption from 'components/typography/caption';
import { deviceHeight } from 'lib/utils/device-height';
import LoadingIndicator from 'components/loading-indicator';
import TextPrimary from 'components/typography/text-primary';
import useTransactions from 'services/wallet/use-transactions';
import { ALEMX_POINT_SYMBOL } from 'lib/constants/alemx-symbol';
import useWalletBalance from 'services/wallet/use-wallet-balance';
import EarnedHistoryItem from 'components/modals/earning-history/history-item';
import type { EarnedAlem } from 'types/base/EarnedAlem';
import CloseIcon from 'assets/svgs/close.svg';


interface Props {
  open: boolean;
  toggleOpen: () => void;
}

function EarningHistoryModal({ open, toggleOpen }: Props) {
  const { data: balance } = useWalletBalance({
    asset_symbol: ALEMX_POINT_SYMBOL,
  });

  const {
    data: transactionsData,
    isLoading: transactionsLoading,
  } = useTransactions();

  const transactions = useMemo(() => {
    return transactionsData?.pages.map(i => i.data.data).flat();
  }, [transactionsData]);

  const renderHistoryItem = useCallback(({ item }: { item: EarnedAlem }) => (
    <EarnedHistoryItem item={item} />
  ), []);

  const balanceData = balance?.data?.[0];
  const currentBalance = balanceData?.funding_balance?.available_balance ?? 0;
  const symbol = balanceData?.asset_symbol ?? ALEMX_POINT_SYMBOL;

  return (
    <Modal
      isVisible={open}
      statusBarTranslucent
      deviceHeight={deviceHeight}
      backdropColor='#040404e1'
      backdropTransitionOutTiming={0}
      onBackdropPress={toggleOpen}
      onBackButtonPress={toggleOpen}
    >
      <View className='h-[95%] pb-5 pt-2 bg-secondary-bg rounded-2xl'>
        <IconButton
          onPress={toggleOpen}
          className='self-end right-3 top-1'
        >
          <CloseIcon
            width={24}
            height={24}
          />
        </IconButton>
        <View className='items-center mb-6'>
          <Text className='text-2xl font-int-regular text-txt-dm-primary'>
            Recent History
          </Text>
          <Caption className='text-sm font-int-medium text-center  mx-10 mt-2'>
            Here you can see your history of earned tokens
          </Caption>
          <Text className='text-base font-int-regular text-white uppercase mt-5'>
            Total amount
          </Text>
          <Text className='text-[64px] leading-[64px] font-int-medium text-white mt-2'>
            {currentBalance}
          </Text>
          <Text className='text-2xl font-int-regular text-white'>
            {symbol}
          </Text>
        </View>
        <View className='flex-row items-center pb-2 px-4 mt-5'>
          <Text className='text-[10px] leading-4 font-int-regular text-white uppercase'>
            Amount
          </Text>
          <Text className='flex-1 ml-2 text-[10px] leading-4 font-int-regular text-white uppercase'>
            Reason
          </Text>
          <Text className='text-[10px] leading-4 font-int-regular text-white uppercase'>
            Will be active through
          </Text>
        </View>
        {transactions && (
          <FlashList
            data={transactions}
            renderItem={renderHistoryItem}
            estimatedItemSize={69}
            bounces={false}
            ListEmptyComponent={() => (
              <View className='items-center pt-10'>
                <TextPrimary>
                  There is no earnings yet.
                </TextPrimary>
              </View>
            )}
          />
        )}
        {transactionsLoading && <LoadingIndicator className='mt-5' />}
      </View>
    </Modal>
  );
}

export default EarningHistoryModal;
