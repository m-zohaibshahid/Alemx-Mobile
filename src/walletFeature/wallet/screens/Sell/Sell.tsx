import React, { FC, useState, useCallback, useEffect, useMemo } from 'react';
import { FlatList } from 'react-native';
import { AppScreen, AppView, AppText, AppInput, AppIcon, AppTouchable } from '@app/walletFeature/wallet/common/components';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { WalletParamList } from 'walletFeature/wallet/navigation/types';
import { WalletRoute } from 'walletFeature/wallet/navigation/constants';
import { RouteProp } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@app/walletFeature/wallet/common/redux';
import { getAssetsThunk } from '@app/walletFeature/wallet/redux/thunks';
import { selectAssets, selectNextAssetCursor } from '@app/walletFeature/wallet/redux/selectors';
import { AssetsData } from '@app/walletFeature/wallet/redux/types';
import { paginationLimit } from '@app/walletFeature/wallet/screens/Wallet/constants';
import { AppImage } from '@app/walletFeature/wallet/common/components/AppImage/AppImage';
import { useAppTheme } from 'walletFeature/wallet/common/theme';
import useWalletBalance from 'services/wallet/use-wallet-balance';

// Transform AssetsData once
const transformAssetData = (asset: AssetsData) => ({
    id: asset.id.toString(),
    symbol: asset.symbol,
    name: asset.name,
    price: 0,
    subPrice: null,
    image:{ uri: asset.image },
});

interface AssetItemProps {
    item: AssetsData;
    selectingForBox?: 'sell' | 'receive' | null;
}

const AssetItem: FC<AssetItemProps> = React.memo(({ item, selectingForBox }) => {
    const navigation = useNavigation<NativeStackNavigationProp<WalletParamList>>();
    const localAsset = useMemo(() => transformAssetData(item), [item]);
    const { colors } = useAppTheme();

    const handleContinue = () => {
        navigation.navigate(WalletRoute.SellDetails, {
            asset: {
                symbol: item.symbol,
                name: item.name,
                price: localAsset.price,
                image: localAsset.image
            },
            selectingForBox: selectingForBox || undefined
        });
    };

    return (
        <AppTouchable
            flexDirection='row'
            justifyContent='space-between'
            alignItems='center'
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
                    uri={item.image}
                    height={32}
                    width={32}
                    borderRadius={20}
                />
                <AppView marginLeft={12}>
                    <AppText textStyle="semi_bold_16_24">{item.symbol}</AppText>
                    <AppText textStyle="regular_12_18">{item.name}</AppText>
                </AppView>
            </AppView>

            <AppView alignItems="flex-end" paddingHorizontal={3}>
                <AppText textStyle="semi_bold_16_24">{localAsset.price.toLocaleString()}</AppText>
                {localAsset.subPrice != null && (
                    <AppText textStyle="regular_13_20" color="#8A8D96">
                        ${localAsset.subPrice.toLocaleString()}
                    </AppText>
                )}
            </AppView>
        </AppTouchable>
    );
});

export const SellScreen = () => {
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const route = useRoute<RouteProp<WalletParamList, WalletRoute.Sell>>();

    const dispatch = useAppDispatch();
    const assets = useSelector(selectAssets);
    const nextCursor = useSelector(selectNextAssetCursor);
    const selectingForBox = route.params?.selectingForBox || null;
    const { data, isLoading, error } = useWalletBalance();
    // console.log('getWllateBalance------>', data);

    // Debounce search
    useEffect(() => {
        const timer =  setDebouncedSearch(search);
        return () => timer;
    }, [search]);

    // Fetch assets
    useEffect(() => {
        dispatch(getAssetsThunk({
            limit: paginationLimit,
            cursor: 1,
            search: debouncedSearch || undefined
        }));
    }, [dispatch, debouncedSearch]);


    // Load more
    const loadMoreAssets = useCallback(() => {
        if (nextCursor) {
            dispatch(getAssetsThunk({
                limit: paginationLimit,
                cursor: nextCursor,
                search: debouncedSearch || undefined
            }));
        }
    }, [dispatch, nextCursor, debouncedSearch]);

    // 1. Filter immediately from local data
    const filteredAssets = useMemo(() => {
        return assets.data.filter(
            (asset) =>
                asset.symbol.toLowerCase().includes(search.toLowerCase()) ||
                asset.name.toLowerCase().includes(search.toLowerCase())
        );
    }, [assets.data, search]);

    const keyExtractor = useCallback(
        (item: AssetsData, index: number) => `${item.id}-${item.symbol}-${item.networkId}-${index}`,
        []
    );

    const renderItem = useCallback(
        ({ item }: { item: AssetsData }) => <AssetItem item={item} selectingForBox={selectingForBox} />,
        [selectingForBox]
    );

    return (
        <AppScreen title="Select asset" showScrollIndicator={false}>
            <AppView flex={1}>
                <AppInput
                    placeholder="Search assets"
                    value={search}
                    onChangeText={setSearch}
                    marginVertical={12}
                    width={'auto'}
                    height={42}
                    borderRadius={6}
                    alignItems='center'
                    rightContent={
                        <AppView marginRight={6}>
                            <AppIcon name="Search" color="#8A8D96" />
                        </AppView>
                    }
                />
                <AppView marginHorizontal={2} marginBottom={6}>
                    <AppText textStyle="regular_13_20" color="#8A8D96">Assets list</AppText>
                </AppView>
                <FlatList<AssetsData>
                    data={filteredAssets}
                    keyExtractor={keyExtractor}
                    renderItem={renderItem}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{ paddingBottom: 20 }}
                    onEndReached={loadMoreAssets}
                    onEndReachedThreshold={0.2}
                    removeClippedSubviews
                    initialNumToRender={10}
                    maxToRenderPerBatch={10}
                    windowSize={5}
                    ListEmptyComponent={
                        <AppView padding={20} alignItems="center">
                            <AppText textStyle="regular_14_20" color="#8A8D96">
                                No assets found
                            </AppText>
                        </AppView>
                    }
                />
            </AppView>
        </AppScreen>
    );
};
