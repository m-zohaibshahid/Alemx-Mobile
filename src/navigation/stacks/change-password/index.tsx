import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ChangePasswordScreen from 'navigation/screens/change-password';
import OTPChangePasswordScreen from 'navigation/screens/otp-change-password';
import type { ChangePasswordStackParamList } from 'types/navigation';
import ForgotPasswordScreen from 'navigation/screens/forgot-password';

const Stack = createNativeStackNavigator<ChangePasswordStackParamList>();

function ChangePasswordStack() {
  return (
    <Stack.Navigator
      initialRouteName="Password"
      screenOptions={{
        headerShown: false,
        animation: 'none'
      }}>
      <Stack.Screen name="Password" component={ChangePasswordScreen} />
      <Stack.Screen name="OTP" component={OTPChangePasswordScreen} />
      {/* @ts-ignore */}
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}

export default ChangePasswordStack;
