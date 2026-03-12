import {
  AppText,
  AppTouchable,
  AppView,
  CurrencyIcon
} from '@app/wallet/common/components';
import { EmptyListPlaceholder } from '@app/wallet/components/EmptyListPlaceholder/EmptyListPlaceholder';
import { FlatList, ListRenderItem } from 'react-native';
import { FC, useCallback, useMemo, useState, useEffect, memo } from 'react';
import SolanaIcon from 'assets/svgs/solana-icon.svg';
import { useWalletSettingsStore } from 'store/walletSettings';
import { useFocusEffect } from '@react-navigation/native';
import { useAppTheme } from '@app/wallet/common/theme';
import { formatNumber } from '@app/wallet/common/utils/number';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import { WalletRoute } from '@app/wallet/navigation/constants';
import useUser from 'store/user';
//TODO: Use unified balance if needed in future
// import { useWalletBalances } from 'services/wallet/get-wallet-balances';
import { useKycStatus } from 'services/wallet/use-kyc-status';
import { AppButton } from '@app/wallet/common/components/AppButton/AppButton';
import { SkeletonBalancesList } from '@app/wallet/components/SkeletonBalancesList';
// import { useFeatureNotifyStatus, useSubscribeFeatureNotify } from 'services/wallet/use-feature-notify';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { useCrossmintBalances } from 'wallet/useCrossmintWalletApi';

export type CryptoItem = {
  id: string;
  symbol: string;
  name: string;
  decimals: number;
  chains: Array<{
    chain: string;
    amount: string;
    rawAmount: string;
    contractAddress: string | null;
    locator: string;
    mintHash: string;
  }>; 
  balanceUsd?: number | null;
};

const CryptoListItem: FC<{
  item: CryptoItem;
  showNetworks?: boolean;
  onPress?: (item: CryptoItem) => void;
}> = ({ item, showNetworks = true, onPress }) => {
  const {
    colors,
    cryptoCurrencyList: { secondaryTextColor, itemContainer }
  } = useAppTheme();
  const totalAmount = item.chains && item.chains.length > 0
    ? item.chains.reduce((s, c) => s + Number(c.amount ?? 0), 0)
    : 0;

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
        flexDirection='row'
        alignItems='center'
        // onPress={() => onPress?.(item)}
        >
        <AppView marginRight={12}>
          <CurrencyIcon
            symbol={item.symbol}
            size={40}
          />
        </AppView>

        <AppView flex={1}>
          <AppView flexDirection='row' justifyContent='space-between' alignItems='center'>
            <AppView>
              <AppText textStyle='medium_14_20'>{item.symbol}</AppText>
              <AppText textStyle='regular_12_18' color={secondaryTextColor.color}>
                {item.name}{item.chains && item.chains.length === 1 && showNetworks ? ` (${item.chains[0].chain.toUpperCase()})` : ''}
              </AppText>
            </AppView>

            <AppView alignItems='flex-end'>
              <AppText textStyle='medium_14_20'>{formatNumber(totalAmount)}</AppText>
              {typeof item.balanceUsd === 'number' ? (
                <AppText textStyle='regular_12_18' color={secondaryTextColor.color}>${formatNumber(item.balanceUsd)}</AppText>
              ) : null}
            </AppView>
          </AppView>

          {showNetworks && item.chains && item.chains.length > 1 && (
            <AppView marginTop={8}>
              {item.chains.map((chain, idx) => (
                <AppView key={chain.chain + idx} flexDirection='row' alignItems='center' justifyContent='space-between' marginBottom={6}>
                  <AppView flexDirection='row' alignItems='center'>
                    {chain.chain === 'solana' ? (
                      <AppView width={18} height={18} borderRadius={18} overflow='hidden' marginRight={8} alignItems='center' justifyContent='center' backgroundColor={useAppTheme().colors.inputBorderColor}>
                        <SolanaIcon width={14} height={14} />
                      </AppView>
                    ) : null}
                    <AppText textStyle='regular_12_18' color={secondaryTextColor.color}>{chain.chain.toUpperCase()}</AppText>
                  </AppView>
                  <AppView alignItems='flex-end'>
                    <AppText textStyle='regular_12_18'>{formatNumber(Number(chain.amount ?? 0))}</AppText>
                  </AppView>
                </AppView>
              ))}
            </AppView>
          )}
        </AppView>
      </AppTouchable>
    </AppView>
  );
};

export type CryptocurrenciesListProps = {
  onPress?: (item: CryptoItem) => void;
};

