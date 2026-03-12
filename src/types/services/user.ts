import type { User } from 'types/base/User';
import type { BaseEntity } from 'types/common/BaseEntity';
import type { BaseApiResponse } from 'types/common/BaseApiResponse';
import type { UserCategory } from 'types/common/UserCategorization';
import type { ChangeIdentityFormData } from 'types/form/change-email';

export type RegisterRequestParams = {
  identity: string;
  password: string;
  device_token?: string;
};

export type VerifyRequestParams = {
  user_id: string;
  email_otp_code: string;
};

export type EditProfileReqResponse = {
  user: User;
};

export type LoginReqResponse = {
  data: User;
  success: boolean;
};

export type ChangePasswordReqParams = {
  new_password: string;
  current_password: string;
  otp_code: string;
};

export type ChangeIdentityReqParams = ChangeIdentityFormData & {
  old_identity_otp_code: string;
  new_identity_otp_code: string;
};

export type ChangeIdentityRes = {
  success: boolean;
  data: {
    user_id: string;
    new_identity: string;
  };
};

export type OAUTH_PROVIDERTYPE = 'google' | 'apple' | 'facebook' | 'twitter';

export type OauthLoginReqData = {
  provider: OAUTH_PROVIDERTYPE;
  user_id: string;
  authorization_code?: string | null;
  device_token?: string;
};

export type OauthRegisterReqData = OauthLoginReqData & {
  username: string;
  email: string;
  phone: string;
  photo: string;
  referral_code: string;
};

export type SearchedUserType = {
  level: any;
  user_id: string;
  id: string;
  nickname: string;
  username: string;
  profile_photo?: string | null;
  wallpaper: string;
  category?: UserCategory;
};

export type SearchUsersResponse = BaseApiResponse<{
  users: SearchedUserType[];
}>;

export interface UserReferred {
  user_id: string;
  username: string;
  nickname: string;
  profile_photo: string;
  register_date: number;
  is_online: boolean;
}

export interface ApiResponseReferredUsers {
  pages: ReferredUsersResponse[];
  pageParams: number[];
}

export interface ReferredUsersResponse {
  success: boolean;
  data: UserReferred[];
}

export type UserPublicProfile = {
  birthdate: string;
  blocked_by: boolean;
  category: string;
  city: null;
  country: null;
  description: string;
  followers: number;
  followings: number;
  gender: string;
  has_follow_request_sent: boolean;
  id: number;
  interests: string[];
  is_blocked: boolean;
  is_bookmarked: boolean;
  is_following: boolean;
  is_follower: boolean;
  is_post_notification_on: boolean;
  is_private: boolean;
  is_reel_notification_on: boolean;
  is_selected_friend: boolean;
  is_star: boolean;
  is_story_notification_on: boolean;
  is_mutual_following: boolean;
  messaging_privacy: MessagingPrivacy;
  nickname: string;
  paid_message_settings: PaidMessageSettings;
  profile_photo: string;
  show_balance: boolean;
  show_last_mounth_profit: boolean;
  show_my_stars: boolean;
  show_no_one_sees_when_you_were_last_online: boolean;
  show_online: boolean;
  show_total_earned: boolean;
  show_when_i_type: boolean;
  state: null;
  total_earned: number;
  total_likes: number;
  total_posts: number;
  total_stars: number;
  user_id: string;
  username: string;
  visibility: string;
  wallpaper: null;
};

export interface MessagingPrivacy {
  can_send_free_messages: boolean;
  can_send_general_messages: boolean;
  can_send_paid_messages: boolean;
  free_messages_visibility: string;
  general_messages_visibility: string;
  paid_messages_visibility: string;
}

export interface PaidMessageSettings {
  has_paid_messages: boolean;
  message_price: null;
  reply_price: null;
}

export type GetPublicProfileResponse = {
  data: UserPublicProfile;
  success: boolean;
  is_blocked?: boolean;
  blocked_by?: boolean;
};

export type FollowerUser = BaseEntity & {
  user_id: string;
  username: string;
  follow_id: string;
  following_status: 'ACTIVE' | 'DEACTIVE';
  following_user: string;
  profile_photo: null | string;
};

export type FollowingUser = BaseEntity & {
  user_id: string;
  following_username: string;
  follow_id: string;
  following_status: 'ACTIVE' | 'DEACTIVE';
  following_user: string;
  following_profile_photo: null | string;
};

export type GetFollowingsResponse = BaseApiResponse<{
  followings: FollowingUser[];
  last_key: string;
}>;

export type GetFollowersResponse = BaseApiResponse<{
  followers: FollowerUser[];
  last_key: string;
}>;

export type GetQRResponse = BaseApiResponse<{
  link: string;
}>;

/** Response when resolving a QR share code to user (GET /users/qr-share/:code) */
export type ResolveQrShareCodeResponse = BaseApiResponse<{
  user_id: string;
}>;

export type UserIntensityData = 'EASY' | 'MIDDLE' | 'PRO' | 'WITHOUT';

export interface AppVersionResponse {
  success: boolean;
  data: {
    id: number;
    platform: "android" | "ios";
    version: string;
    build_number: number;
    min_supported_version: string;
    force_update: boolean;
    release_notes: string;
    download_url: string;
    is_active: boolean;
  };
}
