import {
  AppIcon,
  AppText,
  AppTouchable,
  AppView
} from '@app/wallet/common/components';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useAppTheme } from '@app/wallet/common/theme';
import { FC } from 'react';
import { AppScreenProps } from '@app/wallet/common/components/AppScreen/components/types';
import { WalletParamList } from '@app/wallet/navigation/types';

export const HeaderComponent: FC<AppScreenProps> = ({ title, showBackArrow = true, onBackPress }) => {
  const navigation = useNavigation<NavigationProp<WalletParamList>>();

  // decide if back button should be active
  const canPress = !!onBackPress || navigation.canGoBack();

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();        
    } else if (navigation.canGoBack()) {
      navigation.goBack();   
    }
  };
  const { colors } = useAppTheme();

  return (
    <AppView
      height={42}
      width='100%'
      flexDirection='row'
      alignItems='flex-end'
      justifyContent='space-between'
      paddingHorizontal={16}
      marginBottom={10}
      backgroundColor={colors.primary}>
      <AppTouchable
         disabled={!canPress}
        onPress={handleBackPress}
        flexDirection='row'
        alignItems='center'>
        {canPress && showBackArrow && (
          <AppIcon marginRight={12} name='BackArrow' color={colors.white} />
        )}
        {!!title && <AppText textStyle='regular_21_22'>{title}</AppText>}
      </AppTouchable>
    </AppView>
  );
};
