import { useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { FC, useCallback } from "react";
import { AppTouchable, AppView, AppText } from "wallet/common/components";
import { AppImage } from "wallet/common/components/AppImage/AppImage";
import { useAppTheme } from "wallet/common/theme";
import { WalletRoute } from "wallet/navigation/constants";
import { WalletParamList } from "wallet/navigation/types";
import { RouteProp } from '@react-navigation/native';
import { Asset } from "wallet/screens/SellDetails/type";
import { AssetItemProps } from "./type";
import { ImageSourcePropType } from "react-native";

export const formatUsdBalance = (balance: number | string): string => {
    const numericBalance = Number(balance);

    if (isNaN(numericBalance)) return '0.00';

    if (numericBalance > 0 && numericBalance < 0.01) {
        return numericBalance.toFixed(6);
    }

    return numericBalance.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
};

const ICONS_LIST: Record<string, any> = {
    USDC: require('assets/images/Usdc.png'),
    BTC: require('assets/images/btc.png'),
    ETH: require('assets/images/Etherium.png'),
    SOL: require('assets/images/Solana.png'),
    POL: require('assets/images/Polygon.png'),
    BNB: require('assets/images/bnb.png'),
    EUR: require('assets/images/Euro.png'),
};


const AssetItems: FC<AssetItemProps> = React.memo(({ item, selectingForBox, actionType }) => {
    const navigation = useNavigation<NativeStackNavigationProp<WalletParamList>>();
    const route = useRoute<RouteProp<WalletParamList, WalletRoute.Sell>>();
    const { colors } = useAppTheme();

    const { currentSellAsset, currentReceiveAsset } =
        route.params || {};

    const getAssetIcon = (symbol?: string): ImageSourcePropType | null => {
        if (!symbol) return null;
        return ICONS_LIST[symbol.toUpperCase()] ?? null;
    };

    const assetIcon = getAssetIcon(item.asset_symbol);

    const handleContinue = useCallback(() => {
        const assetData: Asset = {
            asset_symbol: item.asset_symbol,
            name: item.asset_name,
            price: parseFloat(item.available_balance) || 0,
            image: assetIcon ? assetIcon : { uri: item.image },
            balance: parseFloat(item.available_balance) || 0,
            available_balance: parseFloat(item.available_balance) || 0,
            symbol: item.asset_symbol,
            price_usd: item.price_usd,
        };

        if (selectingForBox === 'sell') {
            navigation.navigate(WalletRoute.SellDetails, {
                selectedSellAsset: assetData,
                selectedReceiveAsset: currentReceiveAsset,
                fromValue: route.params?.fromValue || '',
                toValue: route.params?.toValue || '',
                rawAssetData: item,
                actionType,
            });
        } else if (selectingForBox === 'receive') {
            navigation.navigate(WalletRoute.SellDetails, {
                selectedReceiveAsset: assetData,
                selectedSellAsset: currentSellAsset,
                fromValue: route.params?.fromValue || '',
                toValue: route.params?.toValue || '',
                rawAssetData: item,
                actionType,
            });
        }
    }, [
        navigation, selectingForBox, item, assetIcon, currentReceiveAsset, currentSellAsset, route.params
    ]);

    return (
        <AppTouchable
            flexDirection="row"
            justifyContent="space-between"
            alignItems="center"
            padding={6}
            marginVertical={2}
            borderWidth={1}
            borderRadius={8}
            borderColor={colors.inputBorderColor}
            backgroundColor={colors.primaryLightColor}
            onPress={handleContinue}
        >
            <AppView flexDirection="row" alignItems="center" paddingHorizontal={3}>
                <AppImage
                    source={getAssetIcon(item.asset_symbol)}
                    uri={!getAssetIcon(item.asset_symbol) ? item.image : undefined}
                    height={32}
                    width={32}
                    borderRadius={20}
                />

                <AppView marginLeft={12}>
                    <AppText textStyle="semi_bold_16_24">{item.asset_symbol}</AppText>
                    <AppText textStyle="regular_12_18">{item.asset_name}</AppText>
                </AppView>
            </AppView>

            <AppView alignItems="flex-end" paddingHorizontal={3}>
                <AppText textStyle="semi_bold_16_24">
                    {/* {formatPrice(item.available_balance)} */}
                    {formatUsdBalance(item.available_balance)}
                </AppText>
                <AppText textStyle="regular_13_20" color="#8A8D96">
                    ${formatUsdBalance(item.available_balance_usd)}
                </AppText>
            </AppView>
        </AppTouchable>
    );
},
    // Custom comparison for memo
    (prevProps, nextProps) => {
        return prevProps.item.id === nextProps.item.id &&
            prevProps.selectingForBox === nextProps.selectingForBox;
    });

export default AssetItems;
