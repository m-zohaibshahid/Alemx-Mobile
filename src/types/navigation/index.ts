import type {
  CompositeScreenProps,
  NavigatorScreenParams
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { LocationDataResponse } from 'types/form/adv-form';
import { WalletParamList } from '@app/wallet/navigation/types';
import { ReelCreateData } from 'navigation/screens/add-reel';
import { UserCategory } from 'types/common/UserCategorization';
import { ActiveStoryData } from 'components/preview-story';
import { User } from 'types/base/User';
import { StoryUserGroup } from 'services/stories/get-feed-stories';

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  SignUp?: undefined;
  OTP: {
    email: string;
    user_id: string;
  };
  CheckResetPassword: undefined;
  OTPResetPassword: {
    user_id: string;
    identity: string;
  };
  ResetPassword: {
    user_id: string;
    reset_token: string;
  };
  TermsAndConditions: undefined;
  PrivacyPolicy: undefined;
};

export type StoryStackParamList = {
  MyPublish: undefined;
  StatusStory: {
    storyId: string;
    imageUrl?: string;
    isVideo?: boolean;
  };
  StoryStatsScreen: undefined;
  FriendsStory: {
    friendId?: string;
  };
  HiddenFriends: undefined;
  ReplyStory: {
    storyId: string;
    authorId?: string;
  };
  ShareStory: {
    storyId: string;
  };
  RepostStory: {
    storyId: string;
  };
  StorySetting: {
    storyId?: string;
  };
  ViewStory: {
    storyId: string;
    fromUserId?: string;
  };
  CommentActions: {
    comment: any;
    onLike?: () => void;
    onReply?: () => void;
    handleRedirectToProfileUser?: (userId: string) => void;
    commentSheetRef?: React.RefObject<any>;
    onShowCopiedModal?: () => void;
  };
};


export type HomeStackParamList = {
  Home: undefined;
  PostDetails: {
    id: string;
  };
};

export type WalletStackParamList = {
  Wallet: undefined;
  EarningHistory: undefined;
  CreateCard: undefined;
};

export type ContactSupportStackParamList = {
  FAQ: undefined;
  ContactForm: undefined;
  ContactSupport: undefined;
};

export type ReelsStackParamList = {
  Reels: {
    initial?: { title: string; svg: React.JSX.Element };
    returnFromMyReels?: boolean;
    type?: 'recommendation' | 'friends' | 'near_me';
    addReelAtTop?: string;
    fromDeeplink?: boolean;
  };
  MyReels: { isRefetch?: boolean; reelId?: string };
  ReelView: { reelId: string; openComments?: boolean; commentId?: string; fromDeeplink?: boolean };
  ReelsSettings: undefined;
  CommentActions: {
    comment: any;
    onLike?: () => void;
    onReply?: () => void;
    handleRedirectToProfileUser?: (userId: string) => void;
    commentSheetRef?: React.RefObject<any>;
    onShowCopiedModal?: () => void;
  };
};

export type ChatsStackParamList = {
  Chats: undefined;
  NewMessage: undefined;
  NewGroupDetails: {
    selectedContactIds: string[];
  };
  AutoDeleteOptions: {
    currentValue?: string;
    onSelect?: (value: string) => void;
  };
  PhotoPickerOptions: {
    onSelect?: (value: 'camera' | 'gallery' | 'delete') => void;
  };
  Media: undefined;
  Forward: {
    mediaIds?: string[];
  };
  ForwardMessage: {
    selectedLinks: string[];
    messageCount: number;
  };
};

export type ChangePasswordStackParamList = {
  ChangePasswordCurrent: undefined;
  ChangePasswordOTP: {
    user_id: string;
    identity: string;
  };
  ChangePasswordNew: {
    reset_token: string;
  };
  ChangePasswordSuccess: undefined;
};

export type ChangeEmailStackParamList = {
  OldEmailOTP: undefined;
  AddNewEmail: {
    old_identity_otp_code: string;
  };
  NewEmailOTP: {
    new_identity: string;
    old_identity_otp_code: string;
  };
};

