import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ScreenHeader from 'components/screen-header';
import GalleryScreen from 'navigation/screens/gallery';
import MyProfileScreen from 'navigation/screens/my-profile';
import ChangeEmailStack from 'navigation/stacks/change-email';
import EditProfileScreen from 'navigation/screens/edit-profile';
import MyFollowersScreen from 'navigation/screens/common-followers-followings/MyFollowersWrapper';
import MyFollowingsScreen from 'navigation/screens/common-followers-followings/MyFollowingsWrapper';
import ChangePasswordStack from 'navigation/stacks/change-password';
import type { MyProfileStackParamList } from 'types/navigation';
import BlackListScreen from 'navigation/screens/black-list';
import BlacklistScreen from 'navigation/screens/blacklist';
import AddToBlacklistScreen from 'navigation/screens/add-to-blacklist';
import AddPeopleBlacklistScreen from 'navigation/screens/add-people-blacklist';
import LanguageSettingsScreen from 'navigation/screens/language-settings';
import AddSelectedFriendsScreen from 'navigation/screens/add-selected-friends';
import FAQScreen from 'navigation/screens/faq';
import SavedPostsScreen from 'navigation/screens/saved-posts';
import BookmarksScreen from 'navigation/screens/bookmarks';
import ArchiveScreen from 'navigation/screens/archive';
import NotificationsSettingsScreen from 'navigation/screens/notifications-settings';
import NotificationSubSettingsScreen from 'navigation/screens/notifications-settings/sub-settings';
import AttentionSettingsScreen from 'navigation/screens/attention-settings';
import StarredUsersScreen from 'navigation/screens/starred-users';
import PurchasedContentScreen from 'navigation/screens/purchased-content';
import ContactSupportScreen from 'navigation/screens/contact-support';
import ContactFormScreen from 'navigation/screens/contact-form';
import MyStoriesScreen from 'navigation/screens/my-stories';
import AdsIntensityScreen from 'navigation/screens/ads-intensity';
import AttentionScreen from 'navigation/screens/attention';
import AttentionPriceScreen from 'navigation/screens/attention-price';
import TransactionHistoryScreen from 'navigation/screens/transaction-history';
import AttentionPriceMessageScreen from 'navigation/screens/attention-price-message';
import MyPrivacySettings from 'navigation/screens/my-privacy-settings';
import PrivacySettingDetail from 'navigation/screens/privacy-setting-detail';
import AddPeople from 'navigation/screens/add-people';
import MyProfileSettings from 'navigation/screens/my-profile-settings';
import AboutAlemXScreen from 'navigation/screens/about-alemx';
import TermsAndConditionsScreen from 'navigation/screens/terms-and-conditions';
import ChangePasswordCurrentScreen from 'navigation/screens/change-password-current';
import ChangePasswordOTPScreen from 'navigation/screens/change-password-otp';
import ChangePasswordNewScreen from 'navigation/screens/change-password-new';
import ChangePasswordSuccessScreen from 'navigation/screens/change-password-success';
import DeleteAccountScreen from 'navigation/screens/delete-account';
import AccountRemovedScreen from 'navigation/screens/account-removed';
import PrivacyPolicyScreen from 'navigation/screens/privacy-policy';
import PaidAttention from 'navigation/screens/profile-settings/PaidAttention';
import ProfileAttentionPrice from 'navigation/screens/profile-settings/ProfileAttentionPrice';
import HiddenAuthorsScreen from 'components/profile-posts/hide-authors';
import CommentActionsScreen from 'navigation/screens/comment-actions';
import InfluencerDashboard from 'navigation/screens/influencer-dashboard';
import InfluencerEarningScreen from 'navigation/screens/influencer-dashboard/screens/influencer-earnings';
import InfluencerContentShared from 'navigation/screens/influencer-dashboard/screens/influencer-content-shared';
import ContentSharedDetail from 'navigation/screens/influencer-dashboard/screens/content-shared-detail';
import InteractionsScreen from 'navigation/screens/influencer-dashboard/screens/interactions';
import FollowersScreen from 'navigation/screens/influencer-dashboard/screens/followers';
import ReachScreen from 'navigation/screens/influencer-dashboard/screens/reach';
import StarsScreen from 'navigation/screens/influencer-dashboard/screens/stars';
import StarredUserDetailScreen from 'navigation/screens/influencer-dashboard/screens/stars/StarredUserDetail';
import AttentionStatisticScreen from 'navigation/screens/profile-settings/attention-statistic';
import AttentionTransactionsScreen from 'navigation/screens/profile-settings/transactions';
import WatchEarnStatisticScreen from 'navigation/screens/profile-settings/watch-earn-statistic';
import Stars from 'navigation/screens/profile-settings/stars';
import StarStatistic from 'navigation/screens/profile-settings/stars/star-statistic';

const Stack = createNativeStackNavigator<MyProfileStackParamList>();

