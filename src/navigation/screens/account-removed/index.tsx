import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, CommonActions } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';
import useUser from 'store/user';
import { useRestoreAccount } from 'services/user/use-change-password';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { performCompleteLogout, resetZustandStores } from 'lib/utils/logout';
import LoadingModal from 'components/modals/loading';

const AccountRemoved: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'AccountRemoved'>['navigation']>();
  const setUser = useUser(state => state.setUser);
  const restoreAccountMutation = useRestoreAccount();
  const [isRestoring, setIsRestoring] = useState(false);

  const handleLogOut = async () => {
    console.log('🔄 Starting logout from account removed screen...');
    
    try {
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
      const parentNav = navigation.getParent();
      console.log('Parent nav available for logout:', !!parentNav);
      
      if (parentNav) {
        console.log('Using parent navigation for logout...');
        parentNav.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'AuthStack' }]
          })
        );
      } else {
        console.log('Using direct navigation for logout...');
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'AuthStack' }]
          })
        );
      }

      console.log('✅ Logout completed successfully');
      
    } catch (error) {
      console.error('❌ Logout error:', error);
      showErrorToast('Logout failed. Please try again.');
    }
  };

  const handleRestoreAccount = async () => {
    try {
      setIsRestoring(true);
      const response = await restoreAccountMutation.mutateAsync();
      if (response.success) {
        showSuccessToast('Account restored successfully!');
        
        // Use the same working navigation logic as test function
        console.log('Restore success - attempting navigation...');
        try {
          const parentNav = navigation.getParent();
          console.log('Parent nav available:', !!parentNav);
          
          if (parentNav) {
            console.log('Using parent navigation for restore...');
            parentNav.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: 'BottomTabs' }]
              })
            );
          } else {
            console.log('Using direct navigation for restore...');
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: 'BottomTabs' }]
              })
            );
          }
        } catch (error) {
          console.error('Restore navigation error:', error);
        }
      } else {
        showErrorToast('Failed to restore account. Please try again.');
      }
    } catch (error: any) {
      console.error('Restore account error:', error);
      
      const errorMessage = error?.response?.data?.error || error?.message;
      
      switch (errorMessage) {
        case 'RestoreWindowExpired':
          showErrorToast('Restore window has expired. Your account cannot be restored.');
          break;
        case 'RestoreWindowUnknown':
          showErrorToast('Unable to determine restore eligibility. Please contact support.');
          break;
        case 'UserNotFound':
          showErrorToast('User not found. Please contact support.');
          break;
        case 'CouldNotRestoreAccount':
          showErrorToast('Unable to restore account. Please try again or contact support.');
          break;
        default:
          showErrorToast('Failed to restore account. Please try again.');
      }
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#191B2A]" edges={['bottom', 'left', 'right']}>
      {(isRestoring || restoreAccountMutation.isPending) && <LoadingModal />}
      
      <View className="flex-1 px-5 pt-16">
        <View className="flex-1 justify-center pt-20 px-4">
        <Text className="text-white text-3xl font-bold text-center mb-6">
          Account removed
        </Text>

        <Text className="text-white text-base leading-6 text-center mb-4">
          Your account deletion request has been successfully processed, and your account is now deactivated.
        </Text>

        <Text className="text-white text-base leading-6 text-center mb-12">
          You can restore your account within 180 days (until January 1, 2025). After this date, all your data will be permanently deleted.
        </Text>
        </View>
        <View className="flex-1 justify-end pb-8">
          <TouchableOpacity
            onPress={handleLogOut}
            className="bg-[#D6334E] rounded-2xl py-4 px-6 mb-4"
          >
            <Text className="text-white text-lg font-semibold text-center">
              Log Out
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleRestoreAccount}
            disabled={isRestoring || restoreAccountMutation.isPending}
            className={`rounded-2xl py-4 px-6 ${
              isRestoring || restoreAccountMutation.isPending 
                ? 'bg-gray-600' 
                : 'bg-gray-800'
            }`}
          >
            <Text className="text-white text-lg font-semibold text-center">
              {isRestoring || restoreAccountMutation.isPending 
                ? 'Restoring...' 
                : 'Restore Account'
              }
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default AccountRemoved;