export const CryptocurrenciesList: FC<CryptocurrenciesListProps> = memo(({
  onPress
}) => {
  const {
    balanceList: { contentContainerStyle }
  } = useAppTheme();
  const { navigate } = useNavigation<NavigationProp<WalletParamList>>();
  const { data: crossMintBalances, isLoading: isLoadingBalances, refetch: refetchCrossMintBalances } = useCrossmintBalances();



  const user = useUser(state => state.user);
  // const { showSuccess, showError } = useAppToast();

  // TODO:
  // const {
  //   data: unifiedBalanceData,
  //   isLoading: isLoadingBalances,
  // } = useWalletBalances();

  // Fetch Crossmint balances

  useEffect(() => {
    refetchCrossMintBalances();
  }, [refetchCrossMintBalances]);
  // // Total USD balance to detect "no assets" state
  // const totalBalanceUsd = Number(unifiedBalanceData?.totalBalanceUsd ?? 0);

  // // Feature notify hooks - for now using 'wallet' as feature name
  // // Later this will be linked with useUnifiedBalance error codes
  // const FEATURE_NAME = 'wallet';
  // const { data: notifyStatus } = useFeatureNotifyStatus(FEATURE_NAME);
  // const subscribeNotify = useSubscribeFeatureNotify();

  // // State to control when to show notify me placeholder
  // // TODO: Later link this with useUnifiedBalance error codes
  // // For now, this can be manually set or linked with error codes from useUnifiedBalance
  // const shouldShowNotifyPlaceholder = useMemo(() => {
  //   // TODO: Check useUnifiedBalance error codes here
  //   // For example: if (unifiedBalanceData?.errorCode === 'REGION_BLOCKED') return true;
  //   return false; // Set to true when error codes are available
  // }, []);

  // // Handle notify me button press
  // const handleNotifyMe = useCallback(async () => {
  //   try {
  //     await subscribeNotify.mutateAsync({
  //       feature: FEATURE_NAME
  //       // region is optional, backend will use profile.country if not provided
  //     });
  //     showSuccess('You will be notified when this feature becomes available in your region.');
  //   } catch (error) {
  //     console.error('Failed to subscribe to feature notify:', error);
  //     showError('Failed to subscribe. Please try again.');
  //   }
  // }, [subscribeNotify, showSuccess, showError]);

  //TODO: Previous unifiedBalanceData code for reference
  /*
  const cryptocurrencies = useMemo<CryptoItem[]>(() => {
    const balances = unifiedBalanceData?.balances;
    if (!balances || !Array.isArray(balances) || balances.length === 0) {
      return [];
    }
    // Include both CRYPTO and FIAT assets
    const allAssets = balances.filter(
      asset => asset.asset_type === 'CRYPTO' || asset.asset_type === 'FIAT'
    );
    return allAssets.map((asset, index) => {
      return {
        id: asset.id?.toString() ?? asset.asset_symbol ?? `crypto-${index}`,
        symbol: asset.asset_symbol,
        name: asset.asset_name,
        balance: Number(asset.available_balance ?? 0),
        balanceUsd: Number(asset.total_balance_usd ?? 0)
      };
    });
  }, [unifiedBalanceData]);
  */
  // Convert Crossmint API data to CryptoItem format
  const showAssetNetworks = useWalletSettingsStore(s => s.settings.find(x => x.id === 'assets')?.isChecked ?? false);

  const cryptocurrencies = useMemo<CryptoItem[]>(() => {
    const balances = crossMintBalances?.balances;
    if (!balances || !Array.isArray(balances) || balances.length === 0) {
      return [];
    }
    return balances.map((asset, index) => ({
      id: asset.symbol ?? `crypto-${index}`,
      symbol: asset.symbol?.toUpperCase() ?? '',
      name: asset.name?.replace(/\u0000+$/, '') ?? '',
      decimals: asset.decimals ?? 0,
      chains: asset.chains ?? [],
      balanceUsd: asset.total_balance_usd != null ? Number(asset.total_balance_usd) : null,
    }));
  }, [crossMintBalances]);
 
  const tetherItem = useMemo(() => {
    return cryptocurrencies.find(item => item.symbol === 'USDT');
  }, [cryptocurrencies]);

  const hideSmallBalances = useWalletSettingsStore(s => s.settings.find(x => x.id === 'balance')?.isChecked ?? false);

  const hasZeroBalance = useMemo(() => {
    if (!cryptocurrencies || cryptocurrencies.length === 0) {
      return true;
    }
    return cryptocurrencies.every(item => {
      if (typeof item.balanceUsd !== 'number') return false;
      return Number(item.balanceUsd) === 0;
    });
  }, [cryptocurrencies]);

  useEffect(() => {
    console.log('[WalletSettings] CryptocurrenciesList settings', { showAssetNetworks, hideSmallBalances });
  }, [showAssetNetworks, hideSmallBalances]);


  const handleActivateWallet = useCallback(() => {
    navigate(WalletRoute.EnterDetails);
  }, [navigate]);

  const renderItem = useCallback<ListRenderItem<CryptoItem>>( 
    ({ item }) => <CryptoListItem item={item} showNetworks={showAssetNetworks} onPress={onPress} />,
    [onPress, showAssetNetworks]
  );

  const keyExtractor = useCallback(
    (item: CryptoItem) => item.id,
    []
  );

  const filteredData = useMemo(() => {
    // Exclude the top asset shown in the header (USDT if present or first asset)
    const topSymbol = tetherItem?.symbol ?? cryptocurrencies[0]?.symbol;
    const withoutTop = cryptocurrencies.filter(item => item.symbol !== topSymbol);
    if (!hideSmallBalances) return withoutTop;
    return withoutTop.filter(item => {
      const b = item.balanceUsd;
      if (typeof b === 'number') {
        return b >= 1;
      }

      const totalTokenAmount = item.chains && item.chains.length > 0
        ? item.chains.reduce((s, c) => s + Number(c.amount ?? 0), 0)
        : 0;
      return totalTokenAmount >= 1;
    });
  }, [cryptocurrencies, hideSmallBalances, tetherItem]);

  useEffect(() => {
    console.log('[CryptocurrenciesList] balances (symbol -> usd):', cryptocurrencies.map(c => ({ s: c.symbol, usd: c.balanceUsd })));
  }, [cryptocurrencies]);

  //TODO: Previous totalBalanceUsd code for reference
  // const totalBalanceUsd = Number(unifiedBalanceData?.total_portfolio_usd ?? 0);
  // Total balance to detect "no assets" state (sum all chains' amounts)
  const totalBalance = useMemo(() => {
    if (!cryptocurrencies.length) return 0;
    return cryptocurrencies.reduce((sum, item) => {
      return sum + item.chains.reduce((cSum, c) => cSum + Number(c.amount ?? 0), 0);
    }, 0);
  }, [cryptocurrencies]);

  if (isLoadingBalances && !crossMintBalances) {
    return <SkeletonBalancesList />;
  }
  const renderHeader = () => {
    const top = tetherItem ?? cryptocurrencies[0] ?? null;
    if (!top) return null;

    if (hideSmallBalances) {
      const usd = top.balanceUsd;
      if (typeof usd === 'number') {
        if (usd < 1) return null;
      } else {
        const totalTokenAmount = top.chains && top.chains.length > 0
          ? top.chains.reduce((s, c) => s + Number(c.amount ?? 0), 0)
          : 0;
        if (totalTokenAmount < 1) return null;
      }
    }

    const topTotal = top.chains && top.chains.length > 0
      ? top.chains.reduce((s, c) => s + Number(c.amount ?? 0), 0)
      : 0;

    return (
      <AppView
        borderRadius={12}
        paddingVertical={14}
        paddingHorizontal={14}
        marginBottom={12}
        backgroundColor={useAppTheme().colors.primaryLightColor}
        borderWidth={1}
        borderColor={useAppTheme().colors.inputBorderColor}
      >
        <AppView flexDirection='row' alignItems='center' justifyContent='space-between' marginBottom={12}>
          <AppView flexDirection='row' alignItems='center'>
            <AppView marginRight={12}>
              <CurrencyIcon symbol={top.symbol} size={44} />
            </AppView>
            <AppView>
              <AppText textStyle='medium_14_20'>{top.symbol}</AppText>
              <AppText textStyle='regular_12_18' color={useAppTheme().colors.inputLabelColor}>{top.name}</AppText>
            </AppView>
          </AppView>

          <AppView alignItems='flex-end'>
            <AppText textStyle='medium_14_20'>${formatNumber(topTotal)}</AppText>
            {typeof top.balanceUsd === 'number' ? (
              <AppText textStyle='regular_12_18' color={useAppTheme().colors.inputLabelColor}>${formatNumber(top.balanceUsd)}</AppText>
            ) : null}
            <AppText textStyle='medium_14_20'color={useAppTheme().colors.inputLabelColor}>${formatNumber(topTotal)}</AppText>
          </AppView>
        </AppView>

        {(() => {
          const chains = top.chains ?? [];
          const chainsToShow = hideSmallBalances ? chains.filter(c => Number(c.amount ?? 0) >= 1) : chains;
          if (!showAssetNetworks || chainsToShow.length === 0) return null;
          const amounts = chainsToShow.map(c => Number(c.amount ?? 0));
          const sum = amounts.reduce((s, v) => s + v, 0) || 0;
          return (
            <>
              <AppView height={1} backgroundColor={useAppTheme().colors.inputBorderColor} marginBottom={12} />
              <AppView>
                {chainsToShow.map((chain, idx) => {
                  const amount = Number(chain.amount ?? 0);
                  const usd = (typeof top.balanceUsd === 'number' && sum > 0) ? (top.balanceUsd * (amount / sum)) : undefined;
                  const chainLabel = (chain.chain || '').toLowerCase();
                  return (
                    <AppView key={chain.chain + idx} flexDirection='row' alignItems='center' justifyContent='space-between' paddingVertical={8}>
                      <AppView flexDirection='row' alignItems='center'>
                        <AppView marginRight={10}>
                          {chainLabel === 'solana' ? (
                            <AppView width={36} height={36} borderRadius={36} marginLeft={16} overflow='hidden' alignItems='center' justifyContent='center' backgroundColor={useAppTheme().colors.inputBorderColor}>
                              <SolanaIcon width={22} height={22} />
                            </AppView>
                          ) : (
                            <CurrencyIcon symbol={top.symbol} size={28} />
                          )}
                        </AppView>
                        <AppView>
                          <AppText textStyle='medium_14_20'>{
                            chainLabel === 'tron' ? 'TRON' : chainLabel === 'bep20' || chainLabel === 'bsc' ? 'BNB Smart Chain' : chainLabel === 'avax' || chainLabel === 'avalanche' ? 'Avalanche' : chainLabel.toUpperCase()
                          }</AppText>
                          <AppText textStyle='regular_12_18' color={useAppTheme().colors.inputLabelColor}>({chainLabel.toUpperCase()})</AppText>
                        </AppView>
                      </AppView>

                      <AppView alignItems='flex-end'>
                        <AppText textStyle='medium_14_20'>{formatNumber(amount)}</AppText>
                        {typeof usd === 'number' ? (
                          <AppText textStyle='regular_12_18' color={useAppTheme().colors.inputLabelColor}>${formatNumber(usd)}</AppText>
                        ) : amount > 0 ? (
                          <AppText textStyle='regular_12_18' color={useAppTheme().colors.inputLabelColor}>${formatNumber(amount)}</AppText>
                        ) : null}
                      </AppView>
                    </AppView>
                  );
                })}
              </AppView>
            </>
          );
        })()}
      </AppView>
    );
  };

  return (
    <AppView flex={1}>
      <FlatList
        ListHeaderComponent={renderHeader}
        data={filteredData}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        windowSize={10}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        removeClippedSubviews
        contentContainerStyle={[{ paddingBottom: 20 }, contentContainerStyle]}
      // ListEmptyComponent={
      //   // // 1) Region blocked -> notify me placeholder (highest priority)
      //   // shouldShowNotifyPlaceholder ? (
      //   //   <AppView
      //   //     flexGrow={1}
      //   //     alignItems="center"
      //   //     justifyContent="center"
      //   //     paddingHorizontal={20}
      //   //   >
      //   //     <AppText
      //   //       marginVertical={20}
      //   //       color={useAppTheme().colors.inputLabelColor}
      //   //       textStyle="regular_16_20"
      //   //       textAlign="center"
      //   //     >
      //   //       Oops! It looks like this function isn't available in your
      //   //       region yet. We'll notify you as soon as that changes.
      //   //     </AppText>
      //   //     <AppButton
      //   //       title="NOTIFY ME"
      //   //       width={183}
      //   //       onPress={handleNotifyMe}
      //   //       isLoading={subscribeNotify.isPending}
      //   //     />
      //   //   </AppView>
      //   // ) : // 2) No assets at all -> Deposit funds placeholder
      //   shouldShowEmptyState === 'kyc' ? (
      //     <EmptyListPlaceholder
      //       onPressActivateWallet={handleActivateWallet}
      //       title="Your account has not been verified. Pass the verification system to activate your wallet."
      //     />
      //   ) : totalBalance === 0 ? (
      //     <AppView
      //       flexGrow={1}
      //       alignItems="center"
      //       justifyContent="center"
      //       paddingHorizontal={20}>
      //       <EmptyListPlaceholder
      //         title={
      //           'You have no assets in your wallet.\nMake your first deposit to receive funds.'
      //         }
      //       />
      //       <AppButton
      //         title={'DEPOSIT FUNDS'}
      //         width={183}
      //         onPress={() => { }}
      //       />
      //     </AppView>
      //   ) : shouldShowEmptyState === 'balance' ? (
      //     <EmptyListPlaceholder title="No Currency Yet" />
      //   ) : null
      // }
      />
    </AppView>
  );
});
