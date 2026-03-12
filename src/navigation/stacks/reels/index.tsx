import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ReelsScreen from 'navigation/screens/reels';
import MyReelsScreen from 'navigation/screens/my-reels';
import type { ReelsStackParamList } from 'types/navigation';
import ReelViewScreen from 'navigation/screens/reel-view';
import ReelsSettings from 'navigation/screens/reels-settings';
import CommentActionsScreen from 'navigation/screens/comment-actions';

const Stack = createNativeStackNavigator<ReelsStackParamList>();

function ReelsStackContent() {
  return (
    <Stack.Navigator
      initialRouteName='Reels'
      screenOptions={{
        headerShown: false,
        animation: 'none'
      }}>
      <Stack.Screen
        name='Reels'
        component={ReelsScreen}
        options={{
          animation: 'none'
        }}
      />
      <Stack.Screen
        name='MyReels'
        component={MyReelsScreen}
        options={{
          animation: 'none'
        }}
      />
      <Stack.Screen
        name='ReelView'
        component={ReelViewScreen}
        options={{
          animation: 'none'
        }}
      />
      <Stack.Screen
        name='ReelsSettings'
        component={ReelsSettings}
        options={{
          animation: 'none'
        }}
      />
      <Stack.Screen
        name='CommentActions'
        component={CommentActionsScreen}
        options={{
          headerShown: false,
          presentation: 'modal',
          animation: 'none'
        }}
      />
    </Stack.Navigator>
  );
}

function ReelsStack() {
  // Keep stack mounted to prevent splash screen during tab switches
  console.log('[ReelsStack] Rendering stack content');
  return <ReelsStackContent />;
}

export default ReelsStack;
