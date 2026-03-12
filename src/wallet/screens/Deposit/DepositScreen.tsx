import { FC, useCallback, useMemo, useState, useEffect } from 'react';
import {
  AppIcon,
  AppInput,
  AppScreen,
  AppText,
  AppTouchable,
  AppView,
  useAppBottomDrawer
} from '@app/wallet/common/components';
import { AppImage } from 'wallet/common/components/AppImage/AppImage';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import { WalletRoute } from '@app/wallet/navigation/constants';
import { useAppTheme } from '@app/wallet/common/theme';
import { SectionList, View, ScrollView, Dimensions } from 'react-native';
import { ModifiedWallet } from '@app/wallet/components/WalletsList/WalletsList';
import { useQuery } from '@tanstack/react-query';
import { getUnifiedBalanceApi, depositWalletAddressApi } from '@app/wallet/WalletApi';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import Skeleton from 'components/skeleton';
import { useCrossmintBalances } from 'wallet/useCrossmintWalletApi';

type DepositCoin = {
  id: number;
  symbol: string;
  name: string;
  iconColor: string;
  iconBgColor: string;
};

type UnifiedBalanceApiResponse = {
  success: boolean;
  balances: Array<{
    id: number;
    asset_id: number;
    asset_symbol: string;
    asset_name: string;
    asset_type: string;
    balance_type: string;
    available_balance: string;
    locked_balance: string;
    status: string;
    provider: string | null;
    price_usd: string;
    available_balance_usd: string;
    locked_balance_usd: string;
    total_balance_usd: string;
  }>;
  count: number;
  total_portfolio_usd: string;
  pricing_timestamp: string;
  message: string;
};

const getCoinIconColors = (symbol: string): { iconColor: string; iconBgColor: string } => {
  const coinColors: Record<string, { iconColor: string; iconBgColor: string }> = {
    'BTC': { iconColor: '#FFFFFF', iconBgColor: '#F7931A' },
    'ETH': { iconColor: '#FFFFFF', iconBgColor: '#627EEA' },
    'USDC': { iconColor: '#FFFFFF', iconBgColor: '#2775CA' },
    'USDT': { iconColor: '#FFFFFF', iconBgColor: '#26A17B' },
    'SOL': { iconColor: '#FFFFFF', iconBgColor: '#9945FF' },
    'BNB': { iconColor: '#F3BA2F', iconBgColor: '#1E2026' },
    'POL': { iconColor: '#FFFFFF', iconBgColor: '#8247E5' },
    'AVAX': { iconColor: '#FFFFFF', iconBgColor: '#E84142' },
    'ADA': { iconColor: '#FFFFFF', iconBgColor: '#0033AD' },
    'DOGE': { iconColor: '#FFFFFF', iconBgColor: '#C2A633' },
    'DOT': { iconColor: '#FFFFFF', iconBgColor: '#E6007A' },
    'LINK': { iconColor: '#FFFFFF', iconBgColor: '#2A5ADA' },
    'LTC': { iconColor: '#FFFFFF', iconBgColor: '#345D9D' },
    'MATIC': { iconColor: '#FFFFFF', iconBgColor: '#8247E5' },
    'TRX': { iconColor: '#FFFFFF', iconBgColor: '#FF0013' },
    'UNI': { iconColor: '#FFFFFF', iconBgColor: '#FF007A' },
    'XLM': { iconColor: '#FFFFFF', iconBgColor: '#000000' },
    'XRP': { iconColor: '#FFFFFF', iconBgColor: '#23292F' },
    'ALEM': { iconColor: '#FFFFFF', iconBgColor: '#E94057' },
  };

  return coinColors[symbol] || { iconColor: '#FFFFFF', iconBgColor: '#627EEA' };
};

