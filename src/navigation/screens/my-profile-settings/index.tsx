import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, CommonActions } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';
import IconButton from 'components/icon-button';
import BackIcon from 'assets/svgs/backArrowIcon.svg';
import ToggleSwitch from 'components/toggle-switch';
import { useAppToast } from 'wallet/common/components/AppToast/useAppToast';
import GeneralModal from 'components/GeneralModal';
import LoadingModal from 'components/modals/loading';
import useUser from 'store/user';
import useWalletLogoutStore from 'store/crossmintStore';
import useToggle from 'hooks/useToggle';
import {  showInfoToast } from 'lib/utils/toast';
import { performCompleteLogout, resetZustandStores } from 'lib/utils/logout';


// Icons
import PaidAttensionIcon from 'assets/svgs/paid_attention.svg';
import EditIcon from 'assets/svgs/edit.svg';
import BellIcon from 'assets/svgs/block-reels.svg';
import ProfileIcon from 'assets/svgs/faceIcon.svg';
import LogoutIcon from 'assets/svgs/LockLogOutIcon.svg';
import LanguageIcon from 'assets/svgs/myLang.svg';
import InfoIcon from 'assets/svgs/myInfoIcon.svg';
import SupportIcon from 'assets/svgs/supportIcon.svg';
import TrashIcon from 'assets/svgs/deleteAccountIcon.svg';
import NotificationIcon from 'assets/svgs/profileIcon.svg';
import PrivacyIcon from 'assets/svgs/privacyIcon.svg';
import ChangePasswordIcon from 'assets/svgs/changePassIcon.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import StatisticIcon from 'assets/svgs/statisticIcon.svg';
import useGetBlackListUsers from 'services/user/block-users';
import { useCrossmintAuth } from '@crossmint/client-sdk-react-native-ui';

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
  toggleDisabled?: boolean;
  disabled?: boolean;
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
  iconColor = 'white',
  toggleDisabled = false,
  disabled = false
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={showToggle}
      className="flex-row items-center py-4 px-5"
    >
      <View className="w-6 h-6 mr-4 items-center justify-center">
        {React.cloneElement(icon as React.ReactElement, {
          color: disabled ? '#ffffff66' : iconColor,
          width: 20,
          height: 20
        } as any)}
      </View>
      <View className="flex-1">
        <Text className={`font-int-medium text-base ${disabled ? 'text-[#ffffff66]' : textColor}`}>
          {title}
        </Text>
        {subtitle && (
          <Text className={`font-int-regular text-sm mt-1 ${disabled ? 'text-[#ffffff66]' : 'text-gray-20'}`}>
            {subtitle}
          </Text>
        )}
      </View>
      {showToggle ? (
        <ToggleSwitch
          value={toggleValue}
          onToggle={() => onToggle?.(!toggleValue)}
          disabled={toggleDisabled}
        />
      ) : showArrow ? (
        // <Text className="text-white text-lg">›</Text>
        <ArrowRightIcon color="#FFFFFF66" width={20} height={20} />
      ) : null}
    </TouchableOpacity>
  );
};

const MyProfileSettings: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'myProfileSettings'>['navigation']>();
  const { data: blackListUsers, isLoading: isLoadingBlackListUsers } = useGetBlackListUsers();
  const setUser = useUser(state => state.setUser);
  const [faceIdEnabled, setFaceIdEnabled] = useState(false);
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const [sheetType, setSheetType] = useState<'delete' | 'logout' | null>(null);
  const [isPending, toggleIsPending] = useToggle(false);
  const { logout } = useCrossmintAuth();
  const { setLogoutInProgress } = useWalletLogoutStore.getState();
