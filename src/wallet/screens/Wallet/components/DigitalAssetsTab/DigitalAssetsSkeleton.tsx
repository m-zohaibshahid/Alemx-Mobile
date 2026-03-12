import React, { FC } from 'react';
import { AppText, AppView } from '@app/wallet/common/components';
import { useAppTheme } from '@app/wallet/common/theme';
import { AccountValueSkeleton } from '../AccountValue/AccountValueSkeleton';
import { SkeletonBalancesList } from '@app/wallet/components/SkeletonBalancesList';

export const DigitalAssetsSkeleton: FC = () => {
  const { colors } = useAppTheme();

  return (
    <AppView flex={1}>
      <AccountValueSkeleton />

      <AppView
        marginVertical={15}
        flexDirection="row"
        alignItems="center"
        justifyContent="space-between">
        <AppText textStyle="regular_12_18" color={colors.inputLabelColor}>
          Cryptocurrencies
        </AppText>
        <AppView
          height={20}
          width={80}
          borderRadius={10}
          borderWidth={1}
          borderColor={colors.inputBorderColor}
        />
      </AppView>

      <SkeletonBalancesList />
    </AppView>
  );
};

