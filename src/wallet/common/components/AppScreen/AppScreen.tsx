import { AppView } from '@app/wallet/common/components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@app/wallet/common/theme';
import { FC } from 'react';
import { AppScreenProps } from '@app/wallet/common/components/AppScreen/types';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { HeaderComponent } from '@app/wallet/common/components/AppScreen/components/HeaderComponent';
import { StyleSheet } from 'react-native';
import { AppActivityIndicator } from '@app/wallet/common/components/AppActivityIndicator/AppActivityIndicator';

const { absoluteFillObject } = StyleSheet;

export const AppScreen: FC<AppScreenProps> = ({
  children,
  backgroundColor,
  noScroll = false,
  withHeader = true,
  title = '',
  isLoading,
  paddingBottom,
  showBackArrow = true,
  onBackPress,
}) => {
  const { top, bottom } = useSafeAreaInsets();
  const { screen, colors } = useAppTheme();

  return (
    <>
      <AppView
        flex={1}
        backgroundColor={backgroundColor ?? screen.default.backgroundColor}
        paddingBottom={paddingBottom ?? (bottom || 15)}
        paddingTop={top}>
        {withHeader && <HeaderComponent title={title} showBackArrow={showBackArrow} onBackPress={onBackPress} />}
        <AppView flex={1} paddingHorizontal={screen.default.paddingHorizontal}>
          {noScroll ? (
            children
          ) : (
            <KeyboardAwareScrollView
              keyboardShouldPersistTaps='never'
              contentContainerStyle={screen.contentContainerStyle}
              showsVerticalScrollIndicator={false}>
              {children}
            </KeyboardAwareScrollView>
          )}
        </AppView>
      </AppView>
      {isLoading && (
        <AppView
          {...absoluteFillObject}
          backgroundColor={colors.modalOverlay}
          alignItems='center'
          justifyContent='center'>
          <AppActivityIndicator type="primary" />
        </AppView>
      )}
    </>
  );
};
