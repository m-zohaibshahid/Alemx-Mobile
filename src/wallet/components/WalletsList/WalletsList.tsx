import {
  AppIcon,
  AppInput,
  AppText,
  AppView
} from '@app/wallet/common/components';
import { FlatList, ListRenderItem, RefreshControl } from 'react-native';
import { FC, useCallback, useMemo, useState } from 'react';
// Wallet Redux types removed
type AppUserWalletsDto = any;
type AssetBalance = any;
import { useAppTheme } from '@app/wallet/common/theme';
import { WalletSettingsId } from '@app/wallet/screens/Wallet/constants';
import { WalletItem } from '@app/wallet/components/WalletsList/components/WalletItem/WalletItem';
import { EmptyListPlaceholder } from '@app/wallet/components/EmptyListPlaceholder/EmptyListPlaceholder';
import { useCrossmintBalances } from 'wallet/useCrossmintWalletApi';

export type ModifiedWallet = AppUserWalletsDto & {
  balancesByAsset?: AssetBalance;
};

// Mock wallet data
// const MOCK_WALLETS: ModifiedWallet[] = [
// {
//   id: 1,
//   address: '0x742d35Cc6634C0532925a3b844Bc9e7595f3b7d2',
//   cryptoAsset: {
//     id: 1,
//     name: 'Tether',
//     symbol: 'USDT',
//     networkId: 1,
//     externalId: 'usdt-trc20',
//     decimals: null,
//     isEssential: true,
//     contractAddress: '0xdac17f958d2ee523a2206206994597c13d831ec7',
//     image: 'https://cryptologos.cc/logos/tether-usdt-logo.png',
//     network: {
//       id: 1,
//       name: 'TRON',
//       nativeAssetSymbol: 'TRX',
//       isEvmCompatible: false,
//       isTest: false,
//       image: 'https://cryptologos.cc/logos/tron-trx-logo.png'
//     }
//   },
//   network: {
//     id: 1,
//     name: 'TRON',
//     nativeAssetSymbol: 'TRX',
//     isEvmCompatible: false,
//     isTest: false,
//     image: 'https://cryptologos.cc/logos/tron-trx-logo.png'
//   },
//   balancesByAsset: {
//     assetExternalId: 'usdt-trc20',
//     assetId: 1,
//     balance: '33020.32',
//     assetName: 'Tether',
//     assetSymbol: 'USDT',
//     balanceUsd: '32999.00'
//   }
// },
// {
//   id: 2,
//   address: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063',
//   cryptoAsset: {
//     id: 2,
//     name: 'Ethereum',
//     symbol: 'ETH',
//     networkId: 2,
//     externalId: 'eth',
//     decimals: null,
//     isEssential: true,
//     contractAddress: '',
//     image: 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
//     network: {
//       id: 2,
//       name: 'Ethereum',
//       nativeAssetSymbol: 'ETH',
//       isEvmCompatible: true,
//       isTest: false,
//       image: 'https://cryptologos.cc/logos/ethereum-eth-logo.png'
//     }
//   },
//   network: {
//     id: 2,
//     name: 'Ethereum',
//     nativeAssetSymbol: 'ETH',
//     isEvmCompatible: true,
//     isTest: false,
//     image: 'https://cryptologos.cc/logos/ethereum-eth-logo.png'
//   },
//   balancesByAsset: {
//     assetExternalId: 'eth',
//     assetId: 2,
//     balance: '2.5',
//     assetName: 'Ethereum',
//     assetSymbol: 'ETH',
//     balanceUsd: '4500.00'
//   }
// },
// {
//   id: 3,
//   address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
//   cryptoAsset: {
//     id: 3,
//     name: 'Bitcoin',
//     symbol: 'BTC',
//     networkId: 3,
//     externalId: 'btc',
//     decimals: null,
//     isEssential: true,
//     contractAddress: '',
//     image: 'https://cryptologos.cc/logos/bitcoin-btc-logo.png',
//     network: {
//       id: 3,
//       name: 'Bitcoin',
//       nativeAssetSymbol: 'BTC',
//       isEvmCompatible: false,
//       isTest: false,
//       image: 'https://cryptologos.cc/logos/bitcoin-btc-logo.png'
//     }
//   },
//   network: {
//     id: 3,
//     name: 'Bitcoin',
//     nativeAssetSymbol: 'BTC',
//     isEvmCompatible: false,
//     isTest: false,
//     image: 'https://cryptologos.cc/logos/bitcoin-btc-logo.png'
//   },
//   balancesByAsset: {
//     assetExternalId: 'btc',
//     assetId: 3,
//     balance: '0.45',
//     assetName: 'Bitcoin',
//     assetSymbol: 'BTC',
//     balanceUsd: '19350.00'
//   }
// },
// {
//   id: 4,
//   address: '0x1234567890abcdef1234567890abcdef12345678',
//   cryptoAsset: {
//     id: 4,
//     name: 'Avalanche',
//     symbol: 'AVAX',
//     networkId: 4,
//     externalId: 'avax',
//     decimals: null,
//     isEssential: true,
//     contractAddress: '',
//     image: 'https://cryptologos.cc/logos/avalanche-avax-logo.png',
//     network: {
//       id: 4,
//       name: 'Avalanche',
//       nativeAssetSymbol: 'AVAX',
//       isEvmCompatible: true,
//       isTest: false,
//       image: 'https://cryptologos.cc/logos/avalanche-avax-logo.png'
//     }
//   },
//   network: {
//     id: 4,
//     name: 'Avalanche',
//     nativeAssetSymbol: 'AVAX',
//     isEvmCompatible: true,
//     isTest: false,
//     image: 'https://cryptologos.cc/logos/avalanche-avax-logo.png'
//   },
//   balancesByAsset: {
//     assetExternalId: 'avax',
//     assetId: 4,
//     balance: '150.75',
//     assetName: 'Avalanche',
//     assetSymbol: 'AVAX',
//     balanceUsd: '2261.25'
//   }
// }
// ]; 
// MOCK_WALLETS removed. Only API data is used.

