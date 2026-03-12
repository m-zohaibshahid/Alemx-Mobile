import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import OTPOldEmailScreen from 'navigation/screens/otp-old-email';
import OTPNewEmailScreen from 'navigation/screens/otp-new-email';
import AddNewEmailScreen from 'navigation/screens/add-new-email';
import type { ChangeEmailStackParamList } from 'types/navigation';


const Stack = createNativeStackNavigator<ChangeEmailStackParamList>();

function ChangeEmailStack() {
  return (
    <Stack.Navigator
      initialRouteName='OldEmailOTP'
      screenOptions={{
        headerShown: false,
        animation: 'none'
      }}
    >
      <Stack.Screen
        name='OldEmailOTP'
        component={OTPOldEmailScreen}
      />
      <Stack.Screen
        name='AddNewEmail'
        component={AddNewEmailScreen}
      />
      <Stack.Screen
        name='NewEmailOTP'
        component={OTPNewEmailScreen}
      />
    </Stack.Navigator>
  );
}

export default ChangeEmailStack;
