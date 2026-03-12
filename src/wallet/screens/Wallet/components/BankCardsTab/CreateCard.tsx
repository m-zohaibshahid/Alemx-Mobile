import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import useUser from '@app/store/user';
import BackIcon from 'assets/svgs/backArrowIcon.svg';
import CustomTextInput from 'components/CustomTextInput';
import IconButton from 'components/icon-button';
import { useCreateVirtualCard } from '../../hooks/useCreateVirtualCard';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
// Icons
import EyeIcon from 'assets/svgs/passwordShowIcon.svg';
import LockIcon from 'assets/svgs/passwordLockIcon.svg';
// import UserIcon from 'assets/svgs/user-icon.svg';

interface PasswordRequirement {
  id: string;
  text: string;
  isValid: boolean;
}
const CreateCardScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp<WalletParamList>>();
  const user = useUser(state => state.user);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const { mutate: createCard, isPending } = useCreateVirtualCard();
  const [isNewPasswordVisible, setIsNewPasswordVisible] = useState(false);
  const [isConfirmPasswordFocused, setIsConfirmPasswordFocused] = useState(false);
  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);
  // Password requirements validation
  const passwordRequirements: PasswordRequirement[] = useMemo(() => [
    {
      id: 'minLength',
      text: 'Minimum 8 characters',
      isValid: password.length >= 8
    },
    {
      id: 'maxLength',
      text: 'Maximum 36 characters',
      isValid: password.length <= 36
    },
    {
      id: 'allowedCharacters',
      text: 'Allowed characters: A–Z a–z 0–9 ! " # ; : ? & * ( ) + = / \\ , . [ ] { }',
      isValid: /^[a-zA-Z0-9!"#;:?&*()+=/\\,.[\]{}]*$/.test(password)
    }
  ], [password]);
  const getPasswordStrength = useCallback((password: string) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[a-z]/.test(password)) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    if (/[^A-Za-z0-9]/.test(password)) strength += 25;
    return Math.min(strength, 100);
  }, []);
  const passwordStrength = getPasswordStrength(password);
  const handleSubmit = useCallback(() => {
    if (!password.trim() || !confirmPassword.trim()) {
      showErrorToast('Password required');
      return;
    }

    // Validate password requirements
    if (password.length < 8) {
      showErrorToast('Password must be at least 8 characters');
      return;
    }

    if (password.length > 36) {
      showErrorToast('Password must be at most 36 characters');
      return;
    }

    if (!/^[a-zA-Z0-9!"#;:?&*()+=/\\,.[\]{}]*$/.test(password)) {
      showErrorToast('Password contains invalid characters');
      return;
    }

    if (password !== confirmPassword) {
      showErrorToast('Passwords do not match');
      return;
    }

    createCard(
      {
        nameOnCard: displayName,
        threeDSecurePassword: password,
        type: 'VIRTUAL'
      },
      {
        onSuccess: () => {
          showSuccessToast('Card created successfully');
          navigation.goBack();
        },
        onError: (err: any) => {
          console.error('❌ ~ handleSubmit ~ err:', err);
          const errorMessage = err?.response?.data?.message || 
                              err?.response?.data?.error || 
                              err?.message || 
                              'Something went wrong';
          showErrorToast(errorMessage);
        }
      }
    );
  }, [password, confirmPassword, displayName, createCard, navigation]);


  const isUpdateDisabled = !password.trim() || !confirmPassword.trim();

  // Get user's display name
  const displayName = user?.username || user?.nickname || 'Alex Skidanov';

  return (
    <SafeAreaView className="flex-1 bg-[#191B2A]" edges={['bottom', 'left', 'right']}>
      {/* Loader at top */}
      <View className='flex-row items-center justify-between px-4 py-3 mt-1'>
        <IconButton onPress={handleBack} className='w-10 h-10' disabled={isPending}>
          <BackIcon width={20} height={20} />
        </IconButton>
        <Text className='text-lg font-semibold text-[#E94057] text-[34px]'>alemx</Text>
        <View className='w-10' />
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Title */}
          <View className="mt-8 mb-8">
            <Text className="font-inter text-wrap text-[16px] text-gray-400 text-center px-6">
              Set your 3D secure password
            </Text>
          </View>

          {/* User Name Display */}
          <View className="flex-row items-center justify-center mb-8 px-4 py-3">
            {/* <UserIcon width={20} height={20} color="#9CA3AF" /> */}
            <Text className="font-inter text-[16px] text-gray-300 ml-3">
              {displayName}
            </Text>
          </View>

          {/* Enter Password Input */}
          <View
            // className={passwordStrength >= 100 ? "mb-8 " : "mb-4" }
            className={`rounded-lg border focus:border-blue-500 ${passwordStrength >= 100 ? "mb-8" : "mb-4"}`} >
            <CustomTextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Enter new password"
              secureTextEntry={!isNewPasswordVisible}
              leftIcon={<LockIcon width={20} height={20} color="#717171" />}
              rightIcon={
                <IconButton onPress={() => setIsNewPasswordVisible(!isNewPasswordVisible)}>
                  <EyeIcon width={20} height={20} color="#717171" />
                </IconButton>
              }
            />
          </View>

          {/* Password requirements */}
          {password.length > 0 && !confirmPassword && (
            <View className="mb-6">
              <Text className="font-inter text-base font-bold text-white mb-3">
                To create password use:
              </Text>
              {passwordRequirements.map((requirement) => (
                <View key={requirement.id} className="flex-row items-center mb-2">
                  <View
                    className={`w-5 h-5 rounded-full mr-3 items-center justify-center ${
                      requirement.isValid ? 'bg-green-500' : 'bg-gray-600'
                    }`}
                  >
                    {requirement.isValid && (
                      <Text className="text-white text-xs font-bold">✓</Text>
                    )}
                  </View>
                  <Text 
                    className={`font-inter text-sm font-normal ${
                      requirement.isValid ? 'text-gray-300' : 'text-gray-400'
                    }`}
                  >
                    {requirement.text}
                  </Text>
                </View>
              ))}
            </View>
          )}
          {/* Confirm Password Input */}
          <View className="mb-8">
            <CustomTextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm new password"
              secureTextEntry={!isConfirmPasswordVisible}
              leftIcon={<LockIcon width={20} height={20} color="#717171" />}
              rightIcon={
                <IconButton onPress={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}>
                  <EyeIcon width={20} height={20} color="#717171" />
                </IconButton>
              }
              containerStyle={{
                borderColor:
                  confirmPassword.length > 0 && password !== confirmPassword // 🔴 added condition
                    ? "#EF4444" // show red border when error (passwords don't match)
                    : isConfirmPasswordFocused
                      ? "#3B82F6" // Blue when focused
                      : confirmPassword.length > 0
                        ? password === confirmPassword
                          ? "#3B82F6" // ✅ Blue when passwords match
                          : "#EF4444" // ❌ Red when passwords don't match
                        : "#3A3C4A", // Default gray
              }}
              onFocus={() => setIsConfirmPasswordFocused(true)}
              onBlur={() => setIsConfirmPasswordFocused(false)}
            />
          </View>
          <TouchableOpacity
            className={`rounded-xl h-14 justify-center items-center mb-6 ${isUpdateDisabled || isPending
              ? 'bg-gray-600'
              : 'bg-red-8'
              }`}
            onPress={handleSubmit}
            activeOpacity={0.8}
            disabled={isUpdateDisabled || isPending}
          >
            {isPending ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text className={`font-inter text-base font-semibold ${isUpdateDisabled ? 'text-gray-300' : 'text-white'
                }`}>
                Set 3D Secure Password
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default CreateCardScreen;