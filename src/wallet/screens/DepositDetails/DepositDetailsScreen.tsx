import { FC, useCallback, useMemo, useState, useEffect } from 'react';
import {
  AppScreen,
  AppText,
  AppTouchable,
  AppView
} from '@app/wallet/common/components';
import { AppImage } from 'wallet/common/components/AppImage/AppImage';
import Clipboard from '@react-native-clipboard/clipboard';
import QRCode from 'react-native-qrcode-svg';
import {
  RouteProp,
  useRoute,
  useNavigation
} from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import { WalletRoute } from '@app/wallet/navigation/constants';
import { useAppTheme } from '@app/wallet/common/theme';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import SwitchIcon from 'assets/svgs/wallet/switch.svg';
import { depositWalletAddressApi } from '@app/wallet/WalletApi';
import Skeleton from 'components/skeleton';

const SwapIcon: FC<{ color: string }> = ({ color }) => (
  <View
    style={{
      width: 35,
      height: 35,
      borderRadius: 6,
      borderWidth: 1.5,
      borderColor: '#E94057',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 4
    }}>
    <SwitchIcon width={20} height={20} color={color} />
  </View>
);

const CopyIcon: FC<{ color: string }> = ({ color }) => (
  <View
    style={{
      width: 35,
      height: 35,
      borderRadius: 6,
      borderWidth: 1.5,
      borderColor: '#E94057',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 4
    }}>
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Rect
        x="5"
        y="5"
        width="12"
        height="12"
        rx="2"
        stroke={color}
        strokeWidth="1.5"
        fill="none"
      />
      <Rect
        x="9"
        y="9"
        width="12"
        height="12"
        rx="2"
        stroke={color}
        strokeWidth="1.5"
        fill="none"
      />
    </Svg>
  </View>
);

const ICONS_LIST: Record<string, any> = {
  USDC: require('assets/images/Usdc.png'),
  BTC: require('assets/images/btc.png'),
  ETH: require('assets/images/Etherium.png'),
  SOL: require('assets/images/Solana.png'),
  POL: require('assets/images/Polygon.png'),
  BNB: require('assets/images/bnb.png'),
};

const CoinLogo: FC<{ symbol: string; size: number }> = ({ symbol, size }) => {
  const assetImage = ICONS_LIST[symbol?.toUpperCase()];

  if (assetImage) {
    return (
      <AppImage
        source={assetImage}
        height={size}
        width={size}
        borderRadius={size / 2}
      />
    );
  }

  const getColor = () => {
    const colors: Record<string, string> = {
      'USDT': '#26A17B',
      'ETH': '#627EEA',
      'BTC': '#F7931A',
      'BNB': '#F3BA2F',
      'AVAX': '#E84142',
      'SOL': '#9945FF',
      'ALEM': '#E94057'
    };
    return colors[symbol] || '#26A17B';
  };

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: getColor(),
        alignItems: 'center',
        justifyContent: 'center'
      }}>
      <AppText textStyle='semi_bold_12_18' color='#FFFFFF'>
        {symbol.slice(0, 1)}
      </AppText>
    </View>
  );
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
  blockchainNetworks: Array<{
    name: string;
    type: string;
    contractAddress: string;
    network: string;
    status: string | null;
    blockchainDepositAddress: string;
  }> | string[];
  multiChainSupport: boolean;
};

