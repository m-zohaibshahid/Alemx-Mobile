import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from 'navigation/screens/login';
import AddStoryScreen from 'navigation/screens/add-story';
import AddPostScreen from 'navigation/screens/add-post';
import SignUpScreen from 'navigation/screens/sign-up';
import WelcomeScreen from 'navigation/screens/welcome';
import OTPRegisterScreen from 'navigation/screens/otp-register';
import ResetPasswordScreen from 'navigation/screens/reset-password';
import OTPResetPasswordScreen from 'navigation/screens/otp-reset-password';
import CheckResetPasswordScreen from 'navigation/screens/check-reset-password';
import TermsAndConditionsScreen from 'navigation/screens/terms-and-conditions';
import PrivacyPolicyScreen from 'navigation/screens/privacy-policy';
import type { AuthStackParamList } from 'types/navigation';
import MyProfileScreen from 'navigation/screens/my-profile';
import EditProfileScreen from 'navigation/screens/edit-profile';

const Stack = createNativeStackNavigator<AuthStackParamList>();

function AuthStack() {
  return (
    <Stack.Navigator
      initialRouteName="Welcome"
      screenOptions={{
        headerShown: false,
        animation: 'none'
      }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="OTP" component={OTPRegisterScreen} />
      <Stack.Screen
        name="CheckResetPassword"
        component={CheckResetPasswordScreen}
      />
      <Stack.Screen
        name="OTPResetPassword"
        component={OTPResetPasswordScreen}
      />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
      <Stack.Screen
        name="TermsAndConditions"
        component={TermsAndConditionsScreen}
      />
      <Stack.Screen
        name="PrivacyPolicy"
        component={PrivacyPolicyScreen}
      />
    </Stack.Navigator>
  );
}

export default AuthStack;
