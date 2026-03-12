import { FC, useMemo } from 'react';
import EmptySvg from '@app/wallet/common/assets/icons/empty.svg';
import LockAccountSvg from 'assets/svgs/wallet/lock_account.svg';
import ActiveWalletSvg from 'assets/svgs/wallet/active_wallet.svg';
import { AppText, AppView, AppTouchable } from '@app/wallet/common/components';
import { AppButton } from '@app/wallet/common/components/AppButton/AppButton';
import { useAppTheme } from '@app/wallet/common/theme';
import { useAppButton } from '@app/wallet/common/components/AppButton/useAppButton';

export const EmptyListPlaceholder: FC<{
  onPressPlaceholderButton?: () => void;
  onPressActivateWallet?: () => void;
  title: string;
}> = ({ onPressPlaceholderButton, onPressActivateWallet, title }) => {
  const { colors } = useAppTheme();
  const { containerProps, textProps } = useAppButton({ type: 'primary' });

  return (
    <AppView flexGrow={1} alignItems="center" justifyContent="center" paddingHorizontal={20}>
      {onPressActivateWallet ? (
        <LockAccountSvg width={68} height={68} />
      ) : (
        <EmptySvg />
      )}
      <AppText
        marginVertical={30}
        color={colors.inputLabelColor}
        textStyle="regular_16_20"
        textAlign="center"
      >
        {title}
      </AppText>
      {!!onPressPlaceholderButton && (
        <AppButton
          onPress={onPressPlaceholderButton}
          width={183}
          leftIcon="Money"
          title="DEPOSIT FUNDS"
        />
      )}
      {!!onPressActivateWallet && (
        <AppTouchable
          onPress={onPressActivateWallet}
          width={220}
          marginTop={16}
          flexDirection="row"
          alignItems="center"
          justifyContent="center"
          {...containerProps}>
          <ActiveWalletSvg width={20} height={20} style={{ marginRight: 5 }} />
          <AppText
            textStyle="medium_14_20"
            textAlign="center"
            {...textProps}>
            ACTIVATE YOUR WALLET
          </AppText>
        </AppTouchable>
      )}
    </AppView>
  );
};
