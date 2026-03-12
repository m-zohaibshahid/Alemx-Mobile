import client from 'lib/utils/client'
import { UserConfig } from './config'
export interface BlockUserResponse {
  success: boolean
  blocked_count: number
  already_blocked_count: number
  blocked_user_ids: string[]
  already_blocked_user_ids: string[]
}
export interface BlockedUser {
  id: number
  user_id: string
  nickname: string
  username?: string
  profile_photo?: string
  level?: any
}

// Block a single user (for profile screen)
export const blockUser = async (profileIds: string[]): Promise<BlockUserResponse> => {
  const blockUserData = {
    user_ids: profileIds
  }
  try {
    const response = await client.post(`${UserConfig.blockUsers}`,blockUserData)
    return response.data
  } catch (error: any) {
    console.error('Error blocking user:', error)
    throw new Error(error.response?.data?.message || 'Failed to block user')
  }
}

// Unblock a single user (for profile screen)
export const unBlockUser = async (profileIds: string[]): Promise<BlockUserResponse> => {
  const data = {
    user_ids: profileIds
  }
  try {
    const response = await client.delete(`${UserConfig.blockUsers}`, { data });
    return response.data
  } catch (error: any) {
    console.error('Error unblocking user:', error)
    throw new Error(error.response?.data?.message || 'Failed to unblock user')
  }
}
