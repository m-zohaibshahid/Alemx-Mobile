import React, { useState, useCallback, useMemo, useRef } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { AppScreen, AppView, AppText, AppInput, AppIcon } from 'wallet/common/components';
import { useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { WalletParamList } from 'wallet/navigation/types';
import { WalletRoute } from 'wallet/navigation/constants';
import { useAppTheme } from 'wallet/common/theme';
import { debounce } from 'lodash';
import Skeleton from 'components/skeleton';
import AssetItems from 'wallet/components/AssetItems/AssetItems';
import { useBalances } from '../Wallet/hooks/useAllBalances';
import { AssetBalance } from '../Wallet/hooks/type';
import { useExchangeRates } from '../Wallet/hooks/useStrigaExchangeRates';

export const SellScreen = () => {
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const flatListRef = useRef<FlatList>(null);
    const { colors } = useAppTheme();

    const route = useRoute<RouteProp<WalletParamList, WalletRoute.Sell>>();
    const params = route.params || {};

    const {
        selectingForBox = null,
        currentReceiveAsset,
        currentSellAsset,
        actionType,
    } = params;

    const {
        data: balanceData,
        isLoading,
        isFetching,
        refetch,
    } = useBalances();
    const { data: exchangeRates } = useExchangeRates({});

    useFocusEffect(
        useCallback(() => {
            refetch();
        }, [refetch])
    );
    // Debounce search input for performance
    const debouncedSetSearch = useMemo(
        () => debounce((text: string) => setDebouncedSearch(text)), []);
    const handleSearchChange = useCallback(
        (text: string) => {
            setSearch(text);
            debouncedSetSearch(text);
        },
        [debouncedSetSearch]
    );

    const hasPairWithCurrency = useCallback(
        (assetSymbol: string, targetCurrencySymbol: string): boolean => {
            if (!exchangeRates?.rates || !assetSymbol || !targetCurrencySymbol) {
                return false;
            }

            const directPair = `${assetSymbol}${targetCurrencySymbol}`;
            const reversePair = `${targetCurrencySymbol}${assetSymbol}`;

            return !!(exchangeRates.rates[directPair] || exchangeRates.rates[reversePair]);
        },
        [exchangeRates]
    );

    const allBalances = useMemo(() => {
        if (!balanceData) return [];

        const combined: AssetBalance[] = [
            ...(balanceData.fiat || []),
            ...(balanceData.crypto || []),
        ];

        // Apply search filter
        let filtered = combined;
        if (debouncedSearch) {
            const searchLower = debouncedSearch.toLowerCase();
            filtered = filtered.filter(
                (balance) =>
                    balance.asset_symbol.toLowerCase().includes(searchLower) ||
                    balance.asset_name.toLowerCase().includes(searchLower)
            );
        }

        // Apply currency pairing filters based on action type and selection context
        if (actionType === 'buy' && selectingForBox === 'sell') {
            if (currentReceiveAsset?.asset_symbol && exchangeRates?.rates) {
                const receiveSymbol = currentReceiveAsset.asset_symbol;
                filtered = filtered.filter(
                    (asset) =>
                        asset.asset_symbol !== receiveSymbol &&
                        hasPairWithCurrency(asset.asset_symbol, receiveSymbol)
                );
            }
        } else if (actionType === 'sell' && selectingForBox === 'receive') {
            if (currentSellAsset?.asset_symbol && exchangeRates?.rates) {
                const sellSymbol = currentSellAsset.asset_symbol;
                filtered = filtered.filter(
                    (asset) =>
                        asset.asset_symbol !== sellSymbol &&
                        hasPairWithCurrency(sellSymbol, asset.asset_symbol)
                );
            }
        } else if (actionType === 'sell' && selectingForBox === 'sell') {
            if (currentReceiveAsset?.asset_symbol && exchangeRates?.rates) {
                const receiveSymbol = currentReceiveAsset.asset_symbol;
                filtered = filtered.filter(
                    (asset) =>
                        asset.asset_symbol !== receiveSymbol &&
                        hasPairWithCurrency(asset.asset_symbol, receiveSymbol)
                );
            }
        }

        return filtered;
    }, [
        balanceData,
        debouncedSearch,
        selectingForBox,
        currentReceiveAsset,
        currentSellAsset,
        exchangeRates,
        actionType,
        hasPairWithCurrency,
    ]);

    const keyExtractor = useCallback((item: AssetBalance) => item.id.toString(), []);

    const renderItem = useCallback(
        ({ item }: { item: AssetBalance }) => (
            <AssetItems
                item={item}
                selectingForBox={selectingForBox}
                actionType={actionType}
            />
        ),
        [selectingForBox, actionType]
    );

    const renderSkeletonItem = useCallback(({ index }: { index: number }) => (
        <AppView
            key={`skeleton-${index}`}
            flexDirection="row"
            justifyContent="space-between"
            alignItems="center"
            padding={6}
            marginVertical={2}
        >
            <AppView flexDirection="row" alignItems="center">
                <Skeleton width={32} height={32} borderRadius={16} />
                <AppView marginLeft={12}>
                    <Skeleton width={90} height={16} borderRadius={4} style={{ marginBottom: 4 }} />
                    <Skeleton width={60} height={12} borderRadius={4} />
                </AppView>
            </AppView>
            <AppView alignItems="flex-end">
                <Skeleton width={50} height={16} borderRadius={4} style={{ marginBottom: 4 }} />
                <Skeleton width={30} height={12} borderRadius={4} />
            </AppView>
        </AppView>
    ), []);

    const onRefresh = useCallback(() => refetch(), [refetch]);

    const ListEmptyComponent = useMemo(() => {
        if (allBalances.length === 0 && !isLoading) {
            return (
                <AppView alignItems="center" justifyContent="center" padding={20} marginTop={200}>
                    <AppText textStyle="regular_14_20" color="#8A8D96" fontSize={20}>
                        {search ? 'No asset found' : 'No assets available'}
                    </AppText>
                </AppView>
            );
        }
        return null;
    }, [allBalances.length, isLoading, search]);

    return (
        <AppScreen title="Select asset" noScroll={true}>
            <AppView flex={1}>
                <AppView
                    zIndex={1}
                    elevation={3}
                    shadowColor="#000"
                    shadowOffset={{ width: 0, height: 2 }}
                    shadowOpacity={0.1}
                    shadowRadius={3}
                >
                    <AppInput
                        placeholder="Search assets"
                        value={search}
                        onChangeText={handleSearchChange}
                        marginVertical={12}
                        width={'auto'}
                        height={42}
                        borderRadius={6}
                        alignItems="center"
                        rightContent={
                            <AppView marginRight={6}>
                                <AppIcon name="Search" color="#8A8D96" />
                            </AppView>
                        }
                    />

                    <AppView marginHorizontal={2} marginBottom={6}>
                        <AppText textStyle="regular_13_20" color="#8A8D96">
                            Assets list
                        </AppText>
                    </AppView>
                </AppView>

                <AppView flex={1}>
                    {isLoading && allBalances.length === 0 ? (
                        <FlatList
                            data={Array.from({ length: 20 }, (_, i) => i)}
                            keyExtractor={(item) => `skeleton-${item}`}
                            renderItem={renderSkeletonItem}
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={{ paddingHorizontal: 6 }}
                        />
                    ) : (
                        <FlatList<AssetBalance>
                            ref={flatListRef}
                            data={allBalances}
                            keyExtractor={keyExtractor}
                            renderItem={renderItem}
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                            refreshControl={
                                <RefreshControl
                                    refreshing={isFetching}
                                    onRefresh={onRefresh}
                                    colors={[colors.primary]}
                                    tintColor={colors.primary}
                                />
                            }
                            ListEmptyComponent={ListEmptyComponent}
                        />
                    )}
                </AppView>
            </AppView>
        </AppScreen>
    );
};
