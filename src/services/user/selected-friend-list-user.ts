import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function addUserToSelectedFriendList(data: {
    friend_id: string[];
  }) {
  const res = await client.post(`${UserConfig.selectedUserToFriendList}`, data);
  return res.data;
}

export async function removeUserFromSelectedFriendList(data: {
    friend_id: string[];
  }) {
  const res = await client.delete(`${UserConfig.selectedUserToFriendList}`, { data });
  return res.data;
}
