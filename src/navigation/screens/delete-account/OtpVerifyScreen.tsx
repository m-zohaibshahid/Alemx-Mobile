import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import useUser from 'store/user';

interface OtpVerifyScreenProps {
  otp: string[];
  hasResentCode: boolean;
  onChangeDigit: (value: string, index: number) => void;
  onKeyPressDigit: (key: string, index: number) => void;
  onResend: () => void;
}

const OtpVerifyScreen: React.FC<OtpVerifyScreenProps> = ({ 
  otp, 
  hasResentCode, 
  onChangeDigit, 
  onKeyPressDigit, 
  onResend 
}) => {
  const inputRefs = useRef<TextInput[]>([]);
  const user = useUser(state => state.user);

  return (
    <View className="flex-1 px-6">
      {/* Instruction Text */}
      <View className="mt-8 mb-8 px-6">
        <Text className="font-inter text-base font-normal text-gray-400 text-center">
          Enter the 4-digit code we sent to
        </Text>
        <Text className="font-inter text-base font-medium text-gray-100 text-center mt-2">
          {user?.email || 'your email'}
        </Text>
      </View>

      {/* OTP Input Fields */}
      <View className="flex-row justify-center space-x-4 mb-8 gap-2">
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={(ref) => {
              if (ref) inputRefs.current[index] = ref;
            }}
            value={digit}
            onChangeText={(value) => onChangeDigit(value, index)}
            onKeyPress={({ nativeEvent }) => onKeyPressDigit(nativeEvent.key, index)}
            keyboardType="numeric"
            maxLength={1}
            className="w-16 h-16 bg-dark-blue-2 border border-gray-600 rounded-lg text-center text-white text-xl font-semibold"
            style={{
              backgroundColor: '#2A2B3A',
              borderColor: digit ? '#3A3C4A' : '#2968c2',
              borderWidth: 1,
              borderRadius: 20,
              width: 64,
              height: 64,
              textAlign: 'center',
              color: '#FFFFFF',
              fontSize: 20,
              fontFamily: 'Inter-SemiBold',
            }}
          />
        ))}
      </View>

      {/* Resend Code Link */}
      <TouchableOpacity onPress={onResend} className="mb-8">
        <Text className="font-inter font-[16px] leading-6 text-gray-300 text-center">
          {hasResentCode 
            ? "Still didn't receive the code? Try checking your spam folder. "
            : "Didn't receive the code? "
          }
          <Text className="text-red font-medium">Send again</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default OtpVerifyScreen;