const ICONS_LIST: Record<string, any> = {
  USDC: require('assets/images/Usdc.png'),
  BTC: require('assets/images/btc.png'),
  ETH: require('assets/images/Etherium.png'),
  SOL: require('assets/images/Solana.png'),
  POL: require('assets/images/Polygon.png'),
  BNB: require('assets/images/bnb.png'),
};

type NetworkOption = {
  id: number;
  name: string;
  protocol: string;
  minDeposit: string;
  iconBgColor: string;
  blockchainDepositAddress?: string;
  contractAddress?: string;
  status?: string | null;
};

const ALL_NETWORKS: NetworkOption[] = [
  { id: 1, name: 'Tron', protocol: 'TRC20', minDeposit: '0.01', iconBgColor: '#FF0013' },
  { id: 2, name: 'BNB Smart Chain', protocol: 'BEP20', minDeposit: '0.01', iconBgColor: '#F3BA2F' },
  { id: 3, name: 'Ethereum', protocol: 'ERC20', minDeposit: '0.01', iconBgColor: '#627EEA' },
  { id: 4, name: 'Avalanche', protocol: 'AVAX', minDeposit: '0.01', iconBgColor: '#E84142' },
  { id: 5, name: 'Solana', protocol: 'SOL', minDeposit: '0.01', iconBgColor: '#9945FF' }
];

const getNetworksForCoin = (coinSymbol: string): NetworkOption[] => {
  return ALL_NETWORKS.map(network => ({
    ...network,
    minDeposit: `0.01 ${coinSymbol}`
  }));
};

const getNetworkIconColor = (networkName: string, networkType: string): string => {
  const networkLower = networkName.toLowerCase();
  const typeLower = networkType.toLowerCase();

  if (networkLower.includes('ethereum') || networkLower.includes('sepolia') || typeLower.includes('erc20')) {
    return '#627EEA';
  }
  if (networkLower.includes('tron') || typeLower.includes('trc20')) {
    return '#FF0013';
  }
  if (networkLower.includes('bsc') || networkLower.includes('binance') || networkLower.includes('bep20')) {
    return '#F3BA2F';
  }
  if (networkLower.includes('avalanche') || networkLower.includes('avax')) {
    return '#E84142';
  }
  if (networkLower.includes('solana') || networkLower.includes('sol') || typeLower.includes('spl')) {
    return '#9945FF';
  }
  if (networkLower.includes('polygon') || networkLower.includes('pol')) {
    return '#8247E5';
  }

  return '#627EEA';
};

const convertApiNetworksToOptions = (
  apiNetworks: DepositAddressApiResponse['blockchainNetworks'],
  coinSymbol: string
): NetworkOption[] => {
  if (!apiNetworks || apiNetworks.length === 0) {
    return [];
  }

  if (typeof apiNetworks[0] === 'string') {
    return [];
  }

  const networks = apiNetworks as BlockchainNetwork[];

  return networks.map((apiNetwork, index) => {
    const networkName = apiNetwork.network || apiNetwork.name || 'Unknown Network';
    const protocolType = apiNetwork.type || 'Unknown';
    const iconBgColor = getNetworkIconColor(networkName, protocolType);

    return {
      id: index + 1,
      name: networkName,
      protocol: protocolType,
      minDeposit: `0.01 ${coinSymbol}`,
      iconBgColor,
      blockchainDepositAddress: apiNetwork.blockchainDepositAddress,
      contractAddress: apiNetwork.contractAddress,
      status: apiNetwork.status
    };
  });
};

type BlockchainNetwork = {
  name: string;
  type: string;
  contractAddress: string;
  network: string;
  status: string | null;
  blockchainDepositAddress: string;
};

type DepositAddressApiResponse = {
  success: boolean;
  currency: string;
  accountId: string;
  iban: string | null;
  bic: string | null;
  bankName: string | null;
  bankAccountHolderName: string | null;
  blockchainDepositAddress: string;
  blockchainNetwork: string;
  blockchainNetworks: BlockchainNetwork[] | string[];
  multiChainSupport: boolean;
  message: string;
};

