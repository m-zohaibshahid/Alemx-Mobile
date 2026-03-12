import { NotificationsUserData } from 'services/user/change-notifications-user';
import type { BaseEntity } from 'types/common/BaseEntity';
import type { UserCategory } from 'types/common/UserCategorization';
import type { UserIntensityData } from 'types/services/user';

export type User = BaseEntity &
  NotificationsUserData & {
    id: string;
    user_id: string;
    username: string;
    nickname: string;
    birthdate: string | null;
    gender: 'male' | 'female';
    email: string;
    phone: string | null;
    description: string | null;
    account_status: string;
    kyc_status: string;
    role: string;
    ref_code: string;
    created: number;
    updated: number;
    followings: number;
    followers: number;
    total_earned: number | null;
    auth_type: 'internal' | 'apple' | 'google' | 'facebook' | 'twitter';
    kyc_reject_labels: string | null;
    profile_photo: string;
    wallpaper: string | null;
    category: UserCategory;
    private_profile: boolean;
    show_my_stars: boolean;
    show_when_i_type: boolean;
    show_balance: boolean;
    show_last_mounth_profit: boolean;
    show_total_earned: boolean;
    show_online: boolean;
    show_no_one_sees_when_you_were_last_online: boolean;
    total_posts: number;
    total_likes: number;
    interests: string;
    is_star: boolean;
    ad_intensity: UserIntensityData | null;
    close_friends: {
      [nickname: string]: string;
    };
  };