export type MyProfileStackParamList = {
  Profile: {
    sentContactEmail: boolean;
  };
  EditProfile: undefined;
  PaidAttention: undefined;
  InfluencerDashboard: undefined;
  InfluencerEarningScreen: undefined;
  InfluencerContentShared: undefined;
  ContentSharedDetail: {
    item: {
      image?: string;
      views?: string | number;
      date?: string;
    };
  };
  InteractionsScreen: undefined;
  FollowersScreen: undefined;
  ReachScreen: undefined;
  StarsScreen: undefined;
  StarredUserDetailScreen: {
    userId: string;
    userName: string;
    userTitle: string;
    userImage: string;
    isStarred: boolean;
  };
  ChangePasswordStack: ChangePasswordStackParamList;
  ChangeEmailStack: ChangeEmailStackParamList;
  ContactSupportStack: ContactSupportStackParamList;
  AttentionStatistic: undefined;
  WatchEarnStatistic: undefined;
  AttentionTransactions: undefined;
  MyFollowings: undefined;
  MyFollowers: undefined;
  ImageGallery: {
    images: string[]
  };
  BlackList: undefined;
  Blacklist: undefined;
  AddToBlacklist: undefined;
  AddPeopleBlacklist: undefined;
  LanguageSettings: undefined;
  addSelectedFriends: undefined;
  AttentionSettings: undefined;
  StarredUsers: undefined;
  SavedPosts: undefined;
  Archive: undefined;
  PurchasedContent: undefined;
  NotificationsSettings: undefined;
  ContactSupport: undefined;
  FAQ: undefined;
  ContactForm: undefined;
  MyStoriesScreen: undefined;
  AdsIntensity: undefined;
  Attention: undefined;
  AttentionPrice: undefined;
  AttentionPriceMessage: undefined;
  TransactionHistory: undefined;
  myPrivacySettings: undefined;
  postsPrivacy: undefined;
  privacySettingDetail: {
    settingId: string;
    settingTitle: string;
    currentValue: string;
    onValueChange?: (newValue: string) => void;
  };
  addPeople: {
    settingId?: string;
    settingTitle?: string;
    onUsersSelected?: (userIds: string[]) => void;
    remainingLimit?: number;
    mode?: 'PRIVACY_BLOCKED_USERS_SETTING' |
    'BLACKLIST_SETTING' |
    'PRIVACY_SELECTED_FRIENDS_SETTING' |
    'STARRED_USERS_SETTING'
  };
  myProfileSettings: undefined;
  AboutAlemX: undefined;
  PrivacyPolicy: undefined;
  TermsAndConditions: undefined;
  ChangePasswordCurrent: undefined;
  ChangePasswordOTP: {
    user_id: string;
    identity: string;
    current_password: string;
  };
  ChangePasswordNew: {
    reset_token: string;
  };
  ChangePasswordSuccess: undefined;
  DeleteAccount: undefined;
  AccountRemoved: undefined;
  HiddenAuthors: undefined;
  ProfileAttentionPrice: undefined;
  MyStarsScreen: { activeTab?: 'my' | 'received'; isIntro?: boolean; };
  StarStatistic: { user: any };
};

export type PublicProfileStackParamList = {
  Profile: {
    id: string;
    refcode?: string;
    save?: boolean;
  };
  Followings: {
    user_id: string;
  };
  Followers: {
    user_id: string;
  };
  ImageGallery: {
    images: string[];
    initialIndex?: number;
  };
};

export type BottomTabsParamList = {
  HomeStack: NavigatorScreenParams<HomeStackParamList>;
  WalletStack: NavigatorScreenParams<WalletParamList>;
  ActionButton: undefined;
  ReelsStack: NavigatorScreenParams<ReelsStackParamList>;
  ChatsStack: NavigatorScreenParams<ChatsStackParamList>;
};

export type RepostStoryParam = {
  activeStory: ActiveStoryData;
  user: User

};

