import { FC, useCallback, useState, useRef, useEffect } from 'react';
import {
  AppIcon,
  AppInput,
  AppScreen
} from '@app/wallet/common/components';
import {
  NavigationProp,
  RouteProp,
  useNavigation,
  useRoute
} from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import { WalletRoute } from '@app/wallet/navigation/constants';
// Wallet Redux types removed
type UserData = any;
import { useAppTheme } from '@app/wallet/common/theme';
import { UsersList } from '@app/wallet/components/UsersList/UsersList';

export const TransferUserScreen: FC = () => {
  const { navigate } = useNavigation<NavigationProp<WalletParamList>>();
  const onBackPress = useCallback(() => {
    console.log('back pressed');
    navigate(WalletRoute.Wallet);
  }, [navigate]);
  const { params } =
    useRoute<RouteProp<WalletParamList, WalletRoute.TransferUser>>();
  const { colors } = useAppTheme();
  const onPress = useCallback(
    (user: UserData) => {
      if (params?.item) {
        navigate(WalletRoute.TransferDetails, { user, item: params.item });
      } else {
        navigate(WalletRoute.TransferAsset, { user });
      }
    },
    [navigate, params?.item]
  );

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }
    debounceTimeout.current = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300); 
    return () => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, [search]);

  return (
  <AppScreen title='Transfer' noScroll onBackPress={onBackPress}>
      <AppInput
        placeholder='Search user'
        rightContent={
          !search && <AppIcon name='Search' color={colors.inputLabelColor} />
        }
        value={search}
        withClear={!!search}
        onChangeText={setSearch}
      />
      <UsersList title='Friends list' search={debouncedSearch} onPress={onPress} />
    </AppScreen>
  );
};
