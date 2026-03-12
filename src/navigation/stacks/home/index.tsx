import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeHeader from 'components/home-header';
import HomeScreen from 'navigation/screens/home';
import CommentActionsScreen from 'navigation/screens/comment-actions';
import MyProfileStack from 'navigation/stacks/my-profile';
import PublicProfileStack from 'navigation/stacks/public-profile';
import type { HomeStackParamList } from 'types/navigation';
import FullInstagramStories from 'navigation/screens/home/FullInstagramStories';
// import PostDetailsScreen from 'navigation/screens/post-details';
// import PostDetailsScreenHeader from 'navigation/screens/post-details/screen-header';


const Stack = createNativeStackNavigator<HomeStackParamList>();

function HomeStack() {
  return (
    <Stack.Navigator
      initialRouteName='Home'
      screenOptions={{
        animation: 'none'
      }}>
      <Stack.Screen
        name='Home'
        component={HomeScreen}
        options={{
          header: () => <HomeHeader />,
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
      <Stack.Screen
        name='MyProfile'
        component={MyProfileStack}
        options={{
          headerShown: false,
          animation: 'none'
        }}
      />
      <Stack.Screen
        name='PublicProfile'
        component={PublicProfileStack}
        options={{
          headerShown: false,
          animation: 'none'
        }}
      />
      {/* <Stack.Screen
        name='PostDetails'
        component={PostDetailsScreen}
        options={{
          header: () => <PostDetailsScreenHeader />,
        }}
      /> */}
    </Stack.Navigator>
  );
}

export default HomeStack;
