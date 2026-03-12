import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ScreenHeader from 'components/screen-header';
import GalleryScreen from 'navigation/screens/gallery';
import PublicProfileScreen from 'navigation/screens/public-profile';
import PublicFollowersScreen from 'navigation/screens/common-followers-followings/PublicFollowersWrapper';
import PublicFollowingsScreen from 'navigation/screens/common-followers-followings/PublicFollowingsWrapper';
import CommentActionsScreen from 'navigation/screens/comment-actions';
import type { PublicProfileStackParamList } from 'types/navigation';


const Stack = createNativeStackNavigator<PublicProfileStackParamList>();

function PublicProfileStack() {
  return (
    <Stack.Navigator 
      initialRouteName='Profile'
      screenOptions={{
        animation: 'none'
      }}>
      <Stack.Screen
        name='Profile'
        component={PublicProfileScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name='Followings'
        component={PublicFollowingsScreen}
        options={{
          header: () => <ScreenHeader title='Followings' />
        }}
      />
      <Stack.Screen
        name='Followers'
        component={PublicFollowersScreen}
        options={{
          header: () => <ScreenHeader title='Followers' />
        }}
      />
      <Stack.Screen
        name='ImageGallery'
        component={GalleryScreen}
        options={{
          headerShown: false,
          animation: 'none',
          gestureEnabled: false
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

export default PublicProfileStack;
