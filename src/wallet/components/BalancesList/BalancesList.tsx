import {
  AppIcon,
  AppInput,
  AppText,
  AppView
} from '@app/wallet/common/components';
import { FlatList, ListRenderItem, RefreshControl, Text, View } from 'react-native';
import { FC, useCallback, useMemo, useState } from 'react';
import { useAppTheme } from '@app/wallet/common/theme';
import { WalletSettingsId } from '@app/wallet/screens/Wallet/constants';
import { EmptyListPlaceholder } from '@app/wallet/components/EmptyListPlaceholder/EmptyListPlaceholder';
import { BalanceItem } from '@app/wallet/components/BalancesList/components/BalanceItem/BalanceItem';
import { useCrossmintBalances } from '@app/wallet/useCrossmintWalletApi';

type UnifiedBalanceByNetworkDto = any;

const MOCK_WALLET_SETTINGS = [
  {
    id: WalletSettingsId.Balance,
    isChecked: false,
    title: 'Hide coins <1 USD',
    subTitle: 'All balances that are less than 1 dollar will be hidden.',
  },
  {
    id: WalletSettingsId.Assets,
    isChecked: false,
    title: 'Show asset networks',
    subTitle: 'Assets will show which networks they are divided into.',
  },
];

export const BalancesList: FC<{
  onPress?: (item: UnifiedBalanceByNetworkDto) => void;
  hideZeroBalance?: boolean;
  hasAssets?: boolean;
  onPressPlaceholderButton?: () => void;
  onPressActivateWallet?: () => void;
  hasRefreshControl?: boolean;
  withSearch?: boolean;
  inputPlaceholder?: string;
  title?: string;
}> = ({
  onPress,
  hideZeroBalance,
  hasAssets,
  onPressPlaceholderButton,
  onPressActivateWallet,
  hasRefreshControl,
  withSearch,
  inputPlaceholder,
  title
}) => {

    const { data: unifiedBalanceData, refetch } = useCrossmintBalances();
    console.log('Unified Balance Data:', unifiedBalanceData?.balances);

    const {
      colors,
      balanceList: { contentContainerStyle }
    } = useAppTheme();

    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState('');

    const walletSettings = MOCK_WALLET_SETTINGS;

    // ✅ Correct mapping based on your API response
    const unifiedBalanceByNetwork: UnifiedBalanceByNetworkDto[] = useMemo(() => {
      const balances = unifiedBalanceData?.balances;

      if (!balances || !Array.isArray(balances) || balances.length === 0) {
        return [];
      }

      return balances.map(asset => {
        const cleanName = asset?.name?.replace(/\u0000/g, '').trim() || '';
        const balance = Number(asset?.amount ?? 0);

        return {
          symbol: asset?.symbol,
          name: cleanName,
          image: undefined,
          networks: [
            {
              network: {
                id: asset?.symbol,
                createdAt: '',
                updatedAt: '',
                name: asset?.symbol,
                nativeAssetSymbol: asset?.symbol,
                isEvmCompatible: false,
                isTest: false,
                image: undefined
              },
              totalBalanceByNetwork: {
                balance,
                balanceUsd: 0 // Your API does not provide USD value
              },
              asset
            }
          ],
          totalBalanceAcrossNetworks: {
            balance,
            balanceUsd: 0
          }
        };
      });
    }, [unifiedBalanceData?.balances]);

    const hideBalance = useMemo(
      () =>
        walletSettings.find(el => el.id === WalletSettingsId.Balance)?.isChecked,
      [walletSettings]
    );

    const showAssets = useMemo(
      () =>
        walletSettings.find(el => el.id === WalletSettingsId.Assets)?.isChecked,
      [walletSettings]
    );

    const filteredWallets = useMemo(() => {
      let wallets = unifiedBalanceByNetwork;

      // ✅ Hide zero balance logic (fixed)
      if (hideZeroBalance) {
        wallets = wallets?.filter(
          el => Number(el?.totalBalanceAcrossNetworks?.balance ?? 0) > 0
        );
      }

      // ✅ Search logic
      if (search) {
        const searchLower = search.toLowerCase();
        wallets = wallets?.filter(
          el =>
            el?.name?.toLowerCase()?.includes(searchLower) ||
            el?.symbol?.toLowerCase()?.includes(searchLower)
        );
      }

      return wallets;
    }, [hideZeroBalance, unifiedBalanceByNetwork, search]);

    const renderItem = useCallback<ListRenderItem<UnifiedBalanceByNetworkDto>>(
      ({ item }) => (
        <BalanceItem
          hasAssets={hasAssets}
          showAssets={showAssets}
          onPress={onPress}
          item={item?.balances}
        />
      ),
      [hasAssets, showAssets, onPress]
    );

    const onRefresh = useCallback(() => {
      setRefreshing(true);
      void refetch().finally(() => setRefreshing(false));
    }, [refetch]);

    return (
      <AppView flex={1}>
        {withSearch && (
          <AppInput
            placeholder={inputPlaceholder}
            rightContent={
              !search && (
                <AppIcon name='Search' color={colors.inputLabelColor} />
              )
            }
            value={search}
            withClear={!!search}
            onChangeText={setSearch}
          />
        )}

        <FlatList
          data={unifiedBalanceByNetwork}
          keyExtractor={(item, index) =>
            item?.symbol
              ? `${item.symbol}-${index}`
              : `wallet-${index}`
          }
          renderItem={({ item }) => (
            <BalanceItem
              hasAssets={hasAssets}
              showAssets={showAssets}
              onPress={onPress}
              item={item}
            />
          )}
          showsVerticalScrollIndicator={false}
          windowSize={10}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          removeClippedSubviews
          ListHeaderComponent={
            title && unifiedBalanceByNetwork?.length ? (
              <AppText
                marginTop={20}
                marginBottom={10}
                color={colors.inputLabelColor}
                textStyle="regular_12_18"
              >
                {title}
              </AppText>
            ) : null
          }
          refreshControl={
            hasRefreshControl ? (
              <RefreshControl
                tintColor={colors.inputLabelColor}
                onRefresh={onRefresh}
                refreshing={refreshing}
              />
            ) : undefined
          }
          // ListEmptyComponent={
          //   <EmptyListPlaceholder
          //     onPressPlaceholderButton={onPressPlaceholderButton}
          //     onPressActivateWallet={onPressActivateWallet}
          //     title={
          //       onPressActivateWallet
          //         ? 'Your account has not been verified.\nPass the verification system to \nactivate your wallet.'
          //         : 'Your wallet is empty.\nDeposit funds to get started.'
          //     }
          //   />
          // }
          contentContainerStyle={[
            { paddingBottom: 20 },
            contentContainerStyle,
          ]}
        />
      </AppView>
    );
  };