const findMatchingNetwork = (
  apiNetworks: DepositAddressApiResponse['blockchainNetworks'],
  selectedNetwork: NetworkOption
): BlockchainNetwork | null => {
  if (!apiNetworks || apiNetworks.length === 0) {
    return null;
  }

  if (typeof apiNetworks[0] === 'string') {
    return null;
  }

  const networks = apiNetworks as BlockchainNetwork[];

  const networkProtocolMap: Record<string, { names: string[]; types: string[] }> = {
    'Ethereum': {
      names: ['Ethereum', 'Sepolia'],
      types: ['ERC20']
    },
    'Tron': {
      names: ['Tron', 'TRON'],
      types: ['TRC20']
    },
    'BNB Smart Chain': {
      names: ['BNB Smart Chain', 'BSC', 'Binance'],
      types: ['BEP20']
    },
    'Avalanche': {
      names: ['Avalanche', 'AVAX'],
      types: ['AVAX', 'ERC20']
    },
    'Solana': {
      names: ['Solana', 'SOL'],
      types: ['SOL', 'SPL token', 'SPL']
    }
  };

  const networkConfig = networkProtocolMap[selectedNetwork.name];
  const possibleNames = networkConfig?.names || [selectedNetwork.name];
  const possibleTypes = networkConfig?.types || [selectedNetwork.protocol];

  for (const apiNetwork of networks) {
    if (!apiNetwork || typeof apiNetwork !== 'object') continue;

    const networkNameMatch = possibleNames.some(name =>
      (apiNetwork.network?.toLowerCase() || '').includes(name.toLowerCase()) ||
      (apiNetwork.name?.toLowerCase() || '').includes(name.toLowerCase())
    );

    const protocolMatch = possibleTypes.some(type =>
      (apiNetwork.type?.toLowerCase() || '') === type.toLowerCase() ||
      (apiNetwork.type?.toLowerCase() || '').includes(type.toLowerCase()) ||
      (apiNetwork.name?.toLowerCase() || '').includes(type.toLowerCase())
    );

    if (networkNameMatch && protocolMatch) {
      return apiNetwork;
    }
  }

  for (const apiNetwork of networks) {
    if (!apiNetwork || typeof apiNetwork !== 'object') continue;

    const networkNameMatch = possibleNames.some(name =>
      (apiNetwork.network?.toLowerCase() || '').includes(name.toLowerCase()) ||
      (apiNetwork.name?.toLowerCase() || '').includes(name.toLowerCase())
    );

    if (networkNameMatch) {
      return apiNetwork;
    }
  }

  for (const apiNetwork of networks) {
    if (!apiNetwork || typeof apiNetwork !== 'object') continue;

    const protocolMatch = possibleTypes.some(type =>
      (apiNetwork.type?.toLowerCase() || '') === type.toLowerCase() ||
      (apiNetwork.type?.toLowerCase() || '').includes(type.toLowerCase())
    );

    if (protocolMatch) {
      return apiNetwork;
    }
  }

  return networks[0] || null;
};

const POPULAR_COINS: DepositCoin[] = [];
const ALL_COINS: DepositCoin[] = [];