export type RootStackParamList = {
  TransactionSuccess?: {
    amount?: string;
    recipient?: string;
    recipientId?: string;
    orderId?: string;
    paymentMethod?: string;
    paidWith?: string;
  };
  AuthStack: NavigatorScreenParams<AuthStackParamList>;
  MyPublishStory: NavigatorScreenParams<StoryStackParamList>;
  FillProfile?: {
    profileData: {
      nickname: string;
      username: string;
      birthdate: string;
      gender: string;
      profile_photo: string;
    };
  };
  FaceEnrollment: {
    navigateTo: 'WatchAndEarn' | 'Home';
  };
  StoryRepost: RepostStoryParam;
  CommingSoonScreen: undefined,
  BottomTabs: NavigatorScreenParams<BottomTabsParamList>;
  WatchAndEarn: undefined;
  AddPost: undefined;
  PostPublishing: {
    media: any[];
    description: string;
    hashtags: string[];
    location?: {
      name: string;
      address: string;
    };
    allowComments: boolean;
    privacy: 'EVERYONE' | 'FOLLOWERS' | 'ONLY_ME';
    publishingTime: 'NOW' | 'SCHEDULED';
    scheduledTime?: Date;
    taggedPeople: string[];
    poll?: {
      question: string;
      options: string[];
      duration: number;
    };
    postId?: number; // If present, this is edit mode
    editMode?: boolean; // Explicit flag for edit mode
    editPostData?: {
      post_images: any[];
      hashtags: string[];
      location: any;
      originalPost: any;
    };
  };
  EditPost: { postId: number };
  AddStory: { step?: number; storyId?: string; reel?: any; postData?: { mediaUrls: string[]; description: string; postLink: string } } | undefined;
  QuickCameraScreen: any;
  StoryGallery: NavigatorScreenParams<any>;
  AddAdv: { postId?: number } | undefined;
  EditAdv: { advId: number };
  AdCampaigns: undefined;
  PreviewCompany: { advId: number };
  RefundCompany: undefined;
  ChoosePublication: undefined;
  ReportProfile: {
    profileId?: number;
    userId?: string;
    username?: string;
    profilePhoto?: string;
    category?: UserCategory;
  };
  ReportDetails: {
    category: {
      id: string;
      title: string;
      description: string;
    };
    userData: {
      profileId?: number;
      userId?: string;
      username?: string;
      profilePhoto?: string;
      category?: UserCategory;
    };
  };
  Stories: {
    id: number;
  };
  MyProfile: NavigatorScreenParams<MyProfileStackParamList>;
  PublicProfile: NavigatorScreenParams<PublicProfileStackParamList>;
  UsersSearch: { hashtag?: string } | undefined;
  Notifications: undefined;
  ImageGallery: {
    images: string[];
    initialIndex?: number;
  };
  PreviewStory: { storyId?: string; commentId?: string; storyIndex?: number; userId?: string; profileIds?: String[]; data?: StoryUserGroup[]; index?: number; initialStoryIndex?: number };
  Post: { postId: string; openComments?: boolean; commentId?: string };
  ReelViewRoot: { reelId: string; openComments?: boolean; commentId?: string; fromDeeplink?: boolean };
  BlockAccessStory: { storyId: string };
  AddLocation: {
    handleSaveLocation: (latitude: number, longitude: number) => void;
    location: LocationDataResponse | null;
    screen?: string;
  };
  LocationReels: {
    location: {
      name: string;
      city: string;
      state: string;
      country: string;
      latitude: number;
      longitude: number;
    };
  };
  AddReel: undefined;
  PreviewPublishReels: { reel: ReelCreateData };
  BalanceDetail: undefined;
  EarningHistory: undefined;
  StatsReel: { url: string; reelId: string; created: string };
  EditReel: { reelId: string; refetch: () => void };
  SelectDraft: undefined;
  CaptionReel: {
    reel: ReelCreateData;
    setReel: (reel: ReelCreateData) => void;
  };
  PostStatistics: {
    postId: string;
    numericId?: string;
    postData?: {
      views: number;
      likes: number;
      reposts: number;
      posts: number;
    };
  };
  PostStatsTabs: {
    postId: string;
    numericId?: string;
    postData?: {
      views: number;
      likes: number;
      reposts: number;
      replies: number;
    };
  };
  PostsPrivacy: undefined;
  PrivacySettingDetail: {
    settingId: string;
    settingTitle: string;
    currentValue: string;
    onValueChange?: (newValue: string) => void;
  };
  StoryStats: {
    storyId?: string;
  };
  addPeople: {
    settingId?: string;
    settingTitle?: string;
    onUsersSelected?: (userIds: string[]) => void;
    remainingLimit?: number;
    mode?: 'PRIVACY_BLOCKED_USERS_SETTING' | 'BLACKLIST_SETTING' | 'PRIVACY_SELECTED_FRIENDS_SETTING' | 'STARRED_USERS_SETTING';
  };
  ChooseToken: {
    selectedSymbol?: string;
    onSelect?: (symbol: string) => void;
    onCancel?: () => void;
  };
  AddSelectedFriends: undefined;
  NotFound: undefined;
  MyReels: { isRefetch?: boolean; reelId?: string };
  CommentActions: {
    comment: any;
    onLike?: () => void;
    onReply?: () => void;
    onDelete?: () => void;
    handleRedirectToProfileUser?: (userId: string) => void;
    commentSheetRef?: React.RefObject<any>;
    onShowCopiedModal?: () => void;
    onOpenReportSheet?: (comment?: any) => void;
    onOpenComments?: (initialReply?: { id: number; name: string }) => void;
  };
  Messages: {
    userId?: string;
    chatId?: string;
    userData?: {
      id: string;
      name: string;
      avatar?: string;
      username?: string;
    };
    groupId?: string;
    groupName?: string;
    groupAvatar?: string;
    memberCount?: number;
    timestamp?: number;
    messageBtnText?: string;
    from?: string;
    presenceStatus?: 'online' | 'offline' | 'away' | 'busy';
    lastSeen?: string;
    linkPreview?: {
      url: string;
      title: string;
      description?: string;
      siteName?: string;
      imageUrl?: string | null;
    };
    settingsMessage?: {
      message_price: number | null;
      reply_price: number | null;
    };
    isFromVoiceScreen?: boolean;
    selectedVoices?: string[];
    selectedContacts?: string[];
    enableSearch?: boolean;
  };
  PaidMessages: {
    userId?: string;
    chatId?: string;
    userData?: {
      id: string;
      name: string;
      avatar?: string;
      username?: string;
    };
    messagePrice?: number;
    replyPrice?: number;
    messagesLeft?: number;
    repliesLeft?: number;
    from?: string;
    presenceStatus?: 'online' | 'offline' | 'away' | 'busy';
    lastSeen?: string;
  };
  ChatProfileDetail: {
    userId?: string;
    chatId?: string;
    userData?: {
      id: string;
      name: string;
      avatar?: string;
      username?: string;
    };
    presenceStatus?: 'online' | 'offline' | 'away' | 'busy';
    lastSeen?: string;
  };
  GroupChatProfileView: {
    groupId?: string;
    chatId?: string;
    groupName?: string;
    groupAvatar?: string;
    memberCount?: number;
  };
  GroupChatSettingsScreen: {
    groupId?: string;
    chatId?: string;
    groupName?: string;
    groupAvatar?: string;
    memberCount?: number;
  };
  GroupType: {
    groupId?: string;
    chatId?: string;
  };
  ChatHistory: {
    groupId?: string;
    chatId?: string;
  };
  InviteLinks: {
    groupId?: string;
    chatId?: string;
  };
  Reactions: {
    groupId?: string;
    chatId?: string;
  };
  Permissions: {
    groupId?: string;
    chatId?: string;
  };
  GroupMembers: {
    groupId?: string;
    chatId?: string;
    forException?: boolean;
  };
  NewException: {
    groupId?: string;
    chatId?: string;
    member: {
      user_id: string;
      username: string;
      userImage?: string;
      status?: 'online' | 'offline' | 'away' | 'busy';
      lastSeen?: string;
    };
  };
  AddUsers: {
    groupId?: string;
    chatId?: string;
    memberIds?: string[];
    mode?: 'add' | 'remove' | 'admin';
    removedUserIds?: string[];
  };
  RemovedUsers: {
    groupId?: string;
    chatId?: string;
  };
  ChatAdmins: {
    groupId?: string;
    chatId?: string;
  };
  AddAdmin: {
    groupId?: string;
    chatId?: string;
    member: {
      user_id: string;
      username: string;
      userImage?: string;
      status?: 'online' | 'offline' | 'away' | 'busy';
      lastSeen?: string;
    };
  };
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type TabsScreenProps<T extends keyof BottomTabsParamList> =
  NativeStackScreenProps<BottomTabsParamList, T>;

export type MyProfileStackScreenProps<T extends keyof MyProfileStackParamList> =
  NativeStackScreenProps<MyProfileStackParamList, T>;

export type ReelsStackScreenProps<T extends keyof ReelsStackParamList> =
  NativeStackScreenProps<ReelsStackParamList, T>;

export type PublicProfileStackScreenProps<
  T extends keyof PublicProfileStackParamList
> = NativeStackScreenProps<PublicProfileStackParamList, T>;

export type WalletStackScreenProps<T extends keyof WalletStackParamList> =
  NativeStackScreenProps<WalletStackParamList, T>;

export type ChatsStackScreenProps<T extends keyof ChatsStackParamList> =
  NativeStackScreenProps<ChatsStackParamList, T>;

export type ChangePasswordStackScreenProps<
  T extends keyof ChangePasswordStackParamList
> = NativeStackScreenProps<ChangePasswordStackParamList, T>;

export type ChangeEmailStackScreenProps<
  T extends keyof ChangeEmailStackParamList
> = NativeStackScreenProps<ChangeEmailStackParamList, T>;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> =
  NativeStackScreenProps<HomeStackParamList, T>;

export type OTPScreenProps = CompositeScreenProps<
  AuthStackScreenProps<'OTP'> | ChangePasswordStackScreenProps<'ChangePasswordOTP'>,
  RootStackScreenProps<'AuthStack'>
>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList { }
  }
}
