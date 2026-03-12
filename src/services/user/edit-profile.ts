import client from 'lib/utils/client';
import type { Asset } from 'react-native-image-picker';

export interface EditProfileRequest {
  nickname: string;
  firstname: string;
  lastname: string;
  gender: 'male' | 'female';
  birthdate: string; // Format: YYYY-MM-DD
  profile_photo?: Asset | string | null;
  wallpaper?: Asset | string | null;
}

export interface EditProfileResponse {
  user: User
}

export interface User {
  id: string
  user_id: string
  username: string
  nickname: string
  birthdate: string
  gender: string
  email: string
  phone: any
  description: string
  account_status: string
  kyc_status: any
  role: string
  ref_code: string
  created: number
  updated: number
  followings: any
  followers: any
  total_likes: any
  total_posts: any
  total_earned: number
  auth_type: string
  kyc_reject_labels: any
  profile_photo: string
  wallpaper: string
  country: string
  city: string
  state: string
  category: string
  visibility: string
  is_private: boolean
  show_when_i_type: boolean
  show_balance: boolean
  show_last_mounth_profit: boolean
  show_total_earned: boolean
  show_online: boolean
  show_no_one_sees_when_you_were_last_online: boolean
  interests: any[]
  ad_intensity: string
  notify_likes: boolean
  notify_comment_on_my_post: boolean
  notify_reply_to_my_comment: boolean
  notify_mention: boolean
  notify_reaction_on_my_post: boolean
  notify_new_sub: boolean
  notify_important_events: boolean
  notify_push_messages: boolean
  notify_email: boolean
  vault_account_id: string
}


export interface GetProfileResponse {
  success: boolean;
  data?: {
    user_id: string;
    nickname: string;
    username: string;
    gender: string;
    birthdate: string;
    profile_photo: string;
    email: string;
  };
}

// Get user profile data
export const getUserProfile = async (): Promise<GetProfileResponse> => {
  try {
    const response = await client.get('/user/profile');
    return response.data;
  } catch (error: any) {
    console.error('Error fetching user profile:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch user profile');
  }
};

// Edit user profile
export const editUserProfile = async (data: EditProfileRequest): Promise<EditProfileResponse> => {
  try {
    
    // Create FormData for file upload
    const formData = new FormData();
    
    // Create the data object as JSON string (as required by API)
    const profileData = {
      nickname: data.nickname?.trim(),
      username: data.firstname?.trim() + ' ' + data.lastname?.trim(),
      gender: data.gender?.toLowerCase(),
      birthdate: data.birthdate
    };
    
    // Validate required fields
    if (!profileData.nickname || !profileData.username || !profileData.gender || !profileData.birthdate) {
      throw new Error('All fields are required: nickname, firstname, lastname, gender, birthdate');
    }
    
    // Add the data field as JSON string
    formData.append('data', JSON.stringify(profileData));
    
    // Add profile photo only if it's a new file (Asset object)
    if (data.profile_photo && typeof data.profile_photo !== 'string') {
      // It's a new file (Asset object)
      const photoFile = {
        uri: data.profile_photo.uri,
        type: data.profile_photo.type || 'image/jpeg',
        name: data.profile_photo.fileName || 'profile_photo.jpg',
      };
      formData.append('profile_photo', photoFile as any);
    }
    // Make API call
    const response = await client.post('/user/edit-profile', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error: any) {
    console.error('Error editing user profile:', error);
    
    // Extract meaningful error message
    let errorMessage = 'Failed to edit user profile';
    
    if (error.response?.data?.errors) {
      errorMessage = error.response.data.errors.join(', ');
    } else if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.response?.data?.error) {
      errorMessage = error.response.data.error;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    throw new Error(errorMessage);
  }
};
