import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import type { SearchedUserType } from 'types/services/user';

export interface GetUsersByIdsRequest {
  user_ids: string[];
}

export interface GetUsersByIdsResponse {
  success: boolean;
  data: {
    users: SearchedUserType[];
  };
  message?: string;
}

export const getUsersByIds = async (data: GetUsersByIdsRequest): Promise<GetUsersByIdsResponse> => {
  try {
    // Since there's no specific endpoint for getting users by IDs,
    // we'll use the search endpoint with empty keyword to get all users
    // and then filter by the provided IDs
    const response = await client.get(UserConfig.searchUsers, {
      params: {
        limit: 1000, // Get a large number to ensure we get all users
        keyword: '',
        page: 1
      }
    });
    
    if (!response.data?.data?.users) {
      throw new Error('No users data received');
    }
    
    // Filter users by the provided IDs
    const filteredUsers = response.data.data.users.filter((user: SearchedUserType) => 
      data.user_ids.includes(user.id)
    );
    
    return {
      success: true,
      data: {
        users: filteredUsers
      }
    };
  } catch (error: any) {
    console.error('Error fetching users by IDs:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch users');
  }
};