const {showSuccess, showError} = useAppToast()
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
        // Delete account flow is handled in DeleteAccount screen
        navigation.navigate('DeleteAccount');
        return;
      }

      //  Start logout flag
      setLogoutInProgress(true);

      // Crossmint wallet logout
      logout();

      // Perform comprehensive logout
      const { success, errors } = await performCompleteLogout();

      if (errors.length > 0) {
        console.log('⚠️ Logout completed with some errors:', errors);
        // Don't show error to user, as we still proceed with logout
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
      showError('Logout failed. Please try again.');
    } finally {
      //  Reset logout flag AFTER navigation
      setLogoutInProgress(false);
      toggleIsPending();
    }
  }, [sheetType, handleCloseNotice, setUser, navigation, toggleIsPending, logout]);

  const handleFaceIdToggle = useCallback((value: boolean) => {
    setFaceIdEnabled(value);
    // TODO: Implement Face ID preference saving
    console.log('Face ID toggled:', value);
  }, []);

  return (
    <SafeAreaView className="flex-1" edges={['top', 'bottom', 'left', 'right']}>
      {isPending && <LoadingModal />}

      <View className='flex-row items-center justify-between px-4 py-3'>
        <IconButton onPress={handleBack} className='w-10 h-10'>
          <BackIcon width={20} height={20} />
        </IconButton>
        <Text className='text-xl font-int-bold text-white'>Settings</Text>
        <View className='w-10' />
      </View>

      <ScrollView className="flex-1">
        <View>
          <Text className="text-gray-50 text-[11px] font-int-medium uppercase tracking-widest px-5 mb-2">
            ACCOUNT
          </Text>

          <View className="bg-[#20233b] mx-4 rounded-lg overflow-hidden">
            <SettingsItem
              icon={<EditIcon width={20} height={20} color="white" />}
              title="Edit profile"
              onPress={() => navigation.navigate('EditProfile' as never)}
            />

            <View className="h-px bg-gray-700 mx-5" />
            <SettingsItem
              icon={<PaidAttensionIcon width={20} height={20} color="white" />}
              title="Paid attention"
              // onPress={() => navigation.navigate('PaidAttention' as never)}
              onPress={() => showInfoToast('Coming soon. We are working on it...')}
            />

            <View className="h-px bg-gray-700 mx-5" />
            <SettingsItem
              icon={<StatisticIcon width={20} height={20} color="white" />}
              title="Influencer Dashboard"
              onPress={() => navigation.navigate('InfluencerDashboard' as never)}
            />

            <View className="h-px bg-gray-700 mx-5" />

            <SettingsItem
              icon={<NotificationIcon width={20} height={20} color="white" />}
              title="Notifications"
              onPress={() => navigation.navigate('NotificationsSettings' as never)}
              iconColor='white'
            />

            <View className="h-px bg-gray-700 mx-5" />

            <SettingsItem
              icon={<PrivacyIcon width={20} height={20} color="white" />}
              title="Privacy"
              onPress={() => navigation.navigate('myPrivacySettings' as never)}
            />

            <View className="h-px bg-gray-700 mx-5" />

            <SettingsItem
              icon={<BellIcon width={20} height={20} />}
              title="Blacklist"
              subtitle={isLoadingBlackListUsers ? 'Loading...' : `${blackListUsers?.length ?? 0} people`}
              onPress={() => navigation.navigate('Blacklist' as never)}
            />
          </View>
        </View>

        <View className="mt-8">
          <Text className="text-gray-50 text-[11px] font-int-medium uppercase tracking-widest px-5 mb-2">
            SECURITY
          </Text>

          <View className="bg-[#20233b] mx-4 rounded-lg overflow-hidden">
            <SettingsItem
              icon={<ProfileIcon width={20} height={20} />}
              title="Face ID"
              subtitle="Quick access via face recognition"
              showToggle={true}
              toggleValue={faceIdEnabled}
              onToggle={handleFaceIdToggle}
              toggleDisabled={true}
              disabled={true}
            />

            <View className="h-px bg-gray-700 mx-5" />

            <SettingsItem
              icon={<ChangePasswordIcon width={20} height={20} />}
              title="Change password"
              onPress={() => navigation.navigate('ChangePasswordCurrent')}
            />

            <View className="h-px bg-gray-700 mx-5" />

            <SettingsItem
              icon={<LogoutIcon width={20} height={20} />}
              title="Log out"
              onPress={() => handleOpenModalNotice('logout')}
            />
          </View>
        </View>

        <View className="mt-8">
          <Text className="text-gray-50 text-[11px] font-int-medium uppercase tracking-widest px-5 mb-2">
            APP
          </Text>

          <View className="bg-[#20233b] mx-4 rounded-lg overflow-hidden">
            <SettingsItem
              icon={<LanguageIcon width={20} height={20} />}
              title="Language"
              subtitle="English"
              onPress={() => navigation.navigate('LanguageSettings' as never)}
            />

            <View className="h-px bg-gray-700 mx-5" />

            <SettingsItem
              icon={<InfoIcon width={20} height={20} />}
              title="About AlemX"
              onPress={() => navigation.navigate('AboutAlemX')}
            />

            <View className="h-px bg-gray-700 mx-5" />

            <SettingsItem
              icon={<SupportIcon width={20} height={20} />}
              title="Support"
              onPress={() => navigation.navigate('ContactForm' as never)}
            />
          </View>
        </View>

        {/* Delete Account */}
        <View className="mt-8 mb-8">
          <TouchableOpacity
            onPress={() => navigation.navigate('DeleteAccount')}
            className="flex-row items-center py-4 px-5 mx-4  bg-[#20233b] rounded-xl"
          >
            <View className="w-6 h-6 mr-4 items-center justify-center">
              <TrashIcon color="#ea580c" width={20} height={20} />
            </View>
            <Text className="font-int-medium text-base text-orange-600 flex-1">
              Delete account
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <GeneralModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title={'You\'re about to log out of your account. Are you sure?'}
        cancelText="Cancel"
        confirmText={'Log out'}
        onCancel={() => setIsVisibleNotice(false)}
        onConfirm={handleConfirm}
        confirmButtonColor={sheetType === 'delete' ? '#FF6B35' : '#FF6B35'}
      />
    </SafeAreaView>
  )

}

export default MyProfileSettings;