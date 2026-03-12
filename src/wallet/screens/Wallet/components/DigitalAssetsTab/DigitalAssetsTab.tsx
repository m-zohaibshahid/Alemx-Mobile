import {
  AppIcon,
  AppText,
  AppView,
  useAppBottomDrawer
} from '@app/wallet/common/components';
import { AccountValue } from '@app/wallet/screens/Wallet/components/AccountValue/AccountValue';
import { useAppTheme } from '@app/wallet/common/theme';
import { useCallback, memo, useState, useEffect } from 'react';
import { SettingsModalContent } from '@app/wallet/modals/SettingsModalContent/SettingsModalContent';
import {
  CryptocurrenciesList,
  CryptoItem
} from '@app/wallet/screens/Wallet/components/CryptocurrenciesList/CryptocurrenciesList';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import { WalletRoute } from '@app/wallet/navigation/constants';
import { useUnifiedBalance } from 'services/wallet/get-unified-balance';
import { DigitalAssetsSkeleton } from './DigitalAssetsSkeleton';
import { useCrossmintAuth, useWallet } from '@crossmint/client-sdk-react-native-ui';
import { ActivityIndicator, Linking, Text, View } from 'react-native';

export interface CrossmintWalletMetadata {
  chain_type: string;
  wallet_type: string;
  address: string;
  owner: string | null;
  linked_user: string | null;
  alias: string | null;
}

export interface CrossmintWalletItem {
  walletId: string;
  provider: string;
  status: string;
  accountCount: number;
  chainType: string;
  walletSubType: string;
  signerType: string;
  onChainAddress: string;
  walletLocator: string;
  metadata: CrossmintWalletMetadata | null;
}

export const DigitalAssetsTab = memo(function DigitalAssetsTab() {
  const { colors } = useAppTheme();
  const { openBottomDrawer } = useAppBottomDrawer();
  const { navigate } = useNavigation<NavigationProp<WalletParamList>>();
  const { isLoading, data: unifiedBalanceData } = useUnifiedBalance();
  const [showVerifyModal, setShowVerifyModal] = useState(true);

  const {
    createAuthSession,
    status,
  } = useCrossmintAuth();

  const { wallet } = useWallet();

  console.log('status______________', wallet)

  // Handle OAuth callback
  useEffect(() => {
    Linking.getInitialURL().then((url) => {
      if (url) {
        createAuthSession(url);
      }
    });

    const listener = Linking.addEventListener("url", ({ url }) => {
      createAuthSession(url);
    });

    return () => {
      listener.remove();
    };
  }, [createAuthSession]);

  const onOpenSettings = useCallback(() => {
    openBottomDrawer({
      body: <SettingsModalContent />,
      closeOnBackdropPress: true,
      title: 'Wallet settings'
    });
  }, [openBottomDrawer]);

  const onPress = useCallback((item: CryptoItem) => {
    navigate(WalletRoute.CoinDetails, { item });
  }, [navigate]);

  if (status === "initializing") {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
        <Text>Initializing...</Text>
      </View>
    );
  }

  if (isLoading && !unifiedBalanceData && showVerifyModal) {
    return <DigitalAssetsSkeleton />;
  }

  return (
    <AppView flex={1}>
      <AccountValue />
      <AppView
        marginVertical={15}
        flexDirection='row'
        alignItems='center'
        justifyContent='space-between'>
        <AppText textStyle='regular_12_18' color={colors.inputLabelColor}>
          Cryptocurrencies
        </AppText>
        <AppIcon
          onPress={onOpenSettings}
          name='Settings'
          color={colors.inputLabelColor}
        />
      </AppView>
      <CryptocurrenciesList onPress={onPress} />
    </AppView>
  );
});