// Mock wallet settings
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

export const WalletsList: FC<{
  onPress?: (item: ModifiedWallet) => void;
  hideZeroBalance?: boolean;
  isDeposit?: boolean;
  withBalance?: boolean;
  onPressPlaceholderButton?: () => void;
  showNetwork?: boolean;
  hasRefreshControl?: boolean;
  withSearch?: boolean;
  inputPlaceholder?: string;
  title?: string;
}> = ({
  onPress,
  hideZeroBalance,
  onPressPlaceholderButton,
  showNetwork,
  hasRefreshControl,
  withSearch,
  inputPlaceholder,
  title
}) => {
    const {
      colors,
      walletList: { contentContainerStyle }
    } = useAppTheme();
    const ICONS_LIST: Record<string, any> = {
      USDC: require('assets/images/Usdc.png'),
      BTC: require('assets/images/btc.png'),
      ETH: require('assets/images/Etherium.png'),
      SOL: require('assets/images/Solana.png'),
      POL: require('assets/images/Polygon.png'),
      BNB: require('assets/images/bnb.png'),
    };
    const { data } = useCrossmintBalances();
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState('');

    console.log('data______________', data);
    // Map Crossmint balances to ModifiedWallet structure
    const mappedWallets = useMemo(() => {
      if (!data?.success || !data?.balances) return [];
      return data.balances.map((balance, idx) => ({
        id: idx + 1,
        address: data.walletAddress,
        cryptoAsset: {
          id: idx + 1,
          name: balance.name.replace(/\u0000/g, '').trim(),
          symbol: balance.symbol.toUpperCase(),
          networkId: balance.chains?.[0]?.chain === 'solana' ? 1 : 0,
          externalId: balance.symbol,
          decimals: balance.decimals,
          isEssential: true,
          contractAddress: balance.chains?.[0]?.contractAddress || '',
          image: ICONS_LIST[balance.symbol?.toUpperCase()] || '',
          network: {
            id: balance.chains?.[0]?.chain === 'solana' ? 1 : 0,
            name: balance.chains?.[0]?.chain || '',
            nativeAssetSymbol: balance.chains?.[0]?.chain === 'solana' ? 'SOL' : '',
            isEvmCompatible: false,
            isTest: false,
            image: '' // Add network image if available
          }
        },
        network: {
          id: balance.chains?.[0]?.chain === 'solana' ? 1 : 0,
          name: balance.chains?.[0]?.chain || '',
          nativeAssetSymbol: balance.chains?.[0]?.chain === 'solana' ? 'SOL' : '',
          isEvmCompatible: false,
          isTest: false,
          image: '' // Add network image if available
        },
        balancesByAsset: {
          assetExternalId: balance.symbol,
          assetId: idx + 1,
          balance: balance.amount,
          assetName: balance.name.replace(/\u0000/g, '').trim(),
          assetSymbol: balance.symbol.toUpperCase(),
          balanceUsd: '', // Add USD value if available
        }
      }));
    }, [data]);
    const walletSettings = MOCK_WALLET_SETTINGS;

    const hideBalance = useMemo(
      () =>
        walletSettings.find(el => el.id === WalletSettingsId.Balance)?.isChecked,
      [walletSettings]
    );

    const filteredWallets = useMemo(() => {
      if (hideZeroBalance) {
        if (hideBalance) {
          return mappedWallets.filter(
            el => Number(el.balancesByAsset?.balanceUsd ?? 0) > 1
          );
        }
        return mappedWallets.filter(
          el => Number(el.balancesByAsset?.balanceUsd ?? 0) > 0
        );
      }
      return mappedWallets;
    }, [hideBalance, hideZeroBalance, mappedWallets]);

    const coins = useMemo(() => {
      if (search) {
        return filteredWallets.filter(
          el =>
            el.cryptoAsset.name.toLowerCase().includes(search.toLowerCase()) ||
            el.cryptoAsset.symbol.toLowerCase().includes(search.toLowerCase())
        );
      }
      return filteredWallets;
    }, [filteredWallets, search]);

    const renderItem = useCallback<ListRenderItem<ModifiedWallet>>(
      ({ item }) => (
        <WalletItem showNetwork={showNetwork} onPress={onPress} item={item} />
      ),
      [showNetwork, onPress]
    );

    const onRefresh = useCallback(() => {
      setRefreshing(true);
      // Simulate refresh delay with mock data
      setTimeout(() => {
        setRefreshing(false);
      }, 1000);
    }, []);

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
          data={coins || []}
          keyExtractor={(item, index) =>
            item?.id
              ? `${item.id}/${item?.cryptoAsset?.name || 'unknown'}/${item?.cryptoAsset?.symbol || 'SYM'}/${item?.cryptoAsset?.networkId || 'NET'}`
              : `coin-${index}`
          }
          renderItem={renderItem}
          ListHeaderComponent={
            title && coins?.length ? (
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
          ListEmptyComponent={
            <EmptyListPlaceholder
              onPressPlaceholderButton={onPressPlaceholderButton}
              title={
                'Your account has not been verified\n. Pass the verification system to activate your wallet.'
              }
            />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            { paddingBottom: 20 },
            contentContainerStyle,
          ]}
          windowSize={10}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          removeClippedSubviews
        />
      </AppView>
    );
  };
