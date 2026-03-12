import React from 'react';
import { Pressable, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { useNavigation } from '@react-navigation/native';

import { COLORS } from 'lib/colors';
import Caption from 'components/typography/caption';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import { ALEMX_POINT_SYMBOL } from 'lib/constants/alemx-symbol';
import useWalletBalance from 'services/wallet/use-wallet-balance';
import type { WalletAssetType } from 'lib/constants/wallet-assets';
import type { WalletStackScreenProps } from 'types/navigation';


interface Props {
  asset: WalletAssetType;
}

function MyAssetCard({ asset }: Props) {
  const navigation = useNavigation<WalletStackScreenProps<'Wallet'>['navigation']>();

  const { data, isLoading } = useWalletBalance({
    asset_symbol: ALEMX_POINT_SYMBOL,
  });

  function handleCardPress() {
    navigation.navigate('EarningHistory');
  }

  const balanceData = data?.data?.[0];
  const balance = balanceData?.funding_balance?.available_balance ?? 0;
  const symbol = balanceData?.asset_symbol ?? ALEMX_POINT_SYMBOL;

  return (
    <Pressable
      onPress={handleCardPress}
      className='w-full h-[176px] bg-secondary-bg px-3 py-4 rounded-[20px] mr-3'
    >
      <View className='flex-row'>
        <StyledFastImage
          source={asset.imageUrl}
          className='w-9 h-9 rounded-full'
        />
        <View className='ml-2'>
          <TextPrimary>
            {asset.name}
          </TextPrimary>
          <Caption>
            {asset.shortName}
          </Caption>
        </View>
      </View>
      <View className='w-[240px] self-center justify-center items-center'>
        <LineChart
          initialSpacing={0}
          endSpacing={0}
          spacing={25}
          data={asset.chartData}
          hideDataPoints
          isAnimated
          animateOnDataChange
          hideAxesAndRules
          hideRules
          hideYAxisText
          color={COLORS.secondary}
          height={40}
          thickness={2}
          maxValue={100}
          animationEasing={800}
        />
      </View>
      {(asset.id == '0' && !isLoading) && (
        <TextPrimary className='mt-5'>
          {balance} seconds
        </TextPrimary>
      )}
      {/* {asset.id == '1' && (
        <>
          <View>
            <TextPrimary>
              {asset.currency}{asset.value}
            </TextPrimary>
            <Caption className='text-secondary font-int-medium mt-1'>
              {asset.currency}{asset.priceChange.value} • {asset.priceChange.percentage}%
            </Caption>
          </View>
        </>
      )} */}
    </Pressable>
  );
}

export default MyAssetCard;
