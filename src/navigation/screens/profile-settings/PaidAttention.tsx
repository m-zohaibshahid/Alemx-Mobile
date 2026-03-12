import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, CommonActions } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';
import ScreenHeader from 'components/screen-header';
import ToggleSwitch from 'components/toggle-switch';
import LoadingModal from 'components/modals/loading';
import useUser from 'store/user';
import useToggle from 'hooks/useToggle';
import { showErrorToast, showInfoToast } from 'lib/utils/toast';
import { performCompleteLogout, resetZustandStores } from 'lib/utils/logout';
import Statistic from 'assets/svgs/statistic.svg';
import Transactions from 'assets/svgs/transactions.svg';
import AttentionPrice from 'assets/svgs/attention_price.svg';
import Adsntensity from 'assets/svgs/ads_intensity.svg';
import StatisticWatch from 'assets/svgs/statistic_watch.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import useGetBlackListUsers from 'services/user/block-users';


interface SettingsItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  showArrow?: boolean;
  showToggle?: boolean;
  toggleValue?: boolean;
  onToggle?: (value: boolean) => void;
  textColor?: string;
  iconColor?: string;
}

const SettingsItem: React.FC<SettingsItemProps> = ({
  icon,
  title,
  subtitle,
  onPress,
  showArrow = true,
  showToggle = false,
  toggleValue = false,
  onToggle,
  textColor = 'text-white',
  iconColor = 'white'
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={showToggle}
      className="flex-row items-center py-4 px-5"
    >
      <View className="w-6 h-6 mr-4 items-center justify-center">
        {React.cloneElement(icon as React.ReactElement, {
          color: iconColor,
          width: 20,
          height: 20
        })}
      </View>
      <View className="flex-1">
        <Text className={`font-inter-regular text-base font-normal ${textColor}`}>
          {title}
        </Text>
        {subtitle && (
          <Text className="font-inter-regular text-sm font-normal text-gray-20 mt-1">
            {subtitle}
          </Text>
        )}
      </View>
      {showToggle ? (
        <ToggleSwitch
          value={toggleValue}
          onToggle={() => onToggle?.(!toggleValue)}
        />
      ) : showArrow ? (
        // <Text className="text-white text-lg">›</Text>
        <ArrowRightIcon color="#FFFFFF66" width={20} height={20} />
      ) : null}
    </TouchableOpacity>
  );
};

const PaidAttention: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'myProfileSettings'>['navigation']>();
  const { data: blackListUsers, isLoading: isLoadingBlackListUsers } = useGetBlackListUsers();
  const setUser = useUser(state => state.setUser);

  const [faceIdEnabled, setFaceIdEnabled] = useState(true);
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const [sheetType, setSheetType] = useState<'delete' | 'logout' | null>(null);
  const [isPending, toggleIsPending] = useToggle(false);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleOpenModalNotice = useCallback((type: 'delete' | 'logout') => {
    setSheetType(type);
    setIsVisibleNotice(true);
  }, []);

  const handleCloseNotice = useCallback(() => {
    return new Promise(resolve => {
      setIsVisibleNotice(false);
      setTimeout(resolve, 300);
    });
  }, []);

  const handleConfirm = useCallback(async () => {
    toggleIsPending();

    try {
      await handleCloseNotice();

      // Handle delete account separately
      if (sheetType === 'delete') {
        // TODO: Navigate to delete account screen
        console.log('Delete account not implemented in PaidAttention screen');
        toggleIsPending();
        return;
      }

      // Perform comprehensive logout
      const { success, errors } = await performCompleteLogout();

      if (errors.length > 0) {
        console.log('⚠️ Logout completed with some errors:', errors);
      }

      // Clear user state from Zustand store
      setUser(null);

      // Reset all Zustand stores
      resetZustandStores();

      // Navigate to auth stack
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'AuthStack' }],
        })
      );

      console.log('✅ Logout completed successfully');

    } catch (error) {
      console.error('❌ Logout error:', error);
      showErrorToast();
    } finally {
      toggleIsPending();
    }
  }, [sheetType, handleCloseNotice, setUser, navigation, toggleIsPending]);

  const handleFaceIdToggle = useCallback((value: boolean) => {
    setFaceIdEnabled(value);
    // TODO: Implement Face ID preference saving
    console.log('Face ID toggled:', value);
  }, []);

  return (
    <SafeAreaView className="flex-1" edges={['bottom', 'left', 'right']}>
      {isPending && <LoadingModal />}

      <ScreenHeader
        title="Paid attention"
        customHandle={handleBack}
        rightElement={<View className="w-10" />}
        textStyles="text-lg font-bold"
      />

      <ScrollView className="flex-1">
        {/* ACCOUNT Section */}
        <View className="mt-6">
          <Text className="text-gray-22 text-xs font-normal font-int-regular uppercase tracking-wider px-5 mb-2">
            PAID ATTENTION
          </Text>

          <View className="bg-[#20233b] mx-4 rounded-lg overflow-hidden">
            <SettingsItem
              icon={<AttentionPrice width={20} height={20} color="white" />}
              title="Attention price"
              onPress={() => navigation.navigate('ProfileAttentionPrice' as never)}
            />

            <View className="h-px bg-gray-700 mx-5" />
            <SettingsItem
              icon={<Statistic width={20} height={20} color="white" />}
              title="Statistics"
              onPress={() => navigation.navigate('AttentionStatistic' as never)}
            />
            <SettingsItem
              icon={<Transactions width={20} height={20} color="white" />}
              title="Transactions"
              onPress={() => navigation.navigate('AttentionTransactions' as never)}
              iconColor='white'
            />
          </View>
        </View>

        {/* SECURITY Section */}
        <View className="mt-8">
          <Text className="text-gray-22 text-xs font-normal font-int-regular uppercase tracking-wider px-5 mb-2">
            WATCH & EARN
          </Text>

          <View className="bg-[#20233b] mx-4 rounded-lg overflow-hidden">
            <SettingsItem
              icon={<AttentionPrice width={20} height={20} color="white" />}
              title="Interests"
              onPress={() => navigation.navigate('AttentionSettings' as never)}
            />

            <View className="h-px bg-gray-700 mx-5" />

            <SettingsItem
              icon={<Adsntensity width={20} height={20} />}
              title="Ads intensity"
              onPress={() => navigation.navigate('AdsIntensity' as never)}
            />
            <View className="h-px bg-gray-700 mx-5" />
            <SettingsItem
              icon={<StatisticWatch width={20} height={20} />}
              title="Statistic"
              onPress={() => navigation.navigate('WatchEarnStatistic' as never)}
            />
            <View className="h-px bg-gray-700 mx-5" />
            <SettingsItem
              icon={<Transactions width={20} height={20} />}
              title="History"
              onPress={() => navigation.navigate('AttentionTransactions' as never)}
            />

          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )

}

export default PaidAttention;