import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import type { ContactSupportStackParamList } from 'types/navigation';
import ContactSupportScreen from 'navigation/screens/contact-support';
import FAQScreen from 'navigation/screens/faq';
import ContactFormScreen from 'navigation/screens/contact-form';

const Stack = createNativeStackNavigator<ContactSupportStackParamList>();

function ContactSupportStack() {
  return (
    <Stack.Navigator
      initialRouteName='ContactSupport'
      screenOptions={{
        headerShown: false,
        animation: 'none'
      }}>
      <Stack.Screen name='ContactSupport' component={ContactSupportScreen} />
      <Stack.Screen name='FAQ' component={FAQScreen} />
      <Stack.Screen name='ContactForm' component={ContactFormScreen} />
    </Stack.Navigator>
  );
}

export default ContactSupportStack;