const DepositScreenSkeleton: FC = () => {
  const { colors } = useAppTheme();
  const { width } = Dimensions.get('window');
  const inputWidth = width - 32; // Account for padding

  return (
    <AppScreen title='Deposit' noScroll>
      <AppView marginBottom={16}>
        <Skeleton
          width={inputWidth}
          height={48}
          borderRadius={8}
          outputRange={[colors.inputBorderColor, colors.inputItemColor]}
        />
      </AppView>

      <AppView marginTop={16} marginBottom={8}>
        <Skeleton
          width={60}
          height={14}
          borderRadius={4}
          outputRange={[colors.inputBorderColor, colors.inputItemColor]}
          style={{ marginBottom: 8 }}
        />
      </AppView>

      {Array.from({ length: 4 }, (_, index) => (
        <AppView
          key={index}
          backgroundColor={colors.primaryLightColor}
          borderRadius={8}
          borderWidth={1}
          borderColor={colors.inputBorderColor}
          paddingVertical={12}
          paddingHorizontal={16}
          marginBottom={8}
          flexDirection="row"
          alignItems="center">
          <Skeleton
            width={40}
            height={40}
            borderRadius={20}
            outputRange={[colors.inputBorderColor, colors.inputItemColor]}
            style={{ marginRight: 12 }}
          />
          <AppView flex={1}>
            <Skeleton
              width={60}
              height={14}
              borderRadius={4}
              outputRange={[colors.inputBorderColor, colors.inputItemColor]}
              style={{ marginBottom: 4 }}
            />
            <Skeleton
              width={100}
              height={12}
              borderRadius={4}
              outputRange={[colors.inputBorderColor, colors.inputItemColor]}
            />
          </AppView>
        </AppView>
      ))}

      {Array.from({ length: 3 }, (_, sectionIndex) => (
        <AppView key={`section-${sectionIndex}`} marginTop={16}>
          <Skeleton
            width={20}
            height={14}
            borderRadius={4}
            outputRange={[colors.inputBorderColor, colors.inputItemColor]}
            style={{ marginBottom: 8 }}
          />
          {Array.from({ length: 3 }, (_, itemIndex) => (
            <AppView
              key={`item-${sectionIndex}-${itemIndex}`}
              backgroundColor={colors.primaryLightColor}
              borderRadius={8}
              borderWidth={1}
              borderColor={colors.inputBorderColor}
              paddingVertical={12}
              paddingHorizontal={16}
              marginBottom={8}
              flexDirection="row"
              alignItems="center">
              <Skeleton
                width={40}
                height={40}
                borderRadius={20}
                outputRange={[colors.inputBorderColor, colors.inputItemColor]}
                style={{ marginRight: 12 }}
              />
              <AppView flex={1}>
                <Skeleton
                  width={60}
                  height={14}
                  borderRadius={4}
                  outputRange={[colors.inputBorderColor, colors.inputItemColor]}
                  style={{ marginBottom: 4 }}
                />
                <Skeleton
                  width={100}
                  height={12}
                  borderRadius={4}
                  outputRange={[colors.inputBorderColor, colors.inputItemColor]}
                />
              </AppView>
            </AppView>
          ))}
        </AppView>
      ))}
    </AppScreen>
  );
};

const CoinIcon: FC<{ symbol: string; bgColor: string; size?: number }> = ({
  symbol,
  bgColor,
  size = 40
}) => {
  const assetImage = ICONS_LIST[symbol?.toUpperCase()];

  if (assetImage) {
    return (
      <AppImage
        source={assetImage}
        height={size}
        width={size}
        borderRadius={size / 2}
        style={{ marginRight: 12 }}
      />
    );
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bgColor,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12
      }}>
      <AppText
        textStyle={size > 30 ? 'semi_bold_12_18' : 'regular_10_16'}
        color='#FFFFFF'>
        {symbol.slice(0, 2)}
      </AppText>
    </View>
  );
};

const NetworkIcon: FC<{ name: string; bgColor: string }> = ({ name, bgColor }) => {
  const iconText = name.slice(0, 1).toUpperCase();

  return (
    <View
      style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: bgColor,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12
      }}>
      <AppText textStyle='semi_bold_14_20' color='#FFFFFF'>
        {iconText}
      </AppText>
    </View>
  );
};

