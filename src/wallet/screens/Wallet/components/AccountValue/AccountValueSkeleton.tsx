import React, { FC } from 'react';
import { AppText, AppView } from '@app/wallet/common/components';
import { useAppTheme } from '@app/wallet/common/theme';
import Skeleton from 'components/skeleton';

export const AccountValueSkeleton: FC = () => {
  const { colors } = useAppTheme();

  return (
    <AppView
      backgroundColor={colors.primaryLightColor}
      borderRadius={8}
      height={173}
      borderWidth={1}
      borderColor={colors.inputBorderColor}
      overflow="hidden"
      width="100%">
      <AppView paddingHorizontal={15} flex={1}>
        <AppView
          flex={1}
          flexDirection="row"
          alignItems="center"
          justifyContent="space-between">
          <AppView>
            <Skeleton width={70} height={12} borderRadius={6} />
            <Skeleton
              width={110}
              height={12}
              borderRadius={6}
              style={{ marginTop: 8 }}
            />
          </AppView>
          <Skeleton width={90} height={14} borderRadius={6} />
        </AppView>

        <AppView justifyContent="center" flex={1}>
          <Skeleton width={140} height={28} borderRadius={8} />
        </AppView>
      </AppView>
      <AppView
        borderTopWidth={1}
        borderTopColor={colors.inputBorderColor}
        flexDirection="row"
        justifyContent="space-evenly"
        alignItems="center"
        height={68}>
        {Array.from({ length: 4 }).map((_, idx) => (
          <AppView key={idx} alignItems="center">
            <Skeleton width={24} height={24} borderRadius={12} />
            <Skeleton
              width={60}
              height={10}
              borderRadius={6}
              style={{ marginTop: 6 }}
            />
          </AppView>
        ))}
      </AppView>
    </AppView>
  );
};

