import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import CustomTextInput from 'components/CustomTextInput';
import IconButton from 'components/icon-button';
import LoadingModal from 'components/modals/loading';
import useUser from 'store/user';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';

// Icons
import EyeIcon from 'assets/svgs/passwordShowIcon.svg';
import OffEyeIcon from 'assets/svgs/off-eye.svg';
import LockIcon from 'assets/svgs/passwordLockIcon.svg';
import { useGetOTP } from 'services/user/use-change-password';
import useCheckCurrentPassword from 'services/user/use-check-current-password';

const ChangePasswordCurrentScreen: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'ChangePasswordCurrent'>['navigation']>();
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Get current user data
  const user = useUser(state => state.user);
  
  // API hooks
  const getForgotPasswordOTPMutation = useGetOTP();
  const checkCurrentPasswordMutation = useCheckCurrentPassword();

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleContinue = useCallback(async () => {
    if (!password.trim()) {
      showErrorToast('Please enter your current password');
      return;
    }

    setIsLoading(true);
    
    try {
     
      const verifyPasswordResult = await checkCurrentPasswordMutation.mutateAsync(password);

      if(verifyPasswordResult.success){
        // If password is correct, get OTP
        const otpResult = await getForgotPasswordOTPMutation.mutateAsync({
          identity: user?.email!
        });    
        showSuccessToast('Password verified successfully!');
        if (otpResult.success) {
          showSuccessToast('OTP sent successfully!');     
        } 
        navigation.navigate('ChangePasswordOTP', {
          user_id: user?.user_id!,
          identity: user?.email!,
          current_password: password
        });
      }else{
        showErrorToast('Failed to verify password. Please try again.');
      }

    } catch (error: any) {
      console.error('Error verifying current password:', error);
      
      // Handle different types of errors
      let errorMessage = 'Invalid password. Please try again.';
     
      showErrorToast(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [password, navigation, checkCurrentPasswordMutation, getForgotPasswordOTPMutation, user]);

  const isContinueDisabled = !password.trim();

  return (
    <View className='flex-1 bg-dark-blue'>
      {isLoading && <LoadingModal />}
      <ScreenHeader
        title="Change Password"
        customHandle={handleBack}
        rightElement={<View className="w-10" />}
        textStyles="text-lg font-bold"
      />

      <View className="flex-1 px-6">
        {/* Instruction Text */}
        <View className="mt-8 mb-8">
          <Text className="font-inter text-wrap text-[16px] text-gray-500 text-center px-6">
            Enter your current password to continue
          </Text>
        </View>

        {/* Password Input */}
        <View className="mb-8 border focus:border-blue-500 rounded-2xl">
          <CustomTextInput
            value={password}
            onChangeText={setPassword}
           
            placeholder="Enter your password"
            secureTextEntry={!isPasswordVisible}
            leftIcon={<LockIcon width={20} height={20} color="#FFFFFF" />}
            rightIcon={
              <IconButton onPress={() => setIsPasswordVisible(!isPasswordVisible)}>
                {isPasswordVisible ? (
                  <OffEyeIcon width={20} height={20} color="#FFFFFF" />
                ) : (
                  <EyeIcon width={20} height={20} color="#FFFFFF" />
                )}
              </IconButton>
            }
          />
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          className={`rounded-xl h-14 justify-center items-center ${
            isContinueDisabled 
              ? 'bg-[#FFFFFF0D]' 
              : 'bg-red'
          }`}
          onPress={handleContinue}
          disabled={isContinueDisabled}
          activeOpacity={0.8}
        >
          <Text className={`font-inter text-base font-semibold ${
            isContinueDisabled ? 'text-gray-400' : 'text-white'
          }`}>
            Continue
          </Text>
        </TouchableOpacity>
      </View>
        </View>
  );
};

export default ChangePasswordCurrentScreen;