const NetworkListItem: FC<{
  network: NetworkOption;
  coinSymbol: string;
  onPress: () => void;
}> = ({ network, coinSymbol, onPress }) => {
  const { colors } = useAppTheme();

  return (
    <AppTouchable
      onPress={onPress}
      flexDirection='row'
      alignItems='center'
      paddingVertical={12}
      paddingHorizontal={16}
      backgroundColor={colors.primaryLightColor}
      borderRadius={8}
      marginBottom={8}
      borderWidth={1}
      borderColor={colors.inputBorderColor}>
      <NetworkIcon name={network.name} bgColor={network.iconBgColor} />
      <AppView flex={1}>
        <AppView flexDirection='row' alignItems='center'>
          <AppText textStyle='medium_14_20'>{network.name}</AppText>
          <AppText textStyle='regular_12_18' color={colors.inputLabelColor}>
            {` (${network.protocol})`}
          </AppText>
        </AppView>
        <AppText textStyle='regular_12_18' color={colors.inputLabelColor}>
          Min. deposit {'>'}{network.minDeposit}
        </AppText>
      </AppView>
    </AppTouchable>
  );
};

const ChooseNetworkContent: FC<{
  coin: DepositCoin;
  onSelectNetwork: (network: NetworkOption) => void;
}> = ({ coin, onSelectNetwork }) => {
  const { colors } = useAppTheme();
  const [networks, setNetworks] = useState<NetworkOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchNetworks = async () => {
      setIsLoading(true);
      try {
        const response = await depositWalletAddressApi({
          currency: coin.symbol
        }) as DepositAddressApiResponse;

        const fetchedNetworks = convertApiNetworksToOptions(
          response?.blockchainNetworks || [],
          coin.symbol
        );
        setNetworks(fetchedNetworks);
      } catch (error) {
        console.error('Failed to fetch networks:', error);
        setNetworks([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNetworks();
  }, [coin.symbol]);

  if (isLoading) {
    return (
      <AppView paddingVertical={20}>
        {Array.from({ length: 3 }, (_, index) => (
          <AppView
            key={index}
            backgroundColor={colors.primaryLightColor}
            borderRadius={8}
            borderWidth={1}
            borderColor={colors.inputBorderColor}
            paddingVertical={12}
            paddingHorizontal={16}
            marginBottom={8}
            flexDirection="row"
            alignItems="center">
            <Skeleton
              width={40}
              height={40}
              borderRadius={20}
              outputRange={[colors.inputBorderColor, colors.inputItemColor]}
              style={{ marginRight: 12 }}
            />
            <AppView flex={1}>
              <AppView flexDirection="row" alignItems="center" marginBottom={4}>
                <Skeleton
                  width={80}
                  height={14}
                  borderRadius={4}
                  outputRange={[colors.inputBorderColor, colors.inputItemColor]}
                  style={{ marginRight: 4 }}
                />
                <Skeleton
                  width={50}
                  height={12}
                  borderRadius={4}
                  outputRange={[colors.inputBorderColor, colors.inputItemColor]}
                />
              </AppView>
              <Skeleton
                width={120}
                height={12}
                borderRadius={4}
                outputRange={[colors.inputBorderColor, colors.inputItemColor]}
              />
            </AppView>
          </AppView>
        ))}
      </AppView>
    );
  }

  if (networks.length === 0) {
    return (
      <AppView alignItems='center' justifyContent='center' paddingVertical={40}>
        <AppText textStyle='regular_14_20' color={colors.inputLabelColor}>
          No networks available for this coin
        </AppText>
      </AppView>
    );
  }

  return (
    <AppView>
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ maxHeight: 400 }}
      >
        {networks.map(network => (
          <NetworkListItem
            key={`${network.id}-${network.name}`}
            network={network}
            coinSymbol={coin.symbol}
            onPress={() => onSelectNetwork(network)}
          />
        ))}
      </ScrollView>

      <AppView
        flexDirection='row'
        alignItems='flex-start'
        marginTop={16}
        paddingTop={16}
        borderTopWidth={1}
        borderTopColor={colors.inputBorderColor}
      >
        <View
          style={{
            width: 18,
            height: 18,
            borderRadius: 9,
            borderWidth: 1.5,
            borderColor: colors.inputLabelColor,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 8,
            marginTop: 2
          }}>
          <AppText textStyle='regular_10_16' color={colors.inputLabelColor}>
            i
          </AppText>
        </View>
        <AppText
          textStyle='regular_12_18'
          color={colors.inputLabelColor}
          flex={1}
        >
          Please note that only supported networks on ALEMX platform are shown, if you deposit via another network your assets may be lost.
        </AppText>
      </AppView>
    </AppView>
  );
};

