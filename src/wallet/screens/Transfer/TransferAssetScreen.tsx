import { FC, useCallback } from 'react';
import { AppScreen } from '@app/wallet/common/components';
import {
  NavigationProp,
  RouteProp,
  useNavigation,
  useRoute
} from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import { WalletRoute } from '@app/wallet/navigation/constants';
import { BalancesList } from '@app/wallet/components/BalancesList/BalancesList';
// Wallet Redux types removed
type UnifiedBalanceByNetworkDto = any;

export const TransferAssetScreen: FC = () => {
  const { navigate } = useNavigation<NavigationProp<WalletParamList>>();

  const {
    params: { user }
  } = useRoute<RouteProp<WalletParamList, WalletRoute.TransferAsset>>();

  const onPress = useCallback(
    (item: UnifiedBalanceByNetworkDto) => {
      navigate(WalletRoute.TransferDetails, { user, item });
    },
    [navigate, user]
  );

  return (
    <AppScreen title='Transfer' noScroll>
      <BalancesList
        title='Coin list'
        inputPlaceholder='Search coins.......'
        withSearch
        hideZeroBalance
        onPress={onPress}
      />
    </AppScreen>
  );
};
