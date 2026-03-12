import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MyPublishScreen from 'navigation/screens/publish-story/my-publish-story';
import FriendsStoryScreen from 'navigation/screens/publish-story/friends-story';
import HiddenFriendsScreen from 'navigation/screens/publish-story/hidden-friends-story';
import ReplyStoryScreen from 'navigation/screens/publish-story/reply-story';
import ShareStoryScreen from 'navigation/screens/publish-story/share-story';
import RepostStoryScreen from 'navigation/screens/publish-story/repost-story';
import StorySettingScreen from 'navigation/screens/publish-story/story-setting';
import ViewStoryScreen from 'navigation/screens/publish-story/view-story';

import type { StoryStackParamList } from 'types/navigation';
import StatusStoryScreen from 'navigation/screens/publish-story/status-story';
import StoryStatsScreen from 'navigation/screens/publish-story/story-stats-screen';
import AddPeopleScreen from 'navigation/screens/publish-story/add-people-screen';
import CommentActionsScreen from 'navigation/screens/comment-actions';


const Stack = createNativeStackNavigator<StoryStackParamList>();

function StoryStack() {
  return (
    <Stack.Navigator
      // initialRouteName="MyPublish"
      screenOptions={{ 
        headerShown: false,
        animation: 'none'
      }}
    >
      <Stack.Screen name="MyPublish" component={MyPublishScreen} />
      <Stack.Screen name="FriendsStory" component={FriendsStoryScreen} />
      <Stack.Screen name="HiddenFriends" component={HiddenFriendsScreen} />
      <Stack.Screen name="ReplyStory" component={ReplyStoryScreen} />
      <Stack.Screen name="ShareStory" component={ShareStoryScreen} />
      <Stack.Screen name="RepostStory" component={RepostStoryScreen} />
      <Stack.Screen name="StorySetting" component={StorySettingScreen} />
      <Stack.Screen name="ViewStory" component={ViewStoryScreen} />
      <Stack.Screen name="StatusStory" component={StatusStoryScreen} />
      <Stack.Screen name="StoryStatsScreen" component={StoryStatsScreen} />
      <Stack.Screen name="AddPeopleScreen" component={AddPeopleScreen} />
      <Stack.Screen 
        name="CommentActions" 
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

export default StoryStack;