const CoinListItem: FC<{
  item: DepositCoin;
  onPress: (item: DepositCoin) => void;
}> = ({ item, onPress }) => {
  const { colors } = useAppTheme();

  return (
    <AppTouchable
      onPress={() => onPress(item)}
      flexDirection='row'
      alignItems='center'
      paddingVertical={12}
      paddingHorizontal={16}
      backgroundColor={colors.primaryLightColor}
      borderRadius={8}
      marginBottom={8}
      borderWidth={1}
      borderColor={colors.inputBorderColor}>
      <CoinIcon symbol={item.symbol} bgColor={item.iconBgColor} />
      <AppView>
        <AppText textStyle='medium_14_20'>{item.symbol}</AppText>
        <AppText textStyle='regular_12_18' color={colors.inputLabelColor}>
          {item.name}
        </AppText>
      </AppView>
    </AppTouchable>
  );
};

const groupCoinsAlphabetically = (coins: DepositCoin[]) => {
  const grouped: { [key: string]: DepositCoin[] } = {};

  coins.forEach(coin => {
    const firstLetter = coin.symbol[0].toUpperCase();
    if (!grouped[firstLetter]) {
      grouped[firstLetter] = [];
    }
    grouped[firstLetter].push(coin);
  });

  Object.keys(grouped).forEach(key => {
    grouped[key].sort((a, b) => a.symbol.localeCompare(b.symbol));
  });

  return Object.keys(grouped)
    .sort()
    .map(letter => ({
      title: letter,
      data: grouped[letter]
    }));
};

