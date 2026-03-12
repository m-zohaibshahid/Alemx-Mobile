import {
  AppText,
  AppTouchable,
  AppView,
  CurrencyIcon
} from '@app/wallet/common/components';
import { FC } from 'react';
import { useAppTheme } from '@app/wallet/common/theme';
import {
  formatNumber,
  getDecimals
} from '@app/wallet/common/utils/number';
import { NetworkItem } from '@app/wallet/screens/WalletDetails/components/NetworkItem/NetworkItem';
// Wallet Redux types removed
type UnifiedBalanceByNetworkDto = any;
import { AmountValue } from '@app/wallet/components/AmountValue/AmountValue';



export const BalanceItem: FC<{
  item: UnifiedBalanceByNetworkDto;
  onPress?: (item: UnifiedBalanceByNetworkDto) => void;
  showAssets?: boolean;
  hasAssets?: boolean;
}> = ({ item, onPress, showAssets = false, hasAssets }) => {
  const {
    colors,
    cryptoCurrencyList: { secondaryTextColor, itemContainer, icon }
  } = useAppTheme();

  return (
    <AppView
      borderWidth={itemContainer.borderWidth}
      borderColor={itemContainer.borderColor}
      borderRadius={itemContainer.borderRadius}
      marginBottom={itemContainer.marginBottom}
      backgroundColor={colors.primaryLightColor}
      paddingVertical={itemContainer.paddingVertical}
      paddingHorizontal={itemContainer.paddingHorizontal}>
      <AppTouchable
        onPress={() => onPress?.(item)}
        flexDirection='row'
        alignItems='center'>
        <AppView marginRight={icon.marginRight}>
          <CurrencyIcon
            symbol={item.symbol}
            size={icon.height || 40}
          />
        </AppView>

        <AppView justifyContent='space-between' flexDirection='row' flex={1}>
          <AppView justifyContent='space-between'>
            <AppText textStyle='medium_14_20'>{item.symbol}</AppText>
            <AppText textStyle='regular_12_18'>{item.name}</AppText>
          </AppView>
          <AppView alignItems='flex-end' justifyContent='space-between'>
            <AmountValue
              hideTooltip
              value={Number(item?.totalBalanceAcrossNetworks.balance ?? 0)}
              Component={<AppText textStyle='medium_14_20' />}
            />
            <AppText textStyle='regular_12_18' color={secondaryTextColor.color}>
              {formatNumber(
                Number(item?.totalBalanceAcrossNetworks.balanceUsd ?? 0),
                'currency',
                2,
                getDecimals(item.networks[0]?.asset.decimals)
              )}
            </AppText>
          </AppView>
        </AppView>
        <AppView />
      </AppTouchable>
      {showAssets && hasAssets && (
        <>
          <AppView
            alignSelf='center'
            height={1}
            backgroundColor={colors.inputBorderColor}
            width='100%'
            marginVertical={15}
          />
          <AppView marginLeft={25}>
            <NetworkItem networks={item.networks} />
          </AppView>
        </>
      )}
    </AppView>
  );
};
