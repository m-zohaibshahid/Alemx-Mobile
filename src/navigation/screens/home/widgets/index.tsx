import React, { memo, useRef, useCallback, useMemo, useState } from 'react';
import { Text, TouchableOpacity, View, ScrollView, Image } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useNavigation } from '@react-navigation/native';
//@ts-ignore
import QRCodeStyled from 'react-native-qrcode-styled';
import ProfileQr from 'navigation/screens/profile-qr';
import useReferralLink from 'services/user/use-referral-link';
import { WidgetsSkeleton } from '../skeletons';
import WalletIcon from 'assets/svgs/wallet.svg';
import CardIcon from 'assets/svgs/card.svg';
import ArrowLineIcon from 'assets/svgs/arrow-line.svg';
import ExchangeIcon from 'assets/svgs/exchange.svg';
import type { TabsScreenProps } from 'types/navigation';
import type { RootStackScreenProps } from 'types/navigation';
import MessengerWidget from '../messenger';
import useAppConfig from 'store/useAppConfig';
// Wallet APIs removed

type ExchangeTicker = {
  symbol: string;
  ticker_status: string;
  total_volume: string | number;
  logo: string | null;
  name: string;
  market_cap: string | number;
  price_change_percentage_24h: string | number;
  price_change_24h: string | number;
  market_cap_rank: string | number;
  price: string | number;
  low_24h: string | number;
  high_24h: string | number;
};

type HomeWidgetsProps = {
  transactions: any[];
  isLoadingTransactions: boolean;
  transactionsError: string | null;
  unifiedBalance: number;
  isLoadingUnifiedBalance: boolean;
  unifiedBalanceError: any;
};

