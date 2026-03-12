import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ChatsScreen from 'navigation/screens/chats';
import NewMessageScreen from 'navigation/screens/new-message';
import NewGroupDetailsScreen from 'navigation/screens/new-group-details';
import AutoDeleteOptionsScreen from 'navigation/screens/auto-delete-options';
import PhotoPickerOptionsScreen from 'navigation/screens/photo-picker-options';
import type { ChatsStackParamList } from 'types/navigation';

const Stack = createNativeStackNavigator<ChatsStackParamList>();

function ChatsStackContent() {
  return (
    <Stack.Navigator
      initialRouteName='Chats'
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name='Chats' component={ChatsScreen} />
      <Stack.Screen
        name='NewMessage'
        component={NewMessageScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom'
        }}
      />
      <Stack.Screen
        name='NewGroupDetails'
        component={NewGroupDetailsScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom'
        }}
      />
      <Stack.Screen
        name='AutoDeleteOptions'
        component={AutoDeleteOptionsScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom'
        }}
      />
      <Stack.Screen
        name='PhotoPickerOptions'
        component={PhotoPickerOptionsScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom'
        }}
      />
    </Stack.Navigator>
  );
}

function ChatsStack() {
  return (
    // <CrossmintProviders>
    //   <WalletSetup>
        <ChatsStackContent />
    //   </WalletSetup>
    // </CrossmintProviders>
  );
}

export default ChatsStack;