function MyProfileStack() {
  return (
    <Stack.Navigator
      initialRouteName='Profile'
      screenOptions={{
        headerShown: false,
        animation: 'none'
      }}>
      <Stack.Group
        screenOptions={{
          headerShown: false
        }}>
        <Stack.Screen name='Profile' component={MyProfileScreen} />
        <Stack.Screen name='EditProfile' component={EditProfileScreen} />
        <Stack.Screen name='PaidAttention' component={PaidAttention} />
        <Stack.Screen name='InfluencerDashboard' component={InfluencerDashboard} />
        <Stack.Screen name='InfluencerEarningScreen' component={InfluencerEarningScreen} />
        <Stack.Screen name='InfluencerContentShared' component={InfluencerContentShared} />
        <Stack.Screen name='ContentSharedDetail' component={ContentSharedDetail} />
        <Stack.Screen name='InteractionsScreen' component={InteractionsScreen} />
        <Stack.Screen name='FollowersScreen' component={FollowersScreen} />
        <Stack.Screen name='ReachScreen' component={ReachScreen} />
        <Stack.Screen name='StarsScreen' component={StarsScreen} />
        <Stack.Screen name='StarredUserDetailScreen' component={StarredUserDetailScreen} />
        <Stack.Screen name='ProfileAttentionPrice' component={ProfileAttentionPrice} />
        <Stack.Screen name='AttentionStatistic' component={AttentionStatisticScreen} />
        <Stack.Screen name='WatchEarnStatistic' component={WatchEarnStatisticScreen} />
        <Stack.Screen name='AttentionTransactions' component={AttentionTransactionsScreen} />
        <Stack.Screen name='myPrivacySettings' component={MyPrivacySettings} />
        <Stack.Screen name='privacySettingDetail' component={PrivacySettingDetail} />
        <Stack.Screen name='addPeople' component={AddPeople} />
        <Stack.Screen name='myProfileSettings' component={MyProfileSettings} />
        <Stack.Screen name='AboutAlemX' component={AboutAlemXScreen} />
        <Stack.Screen name='TermsAndConditions' component={TermsAndConditionsScreen} />
        <Stack.Screen name='ChangePasswordCurrent' component={ChangePasswordCurrentScreen} />
        <Stack.Screen name='ChangePasswordOTP' component={ChangePasswordOTPScreen} />
        <Stack.Screen name='ChangePasswordNew' component={ChangePasswordNewScreen} />
        <Stack.Screen name='ChangePasswordSuccess' component={ChangePasswordSuccessScreen} />
        <Stack.Screen name='DeleteAccount' component={DeleteAccountScreen} />
        <Stack.Screen name='AccountRemoved' component={AccountRemovedScreen} />
        <Stack.Screen name='PrivacyPolicy' component={PrivacyPolicyScreen} />
        <Stack.Screen
          name='ChangePasswordStack'
          component={ChangePasswordStack}
        />
        <Stack.Screen name='ChangeEmailStack' component={ChangeEmailStack} />
        {/* <Stack.Screen name='ContactSupport' component={ContactSupportStack} /> */}
        <Stack.Screen name='BlackList' component={BlackListScreen} />
        <Stack.Screen name='Blacklist' component={BlacklistScreen} />
        <Stack.Screen name='AddToBlacklist' component={AddToBlacklistScreen} />
        <Stack.Screen name='AddPeopleBlacklist' component={AddPeopleBlacklistScreen} />
        <Stack.Screen name='LanguageSettings' component={LanguageSettingsScreen} />
        <Stack.Screen name='addSelectedFriends' component={AddSelectedFriendsScreen} />
        <Stack.Screen name='AdsIntensity' component={AdsIntensityScreen} />
        <Stack.Screen
          name='AttentionSettings'
          component={AttentionSettingsScreen}
        />
        <Stack.Screen name='MyStarsScreen' component={Stars} />
        <Stack.Screen name='StarStatistic' component={StarStatistic} />
        <Stack.Screen name='StarredUsers' component={StarredUsersScreen} />
        <Stack.Screen name='SavedPosts' component={SavedPostsScreen} />
        <Stack.Screen name='Bookmarks' component={BookmarksScreen} />
        <Stack.Screen name='Archive' component={ArchiveScreen} />
        <Stack.Screen
          name='PurchasedContent'
          component={PurchasedContentScreen}
        />
        <Stack.Screen
          name='NotificationsSettings'
          component={NotificationsSettingsScreen}
        />
        <Stack.Screen
          name='NotificationSubSettings'
          component={NotificationSubSettingsScreen}
        />
        <Stack.Screen name='ContactSupport' component={ContactSupportScreen} />
        <Stack.Screen name='FAQ' component={FAQScreen} />
        <Stack.Screen name='ContactForm' component={ContactFormScreen} />
        <Stack.Screen name='MyStoriesScreen' component={MyStoriesScreen} />
        <Stack.Screen name='Attention' component={AttentionScreen} />
        <Stack.Screen name='AttentionPrice' component={AttentionPriceScreen} />
        <Stack.Screen
          name='AttentionPriceMessage'
          component={AttentionPriceMessageScreen}
        />
        <Stack.Screen
          name='TransactionHistory'
          component={TransactionHistoryScreen}
        />
        <Stack.Screen name='HiddenAuthors' component={HiddenAuthorsScreen} />
        <Stack.Screen
          name='CommentActions'
          component={CommentActionsScreen}
          options={{
            headerShown: false,
            presentation: 'modal',
            animation: 'fade',
            animationDuration: 0,
          }}
        />
      </Stack.Group>
      <Stack.Screen
        name='MyFollowings'
        component={MyFollowingsScreen}
        options={{
          headerShown: true,
          header: () => <ScreenHeader title='Followings' />
        }}
      />
      <Stack.Screen
        name='MyFollowers'
        component={MyFollowersScreen}
        options={{
          headerShown: true,
          header: () => <ScreenHeader title='Followers' />
        }}
      />
      <Stack.Screen
        name='ImageGallery'
        component={GalleryScreen}
        options={{
          headerShown: false,
          animation: 'fade',
          gestureEnabled: false
        }}
      />
    </Stack.Navigator>
  );
}

export default MyProfileStack;
