import React, { useMemo, useState, useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import axios, { AxiosError } from 'axios';

import {
  getFCMToken,
  listenForegroundNotifications,
  requestNotificationPermission,
  listenForTokenRefresh,
  handleBackgroundNotifications,
  setupNotificationHandlers
} from 'lib/utils/fcm-messaging';
import useUser from 'store/user';
import { COLORS } from 'lib/colors';
import AuthStack from 'navigation/stacks/auth';
import BottomTabs from 'navigation/bottom-tabs';
import StoriesScreen from 'navigation/screens/stories';
import GalleryScreen from 'navigation/screens/gallery';
import AddPostScreen from 'navigation/screens/add-post';
import PostPublishingScreen from 'navigation/screens/post-publishing';
import MyProfileStack from 'navigation/stacks/my-profile';
import FillProfileScreen from 'navigation/screens/fill-profile';
import UsersSearchScreen from 'navigation/screens/users-search';
import PublicProfileStack from 'navigation/stacks/public-profile';
import WatchAndEarnScreen from 'navigation/screens/watch-and-earn';
import NotificationsScreen from 'navigation/screens/notifications';
import { ACCOUNT_STATUS_DATA } from 'lib/constants/account-status';
import { sendFcmToken } from 'services/notification/send-fcm-token';
import { storeFCMToken } from 'lib/utils/fcm-token-manager';
import type { RootStackParamList } from 'types/navigation';
import { useChatSync } from 'hooks/useChatSync';
import { usePresence } from 'hooks/usePresence';
import AddStoryScreen from 'navigation/screens/add-story';
import PreviewStoryScreen from 'navigation/screens/preview-story';
import PostScreen from 'navigation/screens/post';
import AddAdvScreen from 'navigation/screens/add-adv';
import AdCampaignsScreen from 'navigation/screens/ad-campaigns';
import PreviewCompanyScreen from 'navigation/screens/preview-company';
import RefundCompanyScreen from 'navigation/screens/refund-company';
import ChoosePublicationScreen from 'navigation/screens/choose-publication';
import EditAdvScreen from 'navigation/screens/edit-adv';
import EditPostScreen from 'navigation/screens/edit-post';
import BlockAccessStory from 'navigation/screens/block-access-story';
import AddLocationScreen from 'navigation/screens/add-location';
import AddReelScreen from 'navigation/screens/add-reel';
import LocationReelsScreen from 'navigation/screens/location-reels';
import PreviewPublishReelsScreen from 'navigation/screens/preview-publish-reels';
import BalanceDetailScreen from 'navigation/screens/wallet';
import EarningHistoryScreen from 'navigation/screens/earning-history';
import MyReelsScreen from 'navigation/screens/my-reels';
import StatsReelScreen from 'navigation/screens/stats-reel';
import EditReelScreen from 'navigation/screens/edit-reel';
import SelectDraftScreen from 'navigation/screens/select-draft';
import CaptionReelScreen from 'navigation/screens/caption-reel';
import PostStatisticsScreen from 'navigation/screens/post-statistics';
import PostStatsTabs from 'navigation/screens/post-statistics/PostStatsTabs';
import PostsPrivacyScreen from 'navigation/screens/my-privacy-settings/posts-privacy';
import PrivacySettingDetailScreen from 'navigation/screens/privacy-setting-detail';
import AddPeopleScreen from 'navigation/screens/add-people';
import AddSelectedFriendsScreen from 'navigation/screens/add-selected-friends';
import NotFoundScreen from 'navigation/screens/not-found';
import StoryStatsScreen from 'navigation/screens/story-stats';
import ReportScreen from 'navigation/screens/report-profile';
import ReportDetailsScreen from 'navigation/screens/report-details';
import StoryStack from 'navigation/stacks/story';
import ChooseTokenScreen from 'navigation/screens/choose-token';
import StoryRepost from 'navigation/screens/story-repost';
import useAppConfig from 'store/useAppConfig';
import { getAppConfigs } from 'services/user';
import { BASE_URL } from '@env';
import { UserConfig } from 'services/user/config';
import client from 'lib/utils/client';
import { Alert } from 'react-native';
import StoryGallerySelector from 'navigation/screens/story-gallary';
import { WalletCommingSoon } from 'wallet/screens/WalletComingSoon';
import CommentActionsScreen from 'navigation/screens/comment-actions';
import ReelViewScreen from 'navigation/screens/reel-view';
import MessagesScreen from 'navigation/screens/messages';
import PaidMessagesScreen from 'navigation/screens/paid-messages';
import ChatProfileDetailScreen from 'navigation/screens/chat-profile-detail';
import GroupChatProfileViewScreen from 'navigation/screens/group-chat-profile-view';
import GroupChatSettingsScreen from 'navigation/screens/group-chat-profile-detail';
import ChatHistoryScreen from 'navigation/screens/chat-history';
import InviteLinksScreen from 'navigation/screens/invite-links';
import ReactionsScreen from 'navigation/screens/reactions';
import PermissionsScreen from 'navigation/screens/permissions';
import GroupMembersScreen from 'navigation/screens/group-members';
import GroupTypeScreen from 'navigation/screens/group-type';
import AddUsersScreen from 'navigation/screens/add-users';
import ChatAdminsScreen from 'navigation/screens/chat-admins';
import AddAdminScreen from 'navigation/screens/add-admin';
import RemovedUsersScreen from 'navigation/screens/removed-users';
import NewExceptionScreen from 'navigation/screens/new-exception';

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootContainer() {
  const user = useUser(state => state.user);
  // const { configs, loading, error, fetchConfigs } = useAppConfig();

  const loggedIn = useUser(state => state.loggedIn);
  const [hasNotificationPermission, setHasNotificationPermission] =
    useState(false);

  // Sync user with chat API when logged in
  const { isSyncing, isSynced, syncError } = useChatSync();

  const userStatusActive = useMemo(
    () => user?.account_status === ACCOUNT_STATUS_DATA.active,
    [user]
  );

  const initialRouteName = useMemo(
    () =>
      user ? (userStatusActive ? 'BottomTabs' : 'FillProfile') : 'AuthStack',
    []
  );

  const { configs, loading, error, fetchConfigs } = useAppConfig();

  useEffect(() => {
    fetchConfigs(); // fetch once on mount
  }, [fetchConfigs]);

  // Defer FCM operations until after app is interactive (delay 1 second)
  useEffect(() => {
    if (loggedIn) {
      const timeoutId = setTimeout(async () => {
        try {
          const granted = await requestNotificationPermission();

          if (!granted) return;

          setHasNotificationPermission(true);

          const fcmToken = await getFCMToken();

          if (!fcmToken) return;

          await sendFcmToken(fcmToken);
        } catch (error) {
          if (error instanceof AxiosError) {
            console.log(error.response?.data);
          } else {
            console.log('An unexpected error occurred:', error);
          }
        }
      }, 1000); // Delay 1 second to let app become interactive first

      return () => clearTimeout(timeoutId);
    }
  }, [loggedIn]);

  // Set up background notification handler (only once)
  useEffect(() => {
    handleBackgroundNotifications();
  }, []);

  // Set up Notifee event handlers once at app startup to prevent memory leaks
  useEffect(() => {
    setupNotificationHandlers();
  }, []);

  useEffect(() => {
    if (loggedIn && hasNotificationPermission) {
      const unsubscribe = listenForegroundNotifications();

      return unsubscribe;
    }
  }, [loggedIn, hasNotificationPermission]);

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        headerShown: false,
        navigationBarColor: COLORS.primaryBg,
        animation: 'none',
        animationTypeForReplace: 'push'
      }}>
      {!user && (
        <>
          <Stack.Screen
            name='AuthStack'
            component={AuthStack}
            options={{
              animation: 'none',
            }}
          />
        </>
      )}
      {user && !userStatusActive && (
        <>
          <Stack.Screen
            name='FillProfile'
            component={FillProfileScreen}
            options={{
              animation: 'none',
            }}
          />
        </>
      )}
      {user && userStatusActive && (
        <>
          <Stack.Screen
            name='BottomTabs'
            component={BottomTabs}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='MyProfile'
            component={MyProfileStack}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='MyPublishStory'
            component={StoryStack}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='PublicProfile'
            component={PublicProfileStack}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='WatchAndEarn'
            component={WatchAndEarnScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='AddPost'
            component={AddPostScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='PostPublishing'
            component={PostPublishingScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='EditPost'
            component={EditPostScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='PreviewStory'
            component={PreviewStoryScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='AddStory'
            component={AddStoryScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='StoryGallery'
            component={StoryGallerySelector}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='StoryStats'
            component={StoryStatsScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='StoryRepost'
            component={StoryRepost}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='AddAdv'
            component={AddAdvScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='EditAdv'
            component={EditAdvScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='BlockAccessStory'
            component={BlockAccessStory}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='ChoosePublication'
            component={ChoosePublicationScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='AdCampaigns'
            component={AdCampaignsScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='PreviewCompany'
            component={PreviewCompanyScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='RefundCompany'
            component={RefundCompanyScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='Stories'
            component={StoriesScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='UsersSearch'
            component={UsersSearchScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='Notifications'
            component={NotificationsScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='ReportProfile'
            component={ReportScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='ReportDetails'
            component={ReportDetailsScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='ImageGallery'
            component={GalleryScreen}
            options={{
              animation: 'none',
              gestureEnabled: false,
            }}
          />
          <Stack.Screen
            name='Post'
            component={PostScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='AddLocation'
            component={AddLocationScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='AddReel'
            component={AddReelScreen}
            options={{
              animation: 'none',
              animationTypeForReplace: 'push',
              gestureEnabled: false,
              headerShown: false,
            }}
          />
          <Stack.Screen
            name='SelectDraft'
            component={SelectDraftScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='MyReels'
            component={MyReelsScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='StatsReel'
            component={StatsReelScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='EditReel'
            component={EditReelScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='LocationReels'
            component={LocationReelsScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='PreviewPublishReels'
            component={PreviewPublishReelsScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='BalanceDetail'
            component={BalanceDetailScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='EarningHistory'
            component={EarningHistoryScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='CaptionReel'
            component={CaptionReelScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='PostStatistics'
            component={PostStatisticsScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='PostStatsTabs'
            component={PostStatsTabs}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='PostsPrivacy'
            component={PostsPrivacyScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='PrivacySettingDetail'
            component={PrivacySettingDetailScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='addPeople'
            component={AddPeopleScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='ChooseToken'
            component={ChooseTokenScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='AddSelectedFriends'
            component={AddSelectedFriendsScreen}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='NotFound'
            component={NotFoundScreen}
            options={{
              animation: 'none',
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
            name='ReelViewRoot'
            component={ReelViewScreen}
            options={{
              headerShown: false,
              animation: 'none'
            }}
          />
          <Stack.Screen
            name='CommingSoonScreen'
            component={WalletCommingSoon}
            options={{
              animation: 'none',
            }}
          />
          <Stack.Screen
            name='Messages'
            component={MessagesScreen}
            options={{
              headerShown: false,
              animation:'slide_from_right'
            }}
          />
          <Stack.Screen
            name='PaidMessages'
            component={PaidMessagesScreen}
            options={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />
          <Stack.Screen
            name='ChatProfileDetail'
            component={ChatProfileDetailScreen}
            options={{
              headerShown: false,
              animation:"slide_from_right"
            }}
          />
          <Stack.Screen
            name='GroupChatProfileView'
            component={GroupChatProfileViewScreen}
            options={{
              headerShown: false,
              animation:'slide_from_right'
            }}
          />
          <Stack.Screen
            name='GroupChatSettingsScreen'
            component={GroupChatSettingsScreen}
            options={{
              headerShown: false,
              animation:'slide_from_right'
            }}
          />
          <Stack.Screen
            name='GroupType'
            component={GroupTypeScreen}
            options={{
              headerShown: false,
              animation:'slide_from_right'
            }}
          />
          <Stack.Screen
            name='ChatHistory'
            component={ChatHistoryScreen}
            options={{
              headerShown: false,
              animation:'slide_from_right'
            }}
          />
          <Stack.Screen
            name='InviteLinks'
            component={InviteLinksScreen}
            options={{
              headerShown: false,
              animation:'slide_from_right'
            }}
          />
          <Stack.Screen
            name='Reactions'
            component={ReactionsScreen}
            options={{
              headerShown: false,
              animation:'slide_from_right'
            }}
          />
          <Stack.Screen
            name='Permissions'
            component={PermissionsScreen}
            options={{
              headerShown: false,
              animation:'slide_from_right'
            }}
          />
          <Stack.Screen
            name='GroupMembers'
            component={GroupMembersScreen}
            options={{
              headerShown: false,
              animation:'slide_from_right'
            }}
          />
          <Stack.Screen
            name='AddUsers'
            component={AddUsersScreen}
            options={{
              headerShown: false,
              animation: 'none',
              presentation: 'modal',
            }}
          />
          <Stack.Screen
            name='ChatAdmins'
            component={ChatAdminsScreen}
            options={{
              headerShown: false,
              animation:'slide_from_right'
            }}
          />
          <Stack.Screen
            name='AddAdmin'
            component={AddAdminScreen}
            options={{
              headerShown: false,
              animation:'slide_from_right'
            }}
          />
          <Stack.Screen
            name='RemovedUsers'
            component={RemovedUsersScreen}
            options={{
              headerShown: false,
              animation:'slide_from_right'
            }}
          />
          <Stack.Screen
            name='NewException'
            component={NewExceptionScreen}
            options={{
              headerShown: false,
              animation:'slide_from_right'
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}

export default RootContainer;