export const DepositDetailsScreen: FC = () => {
  const {
    params: { item, chain }
  } = useRoute<RouteProp<WalletParamList, WalletRoute.DepositDetails>>();

  console.log('DepositDetailsScreen - item:', item, 'chain:', chain);

  const navigation = useNavigation();
  const { colors } = useAppTheme();
  const { showSuccess } = useAppToast();
  const [apiData, setApiData] = useState<DepositAddressApiResponse | null>(null);
  const [isLoadingApi, setIsLoadingApi] = useState(false);

  const depositAddress = useMemo(() => {
    if (item?.address && item.address.trim() !== '') {
      return item.address;
    }
    if (apiData?.blockchainNetworks && Array.isArray(apiData.blockchainNetworks)) {
      const networks = apiData.blockchainNetworks;
      if (networks.length > 0 && typeof networks[0] === 'object' && networks[0] !== null) {
        const networkObjects = networks as Array<{
          name: string;
          type: string;
          contractAddress: string;
          network: string;
          status: string | null;
          blockchainDepositAddress: string;
        }>;
        const matchingNetwork = networkObjects.find(
          (net) => {
            if (!net || typeof net !== 'object') return false;
            return net.network === item?.network?.name ||
              net.name?.includes(item?.network?.name || '') ||
              net.name?.includes(item?.network?.nativeAssetSymbol || '');
          }
        );
        if (matchingNetwork?.blockchainDepositAddress) {
          return matchingNetwork.blockchainDepositAddress;
        }
      }
    }
    if (apiData?.blockchainDepositAddress && apiData.blockchainDepositAddress.trim() !== '') {
      return apiData.blockchainDepositAddress;
    }
    return '';
  }, [item?.address, item?.network?.name, item?.network?.nativeAssetSymbol, apiData]);

  useEffect(() => {
    const fetchDepositAddress = async () => {
      if (!item?.cryptoAsset?.symbol || (item?.address && item.address.trim() !== '')) {
        return;
      }
      setIsLoadingApi(true);
      try {
        const response = await depositWalletAddressApi({
          currency: item.cryptoAsset.symbol
        }) as DepositAddressApiResponse;
        setApiData(response);
      } catch (error) {
        console.error('Failed to fetch deposit address:', error);
        setApiData(null);
      } finally {
        setIsLoadingApi(false);
      }
    };

    fetchDepositAddress();
  }, [item?.cryptoAsset?.symbol, item?.address]);

  // const contractAddress = useMemo(() => {
  //   if (item?.cryptoAsset?.contractAddress) {
  //     return item.cryptoAsset.contractAddress;
  //   }
  //   if (apiData?.blockchainNetworks && Array.isArray(apiData.blockchainNetworks)) {
  //     const networks = apiData.blockchainNetworks;
  //     if (networks.length > 0 && typeof networks[0] === 'object' && networks[0] !== null) {
  //       const networkObjects = networks as Array<{
  //         name: string;
  //         type: string;
  //         contractAddress: string;
  //         network: string;
  //         status: string | null;
  //         blockchainDepositAddress: string;
  //       }>;
  //       const matchingNetwork = networkObjects.find(
  //         (net) => {
  //           if (!net || typeof net !== 'object') return false;
  //           return net.network === item?.network?.name || 
  //                  net.name?.includes(item?.network?.name || '');
  //         }
  //       );
  //       if (matchingNetwork && typeof matchingNetwork === 'object' && 'contractAddress' in matchingNetwork) {
  //         return matchingNetwork.contractAddress || '';
  //       }
  //     }
  //   }
  //   return '';
  // }, [item?.cryptoAsset?.contractAddress, apiData, item?.network?.name]);

  // const copyNetworkToClipboard = useCallback(() => {
  //   Clipboard.setString(`${item.network.name} (${item.network.nativeAssetSymbol})`);
  //   showSuccess('Network copied to clipboard');
  // }, [item.network.name, item.network.nativeAssetSymbol, showSuccess]);

  const copyAddressToClipboard = useCallback(() => {
    if (item.walletAddress && item.walletAddress.trim() !== '') {
      Clipboard.setString(item.walletAddress);
      showSuccess('Copied to clipboard');
    } else {
      showSuccess('Address not available');
    }
  }, [item.walletAddress, showSuccess]);

  const handleNetworkPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const DepositDetailsSkeleton: FC = () => (
    <AppScreen title={`Deposit ${item?.cryptoAsset.symbol}`} noScroll>
      <AppView alignSelf='center' marginTop={20} marginBottom={30}>
        <View
          style={{
            padding: 12,
            backgroundColor: colors.white,
            borderRadius: 8
          }}>
          <Skeleton
            width={150}
            height={150}
            borderRadius={8}
            outputRange={[colors.inputBorderColor, colors.inputItemColor]}
          />
        </View>
      </AppView>

      <AppView
        backgroundColor={colors.primaryLightColor}
        borderRadius={8}
        borderWidth={1}
        borderColor={colors.inputBorderColor}
        paddingVertical={12}
        paddingLeft={16}
        paddingRight={12}
        marginBottom={12}>
        <AppView flexDirection='row' alignItems='center' justifyContent='space-between'>
          <AppView flex={1}>
            <Skeleton
              width={50}
              height={12}
              borderRadius={4}
              outputRange={[colors.inputBorderColor, colors.inputItemColor]}
              style={{ marginBottom: 8 }}
            />
            <Skeleton
              width={150}
              height={14}
              borderRadius={4}
              outputRange={[colors.inputBorderColor, colors.inputItemColor]}
            />
          </AppView>
          <Skeleton
            width={35}
            height={35}
            borderRadius={6}
            outputRange={[colors.inputBorderColor, colors.inputItemColor]}
          />
        </AppView>
      </AppView>

      <AppView
        backgroundColor={colors.primaryLightColor}
        borderRadius={8}
        borderWidth={1}
        borderColor={colors.inputBorderColor}
        paddingVertical={12}
        paddingLeft={16}
        paddingRight={12}
        marginBottom={20}>
        <AppView flexDirection='row' alignItems='center' justifyContent='space-between'>
          <AppView flex={1} marginRight={12}>
            <Skeleton
              width={100}
              height={12}
              borderRadius={4}
              outputRange={[colors.inputBorderColor, colors.inputItemColor]}
              style={{ marginBottom: 8 }}
            />
            <Skeleton
              width={200}
              height={14}
              borderRadius={4}
              outputRange={[colors.inputBorderColor, colors.inputItemColor]}
            />
          </AppView>
          <Skeleton
            width={35}
            height={35}
            borderRadius={6}
            outputRange={[colors.inputBorderColor, colors.inputItemColor]}
          />
        </AppView>
      </AppView>

      <AppView
        flexDirection='row'
        justifyContent='space-between'
        alignItems='center'
        marginBottom={20}>
        <AppView>
          <Skeleton
            width={100}
            height={14}
            borderRadius={4}
            outputRange={[colors.inputBorderColor, colors.inputItemColor]}
            style={{ marginBottom: 8 }}
          />
          <Skeleton
            width={200}
            height={12}
            borderRadius={4}
            outputRange={[colors.inputBorderColor, colors.inputItemColor]}
            style={{ marginBottom: 4 }}
          />
          <Skeleton
            width={180}
            height={12}
            borderRadius={4}
            outputRange={[colors.inputBorderColor, colors.inputItemColor]}
          />
        </AppView>
        <Skeleton
          width={80}
          height={14}
          borderRadius={4}
          outputRange={[colors.inputBorderColor, colors.inputItemColor]}
        />
      </AppView>
    </AppScreen>
  );

  if (isLoadingApi && !depositAddress) {
    return <DepositDetailsSkeleton />;
  }

  return (
    <AppScreen title={`Deposit ${item?.symbol}`} noScroll>
      <AppView
        alignSelf='center'
        marginTop={20}
        marginBottom={30}>
        <View
          style={{
            padding: 12,
            backgroundColor: colors.white,
            borderRadius: 8
          }}>
          {item.walletAddress && item.walletAddress.trim() !== '' ? (
            <QRCode
              backgroundColor={colors.white}
              color='#000000'
              ecl='M'
              size={150}
              value={`${chain?.chain}:${item.walletAddress}`}
              logo={{ uri: '' }}
              logoSize={40}
              logoBackgroundColor='transparent'
              logoBorderRadius={20}
            />
          ) : (
            <Skeleton
              width={150}
              height={150}
              borderRadius={8}
              outputRange={[colors.inputBorderColor, colors.inputItemColor]}
            />
          )}
          <View
            style={{
              position: 'absolute',
              top: '58%',
              left: '58%',
              marginTop: -20,
              marginLeft: -20,
              backgroundColor: colors.white,
              borderRadius: 20,
              padding: 4
            }}>
            <CoinLogo symbol={item.symbol} size={32} />
          </View>
        </View>
      </AppView>

      <AppTouchable
        onPress={handleNetworkPress}
        accessibilityRole="button"
        accessibilityLabel="Back to network selection">
        <AppView
          backgroundColor={colors.primaryLightColor}
          borderRadius={8}
          borderWidth={1}
          borderColor={colors.inputBorderColor}
          paddingVertical={12}
          paddingLeft={16}
          paddingRight={12}
          marginBottom={12}>
          <AppView
            flexDirection='row'
            alignItems='center'
            justifyContent='space-between'>
            <AppView flex={1}>
              <AppText
                textStyle='regular_12_18'
                color={colors.inputLabelColor}
                marginBottom={4}>
                Network
              </AppText>
              <AppText textStyle='regular_14_20'>
                {chain?.chain} ({item.name})
              </AppText>
            </AppView>
            <AppTouchable
              onPress={handleNetworkPress}
              accessibilityRole="button"
              accessibilityLabel="Copy network"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <SwapIcon color={colors.inputLabelColor} />
            </AppTouchable>
          </AppView>
        </AppView>
      </AppTouchable>

      <AppView
        backgroundColor={colors.primaryLightColor}
        borderRadius={8}
        borderWidth={1}
        borderColor={colors.inputBorderColor}
        paddingVertical={12}
        paddingLeft={16}
        paddingRight={12}
        marginBottom={20}>
        <AppView
          flexDirection='row'
          alignItems='center'
          justifyContent='space-between'>
          <AppView flex={1} marginRight={12}>
            <AppText
              textStyle='regular_12_18'
              color={colors.inputLabelColor}
              marginBottom={4}>
              Deposit address
            </AppText>
            <AppText textStyle='regular_14_20' numberOfLines={1} ellipsizeMode='middle'>
              {item.walletAddress}
            </AppText>
          </AppView>
          <AppTouchable
            onPress={copyAddressToClipboard}>
            <CopyIcon color={colors.inputLabelColor} />
          </AppTouchable>
        </AppView>
      </AppView>

      <AppView
        flexDirection='row'
        justifyContent='space-between'
        alignItems='center'
        marginBottom={20}>
        <AppView>
          <AppText textStyle='regular_14_20' color={colors.inputLabelColor}>
            Minimum deposit
          </AppText>

          <AppText
            textStyle='regular_12_18'
            color='#E94057'
            marginBottom={4}>
            *Do not transact with Sanctioned Entities
          </AppText>
          <AppText
            textStyle='regular_12_18'
            color='#E94057'>
            *Don't sent NFTs to this address
          </AppText>

        </AppView>


        <AppText textStyle='regular_14_20'>
          {`>0.01 ${item?.symbol}`}
        </AppText>
      </AppView>
    </AppScreen>
  );
};