export const DepositScreen: FC = () => {
  const { navigate } = useNavigation<NavigationProp<WalletParamList>>();
  const { colors } = useAppTheme();
  const { openBottomDrawer, closeBottomDrawer } = useAppBottomDrawer();
  const [search, setSearch] = useState('');
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);

  // const { data: balanceData, isLoading, error } = useQuery<UnifiedBalanceApiResponse>({
  //   queryKey: [QUERY_KEYS.unifiedBalance, 'deposit'],
  //   queryFn: () => getUnifiedBalanceApi({}),
  //   staleTime: 30 * 1000,
  //   refetchOnWindowFocus: true,
  //   retry: 2,
  // });

  const { data: crossmintData, isLoading, error } = useCrossmintBalances();


  // const apiCoins = useMemo(() => {
  //   if (!balanceData?.balances) return [];
  //   const cryptoBalances = balanceData.balances.filter(
  //     balance => balance.asset_type === 'CRYPTO' && balance.status === 'ACTIVE'
  //   );
  //   return cryptoBalances.map((balance) => {
  //     const coinColors = getCoinIconColors(balance.asset_symbol);
  //     return {
  //       id: balance.asset_id,
  //       symbol: balance.asset_symbol,
  //       name: balance.asset_name,
  //       iconColor: coinColors.iconColor,
  //       iconBgColor: coinColors.iconBgColor,
  //     };
  //   });
  // }, [balanceData]);

  const apiCoins = useMemo(() => {
    if (!crossmintData?.balances) return [];
    return crossmintData.balances.map((balance, idx) => {
      const coinColors = getCoinIconColors(balance.symbol);
      console.log('Mapping balance to coin:', balance);
      return {
        id: idx, // No asset_id in new API, use index
        symbol: balance.symbol.toUpperCase(),
        name: balance.name?.replace(/\u0000+$/, '') || balance.symbol.toUpperCase(),
        iconColor: coinColors.iconColor,
        iconBgColor: coinColors.iconBgColor,
        amount: balance.amount,
        chains: balance.chains,
        walletAddress: crossmintData.walletAddress,
      };
    });
  }, [crossmintData]);

  // const popularCoins = useMemo(() => {
  //   if (!balanceData?.balances) return [];
  //   const cryptoBalances = balanceData.balances
  //     .filter(balance => balance.asset_type === 'CRYPTO' && balance.status === 'ACTIVE')
  //     .sort((a, b) => {
  //       const aBalance = parseFloat(a.total_balance_usd || '0');
  //       const bBalance = parseFloat(b.total_balance_usd || '0');
  //       return bBalance - aBalance;
  //     })
  //     .slice(0, 4);
  //   return cryptoBalances.map((balance) => {
  //     const coinColors = getCoinIconColors(balance.asset_symbol);
  //     return {
  //       id: balance.asset_id,
  //       symbol: balance.asset_symbol,
  //       name: balance.asset_name,
  //       iconColor: coinColors.iconColor,
  //       iconBgColor: coinColors.iconBgColor,
  //     };
  //   });
  // }, [balanceData]);

  const popularCoins = useMemo(() => {
    if (!apiCoins.length) return [];
    // Sort by amount descending, take top 4
    return apiCoins
      .slice()
      .sort((a, b) => parseFloat(b.amount || '0') - parseFloat(a.amount || '0'))
      .slice(0, 4);
  }, [apiCoins]);

  const filteredCoins = useMemo(() => {
    if (!search) return apiCoins;
    const searchLower = search.toLowerCase();
    return apiCoins.filter(
      coin =>
        coin.symbol.toLowerCase().includes(searchLower) ||
        coin.name.toLowerCase().includes(searchLower)
    );
  }, [search, apiCoins]);

  const sections = useMemo(() => {
    return groupCoinsAlphabetically(filteredCoins);
  }, [filteredCoins]);

  const filteredPopularCoins = useMemo(() => {
    if (!search) return popularCoins;
    const searchLower = search.toLowerCase();
    return popularCoins.filter(
      coin =>
        coin.symbol.toLowerCase().includes(searchLower) ||
        coin.name.toLowerCase().includes(searchLower)
    );
  }, [search, popularCoins]);

  console.log('filteredPopularCoins', filteredPopularCoins.wallet);

  const handleNetworkSelect = useCallback(
    async (coin: DepositCoin, network: NetworkOption) => {
      closeBottomDrawer();
      setIsLoadingAddress(true);

      try {
        const depositAddress = network.blockchainDepositAddress || '';
        const contractAddress = network.contractAddress || '';

        const walletItem: ModifiedWallet = {
          id: coin.id,
          address: depositAddress,
          cryptoAsset: {
            id: coin.id,
            name: coin.name,
            symbol: coin.symbol,
            networkId: network.id,
            externalId: `${coin.symbol.toLowerCase()}-${network.protocol.toLowerCase()}`,
            decimals: null,
            isEssential: true,
            contractAddress: contractAddress,
            image: '',
            network: {
              id: network.id,
              name: network.name,
              nativeAssetSymbol: network.protocol,
              isEvmCompatible: true,
              isTest: false
            }
          },
          network: {
            id: network.id,
            name: network.name,
            nativeAssetSymbol: network.protocol,
            isEvmCompatible: true,
            isTest: false
          }
        };

        navigate(WalletRoute.DepositDetails, { item: walletItem });
      } catch (error) {
        console.error('Failed to navigate to deposit details:', error);
      } finally {
        setIsLoadingAddress(false);
      }
    },
    [closeBottomDrawer, navigate]
  );

  const onCoinPress = useCallback(
    (coin: DepositCoin) => {
      console.log('Selected coin:', coin);
      if (!coin.chains || coin.chains.length === 0) return;

      if (coin.chains.length === 1) {
        navigate(WalletRoute.DepositDetails, {
          item: coin,
          chain: coin?.chains[0],
        });
        return;
      }

      openBottomDrawer({
        title: 'Choose network',
        body: (
          <AppView>
            {coin?.chains.map((chainItem) => (
              <NetworkListItem
                key={chainItem.chain}
                network={{
                  id: 1,
                  name: chainItem.chain,
                  protocol: chainItem.chain.toUpperCase(),
                  minDeposit: '',
                  iconBgColor: getNetworkIconColor(chainItem.chain, chainItem.chain),
                }}
                coinSymbol={coin.symbol}
                onPress={() => {
                  closeBottomDrawer();
                  navigate(WalletRoute.DepositDetails, {
                    item: coin,
                    chain: chainItem,
                  });
                }}
              />
            ))}
          </AppView>
        ),
        closeOnBackdropPress: true,
      });
    },
    [navigate, openBottomDrawer, closeBottomDrawer]
  );


  const renderSectionHeader = useCallback(
    ({ section }: { section: { title: string } }) => (
      <AppText
        textStyle='regular_12_18'
        color={colors.inputLabelColor}
        marginBottom={8}
        marginTop={16}>
        {section.title}
      </AppText>
    ),
    [colors.inputLabelColor]
  );

  const renderItem = useCallback(
    ({ item }: { item: DepositCoin }) => (
      <CoinListItem item={item} onPress={onCoinPress} />
    ),
    [onCoinPress]
  );

  const ListHeaderComponent = useCallback(
    () => (
      <>
        {filteredPopularCoins.length > 0 && (
          <AppView marginTop={16}>
            <AppText
              textStyle='regular_12_18'
              color={colors.inputLabelColor}
              marginBottom={8}>
              Popular
            </AppText>
            {filteredPopularCoins.map(coin => (
              <CoinListItem key={coin.id} item={coin} onPress={onCoinPress} />
            ))}
          </AppView>
        )}
      </>
    ),
    [colors.inputLabelColor, filteredPopularCoins, onCoinPress]
  );

  if (isLoading) {
    return <DepositScreenSkeleton />;
  }

  if (error) {
    return (
      <AppScreen title='Deposit' noScroll>
        <AppView flex={1} justifyContent='center' alignItems='center' paddingHorizontal={16}>
          <AppText textStyle='medium_16_24' color={colors.inputErrorColor} marginBottom={8}>
            Failed to load coins
          </AppText>
          <AppText textStyle='regular_14_20' color={colors.inputLabelColor} textAlign='center'>
            Please try again later
          </AppText>
        </AppView>
      </AppScreen>
    );
  }

  if (!isLoading && apiCoins.length === 0) {
    return (
      <AppScreen title='Deposit' noScroll>
        <AppInput
          placeholder='Search coins'
          value={search}
          onChangeText={setSearch}
          rightContent={
            !search && <AppIcon name='Search' color={colors.inputLabelColor} />
          }
          withClear={!!search}
        />
        <AppView flex={1} justifyContent='center' alignItems='center' paddingHorizontal={16}>
          <AppText textStyle='medium_16_24' color={colors.inputLabelColor} marginBottom={8}>
            No crypto coins available
          </AppText>
          <AppText textStyle='regular_14_20' color={colors.inputLabelColor} textAlign='center'>
            There are no crypto assets available for deposit at this time.
          </AppText>
        </AppView>
      </AppScreen>
    );
  }

  return (
    <AppScreen title='Deposit' noScroll>
      <AppInput
        placeholder='Search coins'
        value={search}
        onChangeText={setSearch}
        rightContent={
          !search && <AppIcon name='Search' color={colors.inputLabelColor} />
        }
        withClear={!!search}
      />

      <SectionList
        sections={sections}
        keyExtractor={item => `${item.id}-${item.symbol}`}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        ListHeaderComponent={ListHeaderComponent}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      />
    </AppScreen>
  );
};
