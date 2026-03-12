import { FC, useCallback } from 'react';
import { AppScreen } from '@app/wallet/common/components';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import { WalletRoute } from '@app/wallet/navigation/constants';
import {
  ModifiedWallet,
  WalletsList
} from '@app/wallet/components/WalletsList/WalletsList';

export const WithdrawScreen: FC = () => {
  const { navigate } = useNavigation<NavigationProp<WalletParamList>>();

  const onPress = useCallback(
    (item: ModifiedWallet) => {
      navigate(WalletRoute.WithdrawDetails, { item });
    },
    [navigate]
  );

  const onPressPlaceholderButton = useCallback(() => {
    navigate(WalletRoute.Deposit);
  }, [navigate]);

  return (
    <AppScreen title='Withdraw' onBackPress={() => navigate(WalletRoute.Wallet)} noScroll>
      <WalletsList
        isDeposit
        onPressPlaceholderButton={onPressPlaceholderButton}
        showNetwork
        onPress={onPress}
      />
    </AppScreen>
  );
};
