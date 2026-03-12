import { FC } from 'react';
import { ScrollView } from 'react-native';
import { AppView } from '@app/wallet/common/components';
import { useAppTheme } from '@app/wallet/common/theme';
import Skeleton from 'components/skeleton';

export const TransactionHistorySkeleton: FC = () => {
  const { colors } = useAppTheme();

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 10 }}>
      {Array.from({ length: 15 }, (_, index) => (
        <AppView
          key={index}
          backgroundColor={colors.primaryLightColor}
          height={64}
          flex={1}
          marginBottom={10}
          padding={10}
          borderRadius={8}
          borderWidth={1}
          flexDirection="row"
          alignItems="center"
          borderColor={colors.inputBorderColor}>
          <AppView width="10%">
            <Skeleton
              width={24}
              height={24}
              borderRadius={4}
              outputRange={[colors.inputBorderColor, colors.inputItemColor]}
            />
          </AppView>
          <AppView width="45%">
            <AppView flexDirection="row" marginBottom={5}>
              <Skeleton
                width={60}
                height={14}
                borderRadius={4}
                outputRange={[colors.inputBorderColor, colors.inputItemColor]}
                style={{ marginRight: 5 }}
              />
              <Skeleton
                width={4}
                height={4}
                borderRadius={4}
                outputRange={[colors.inputBorderColor, colors.inputItemColor]}
                style={{ marginRight: 5 }}
              />
              <Skeleton
                width={50}
                height={14}
                borderRadius={4}
                outputRange={[colors.inputBorderColor, colors.inputItemColor]}
              />
            </AppView>
            <Skeleton
              width={120}
              height={12}
              borderRadius={4}
              outputRange={[colors.inputBorderColor, colors.inputItemColor]}
            />
          </AppView>
          <AppView width="45%" alignItems="flex-end">
            <AppView flexDirection="row" marginBottom={5}>
              <Skeleton
                width={80}
                height={14}
                borderRadius={4}
                outputRange={[colors.inputBorderColor, colors.inputItemColor]}
              />
            </AppView>
            <Skeleton
              width={60}
              height={12}
              borderRadius={4}
              outputRange={[colors.inputBorderColor, colors.inputItemColor]}
            />
          </AppView>
        </AppView>
      ))}
    </ScrollView>
  );
};