function HomeWidgets({
  transactions,
  isLoadingTransactions,
  transactionsError,
  unifiedBalance,
  isLoadingUnifiedBalance,
  unifiedBalanceError
}: HomeWidgetsProps) {
  const { configs } = useAppConfig();
  const [exchangeData, setExchangeData] = useState<ExchangeTicker[]>([]);
  const [isLoadingExchange, setIsLoadingExchange] = useState(false);
  const [exchangeError, setExchangeError] = useState<string | null>(null);
  const navigation =
    useNavigation<TabsScreenProps<'HomeStack'>['navigation']>();
  const rootNavigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  const { data: referralData } = useReferralLink();
  const referralLink = referralData?.data?.url;

  const sheetRef = useRef<BottomSheetModal>(null);
  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  const handleBalancePress = useCallback(() => {
    try {
      (rootNavigation as any).navigate('BottomTabs', {
        screen: 'WalletStack',
        params: { screen: 'Wallet' }
      } as any);
    } catch (e) {
      try {
        (rootNavigation as any).navigate('WalletStack' as any);
      } catch (_err) {
      }
    }
  }, [rootNavigation]);

  const handleWatchAndEarn = () => {
    console.log('handleWatchAndEarn');
  };

  // Wallet API calls removed
  const safeParseNumber = useCallback((value: number | string | null | undefined): number => {
    if (value === null || value === undefined) {
      return 0;
    }

    if (typeof value === 'number') {
      return Number.isFinite(value) ? value : 0;
    }

    const parsed = Number(value);

    return Number.isFinite(parsed) ? parsed : 0;
  }, []);

  const formatUsdValue = useCallback((value: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2
    }).format(value), []);

  const formatTokenAmount = useCallback((value: number) =>
    new Intl.NumberFormat('en-US', {
      maximumFractionDigits: value < 1 ? 6 : 2
    }).format(value), []);

  // Wallet balance API call removed

  // ✅ Memoize formatting functions
  const formatShortDate = useCallback((isoDate: string) => {
    if (!isoDate) {
      return 'Unknown date';
    }

    const date = new Date(isoDate);

    if (Number.isNaN(date.getTime())) {
      return 'Unknown date';
    }

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  }, []);

  const formatPercentChange = useCallback((value: number) => {
    if (!Number.isFinite(value)) {
      return '0.00%';
    }

    const formatted = Math.abs(value) >= 1000 ? value.toExponential(2) : value.toFixed(2);
    return `${value > 0 ? '+' : ''}${formatted}%`;
  }, []);

  const getTrendColor = useCallback((value: number) =>
    value >= 0 ? 'text-green-1' : 'text-red-5', []);

  // ✅ Memoize rendered transactions to prevent re-rendering
  const renderedTransactions = useMemo(() => {
    if (isLoadingTransactions || transactionsError || transactions.length === 0) {
      return null;
    }
    return transactions.map(item => {
      const symbol = item.cryptoAsset?.symbol ?? 'N/A';
      const amount = safeParseNumber(item.amount);
      const amountUsd = safeParseNumber(item.amountUsd);
      const createdDate =
        item.createdAt ??
        (('updatedAt' in item && item.updatedAt) ? item.updatedAt : '');
      const keyCandidate =
        ('id' in item && item.id !== undefined
          ? item.id
          : ('externalId' in item ? item.externalId : undefined)) ??
        ('transactionHash' in item
          ? item.transactionHash
          : undefined) ??
        createdDate;

      const formattedAmount = formatTokenAmount(amount);
      const formattedUsd = formatUsdValue(amountUsd);
      const displayDate = formatShortDate(createdDate);

      return (
        <View
          className='flex-row items-center justify-between mb-4'
          key={`${item.transactionType}-${keyCandidate}`}>
          <View className='flex-row items-center'>
            <View className='w-8 h-8 rounded-full bg-black-8 justify-center items-center'>
              <Text className='font-inter text-xs font-semibold text-white'>
                {symbol[0]?.toUpperCase() ?? '?'}
              </Text>
            </View>
            <View className='ml-2'>
              <Text className='font-inter text-[10px] font-light text-lm-primary'>
                {item.transactionType}
              </Text>
              <Text className='font-inter text-xs font-medium text-lm-primary'>
                {displayDate}
              </Text>
            </View>
          </View>
          <View className='items-end'>
            <Text className='font-inter text-xs font-medium text-lm-primary'>
              {formattedUsd}
            </Text>
            <Text className='font-inter text-[10px] font-semibold text-gray-5'>
              {formattedAmount} {symbol}
            </Text>
          </View>
        </View>
      );
    });
  }, [isLoadingTransactions, transactionsError, transactions, safeParseNumber, formatTokenAmount, formatUsdValue, formatShortDate]);


  // ✅ Memoize formatted balance
  const formattedBalance = useMemo(() => {
    if (isLoadingUnifiedBalance || unifiedBalanceError) {
      return null;
    }
    return formatUsdValue(unifiedBalance);
  }, [isLoadingUnifiedBalance, unifiedBalanceError, unifiedBalance, formatUsdValue]);

  // ✅ Check if both APIs are still loading
  const isLoadingAll = useMemo(() => {
    return isLoadingTransactions || isLoadingUnifiedBalance;
  }, [isLoadingTransactions, isLoadingUnifiedBalance]);

  // Show skeleton while loading
  if (isLoadingAll) {
    return <WidgetsSkeleton />;
  }

  return (
    <View className='relative my-0 mb-[6px] mt-4'>
      <View className='flex-row flex-wrap'>
        {/* Payments Widget - Top Left */}
        <View className='w-1/2 h-[175px] pr-1 pb-2'>
          <View className='bg-dm-primary w-full h-full border border-gray-2 rounded-2xl relative flex-col justify-end p-4 pt-12'>
            <View className='absolute top-4 left-4 flex-row items-center'>
              <CardIcon color='#4E455A' width={22} height={22} />
              <Text className='mr-2 font-inter text-xs font-normal text-gray-5 ml-2'>
                CARD
              </Text>

            </View>
            <ScrollView
              className='flex-col'
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 8 }}>
              {isLoadingTransactions ? (
                <View className='flex-1 justify-center items-center py-4'>
                  <Text className='font-inter text-xs font-light text-gray-5'>
                    Loading transactions...
                  </Text>
                </View>
              ) : transactionsError ? (
                <View className='flex-1 justify-center item-start py-6'>
                  <Text className='font-inter text-xs font-light text-gray-5'>
                    No recent transactions
                  </Text>
                </View>
              ) : transactions.length === 0 ? (
                <View className='flex-1 justify-center item-start py-6'>
                  <Text className='font-inter text-xs font-light text-gray-5'>
                    No recent transactions
                  </Text>
                </View>
              ) : (
                renderedTransactions
              )}
            </ScrollView>
          </View>
        </View>

        {/* Exchange Widget - Top Right */}
        <View className='w-1/2 h-[175px] pl-1 pb-2'>
          <View className='bg-dm-primary w-full h-full border border-gray-2 rounded-2xl relative flex-col justify-center items-center p-4'>
            <View className='flex-row items-center absolute top-4 left-4'>
              <ExchangeIcon color='#4E455A' width={22} height={22} />
              <Text className='ml-2 font-inter text-xs font-normal text-gray-5'>
                ATTENTION
              </Text>

            </View>
            <Text className='font-inter text-xs font-light text-gray-5 pl-1'>
              No Data Available.
            </Text>
          </View>
        </View>

        {/* Wallet Widget - Bottom Left */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleBalancePress}
          className='w-1/2 h-[175px] pr-1 pb-2'>
          <View className='bg-dm-primary w-full h-full border border-gray-2 rounded-2xl relative flex-col justify-end p-4'>
            <View className='flex-row items-center absolute top-4 left-4'>
              <WalletIcon color='#4E455A' width={22} height={22} />
              <Text className='ml-2 font-inter text-xs font-normal text-gray-5'>
                WALLET
              </Text>
            </View>
            <View>
              <Text className='font-inter text-xs font-light text-lm-primary mt-2'>
                Total amount
              </Text>
              {isLoadingUnifiedBalance ? (
                <Text className='font-inter text-xs font-light text-gray-5 mt-2'>
                  Loading balance...
                </Text>
              ) : unifiedBalanceError ? (
                <Text className='font-inter text-xs font-light text-red-5 mt-2'>
                  {unifiedBalanceError}
                </Text>
              ) : (
                <Text className='font-inter text-base font-semibold text-lm-primary mt-2'>
                  {formattedBalance}
                </Text>
              )}
              {/* Only show the total balance inside the widget per request */}
            </View>
          </View>
        </TouchableOpacity>
        {/* Messenger Widget - Bottom Right */}
        <View className='w-1/2 h-[175px] pl-1 pb-2'>
          <MessengerWidget />
        </View>
        {/* QR Code Button */}
        <TouchableOpacity
          className='absolute w-[70px] h-[70px] top-[135px] left-[50%] bg-black-7 rounded-3xl justify-center items-center z-10'
          style={{ transform: [{ translateX: -35 }] }}
          onPress={handleOpenSheet}>
          <QRCodeStyled
            data={referralLink}
            style={{ backgroundColor: 'transparent' }}
            padding={12}
            size={36}
            //@ts-ignore
            pieceSize={1.4}
            color='#FFFFFF'
          />
        </TouchableOpacity>
      </View>
      <ProfileQr sheetRef={sheetRef as React.RefObject<BottomSheetModal>} />
    </View>
  );
}

export default memo(HomeWidgets);
