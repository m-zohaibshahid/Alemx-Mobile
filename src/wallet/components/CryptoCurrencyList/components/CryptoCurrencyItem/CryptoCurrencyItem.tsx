import { AppText, AppTouchable, AppView } from '@app/wallet/common/components';
import { useAppTheme } from '@app/wallet/common/theme';
// Wallet Redux types removed
type AssetsData = any;
import { AppImage } from '@app/wallet/common/components/AppImage/AppImage';

export function CryptoCurrencyItem({
  item,
  onPress,
}: {
  item: AssetsData;
  onPress?: (item: AssetsData) => void;
}) {
  const {
    colors,
    cryptoCurrencyList: { secondaryTextColor, itemContainer, icon },
  } = useAppTheme();

  return (
    <AppTouchable
      onPress={() => onPress?.(item)}
      borderWidth={itemContainer.borderWidth}
      borderColor={itemContainer.borderColor}
      borderRadius={itemContainer.borderRadius}
      marginBottom={itemContainer.marginBottom}
      height={itemContainer.height}
      flexDirection="row"
      alignItems="center"
      paddingHorizontal={itemContainer.paddingHorizontal}
      backgroundColor={colors.primaryLightColor}>
      {item.image ? (
        <AppImage
          uri={item.image}
          height={icon.height}
          width={icon.width}
          marginRight={icon.marginRight}
        />
      ) : (
        <AppView
          alignItems="center"
          justifyContent="center"
          height={icon.height}
          width={icon.width}
          borderRadius={icon.borderRadius}
          backgroundColor={colors.buttonPrimary}
          marginRight={icon.marginRight}>
          <AppText textStyle="semi_bold_12_18">
            {item.symbol.slice(0, 2)}
          </AppText>
        </AppView>
      )}

      <AppView flex={1}>
        <AppView flexDirection="row" justifyContent="space-between">
          <AppText textStyle="medium_14_20">{item.symbol}</AppText>
          <AppText textStyle="medium_14_20" />
        </AppView>
        <AppView flexDirection="row" justifyContent="space-between">
          <AppText textStyle="regular_12_18">{item.name}</AppText>
          <AppText textStyle="regular_12_18" color={secondaryTextColor.color} />
        </AppView>
      </AppView>
      <AppView />
    </AppTouchable>
  );
}
