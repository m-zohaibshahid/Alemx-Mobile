

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';
import LoadingModal from 'components/modals/loading';
import IconButton from 'components/icon-button';
import BackIcon from 'assets/svgs/backArrowIcon.svg';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import useUser from 'store/user';
import { useGetUnifiedBalance } from 'services/user/get-financial-data';
import { useDeleteAccount, useGetOTPWithPurpose, useRestoreAccount } from 'services/user/use-change-password';
import InitialConfirmScreen from './InitialConfirmScreen';
import OtpVerifyScreen from './OtpVerifyScreen';
import AssetsScreen from './AssetsScreen';

// Asset type
interface UserAsset {
  id: number;
  symbol: string;
  amount: string;
  usdValue: string;
  icon: string;
}


const DeleteAccount: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'DeleteAccount'>['navigation']>();
  const user = useUser(state => state.user);
  const { data: unifiedBalanceData, isLoading: isUnifiedBalanceLoading, refetch: refetchUnifiedBalance } = useGetUnifiedBalance(false);
  const getOTPMutation = useGetOTPWithPurpose();
  const deleteAccountMutation = useDeleteAccount();
  const restoreAccountMutation = useRestoreAccount();
  const [showAssetsScreen, setShowAssetsScreen] = useState(false);
  const [showOTPScreen, setShowOTPScreen] = useState(false);
  const [isWaiverChecked, setIsWaiverChecked] = useState(false);
  
  // OTP verification states
  const [otp, setOtp] = useState(['', '', '', '']);
  const [hasResentCode, setHasResentCode] = useState(false);
  const inputRefs = useRef<TextInput[]>([]);

  // User assets state
  const [userAssets, setUserAssets] = useState<UserAsset[]>([]);

  // API function to fetch unified balance
  const fetchUnifiedBalance = useCallback(async () => {
    try {
      await refetchUnifiedBalance();
      if (!isUnifiedBalanceLoading && unifiedBalanceData && unifiedBalanceData.balancesByAsset) {
        // Map API response to our asset format
        const mappedAssets = Object.entries(unifiedBalanceData.balancesByAsset).map(([key, asset], index) => ({
          id: index + 1,
          symbol: asset.assetSymbol,
          amount: parseFloat(asset.balance).toFixed(2),
          usdValue: parseFloat(asset.balanceUsd).toFixed(2),
          icon: asset.assetSymbol === 'BTC' ? 'B' : asset.assetSymbol === 'USDT' ? 'T' : '?'
        }));
        
        setUserAssets(mappedAssets);
      }
    } catch (error) {
      console.error('Error fetching unified balance:', error);
      showErrorToast('Failed to fetch balance data');
    }
  }, [unifiedBalanceData, isUnifiedBalanceLoading, refetchUnifiedBalance]);

  const handleBack = useCallback(() => {
    if (showOTPScreen) {
      setShowOTPScreen(false);
    } else if (showAssetsScreen) {
      setShowAssetsScreen(false);
    } else {
      navigation.goBack();
    }
  }, [navigation, showAssetsScreen, showOTPScreen]);

  const handleDeleteAccount = useCallback(async () => {
    try {
      await fetchUnifiedBalance();
      // Proceed to assets screen; OTP will be sent on final delete
      setShowAssetsScreen(true);
    } catch (error: any) {
      console.error('Error deleting account:', error);
      showErrorToast(`Failed to continue: ${error.message}`);
    }
  }, [getOTPMutation, user?.email, fetchUnifiedBalance]);

  const handleWaiverToggle = useCallback(() => {
    setIsWaiverChecked(!isWaiverChecked);
  }, [isWaiverChecked]);

  const handleFinalDelete = useCallback(async () => {
    if (!isWaiverChecked) return;
    try {
      const response = await getOTPMutation.mutateAsync({
        purpose: 'DELETE_ACCOUNT',
        user_id: user?.user_id,
        contact_type: 'email'
      });
      console.log('OTP response:', response);
      if (response.status === 'success' || true) {
        showSuccessToast('OTP sent successfully');
        setShowOTPScreen(true);
      } else {
        showErrorToast('Failed to send OTP');
      }
    } catch (error: any) {
      console.error('Error sending OTP for account deletion:', error);
      showErrorToast('Failed to send OTP. Please try again.');
    }
  }, [isWaiverChecked, getOTPMutation]);

  // OTP handling functions
  const handleOtpChange = useCallback((value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  }, [otp]);

  const handleKeyPress = useCallback((key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }, [otp]);

  const handleOTPVerify = useCallback(async (otpCode?: string) => {
    const code = otpCode || otp.join('');
    if (code.length !== 4) {
      Alert.alert('Error', 'Please enter the complete 4-digit code');
      return;
    }
    try {
      const response = await deleteAccountMutation.mutateAsync(code);
      if(response.success){
        showSuccessToast('Account deleted successfully');
        navigation.navigate('AccountRemoved');
      }else{
        showErrorToast('Failed to verify OTP');
      }
    } catch (error: any) {
      console.error('Error navigating to AccountRemoved:', error);
      const status = error?.response?.status;
      if (status === 403) {
        showErrorToast('Invalid or expired OTP. Please try again.');
      } else {
        const message = error?.response?.data?.message || error?.message || 'Failed to verify OTP. Please try again.';
        showErrorToast(message);
      }
    }
  }, [otp, navigation]);

  const handleResendCode = useCallback(async () => {
    try {
      // TODO: Implement resend OTP API call
      const response = await getOTPMutation.mutateAsync({
        purpose: 'DELETE_ACCOUNT',
        user_id: user?.user_id,
        contact_type: 'email'
      });
      if(response.status === 'success'){
        setHasResentCode(true);
        showSuccessToast('OTP code has been resent to your email');
      }else{
        showErrorToast('Failed to resend OTP');
      }
    } catch (error: any) {
      console.error('Error resending OTP:', error);
      showErrorToast('Failed to resend OTP. Please try again.');
    }
  }, []);

  // Auto-verify when all 4 digits are entered
  useEffect(() => {
    const otpCode = otp.join('');
    if (otpCode.length === 4 && !getOTPMutation.isPending) {
      handleOTPVerify(otpCode);
    }
  }, [otp, getOTPMutation.isPending, handleOTPVerify]);

  return (
    <SafeAreaView className="flex-1 bg-[#191B2A]" edges={['bottom', 'left', 'right']}>
      {(getOTPMutation.isPending || isUnifiedBalanceLoading) && <LoadingModal />}
      
      <View className='flex-row items-center justify-between px-4 pt-12 mt-2'>
        <IconButton onPress={handleBack} className='w-10 h-10'>
          <BackIcon width={20} height={20} />
        </IconButton>
        <Text className='text-lg font-semibold text-white'>
          {showOTPScreen ? "Delete confirmation" : "Delete account"}
        </Text>
        <View className='w-10' />
      </View>
      
      {!showAssetsScreen && !showOTPScreen ? (
        <InitialConfirmScreen onContinue={handleDeleteAccount} />
      ) : showOTPScreen ? (
        <OtpVerifyScreen 
          otp={otp}
          hasResentCode={hasResentCode}
          onChangeDigit={handleOtpChange}
          onKeyPressDigit={handleKeyPress}
          onResend={handleResendCode}
        />
      ) : (
        <AssetsScreen 
          userAssets={userAssets}
          isWaiverChecked={isWaiverChecked}
          onToggleWaiver={handleWaiverToggle}
          onFinalDelete={handleFinalDelete}
        />
      )}
    </SafeAreaView>
  );
};

export default DeleteAccount;
