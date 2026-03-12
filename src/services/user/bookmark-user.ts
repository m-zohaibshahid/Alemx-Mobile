import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function addToBookmarkUser(user_id: string) {
  const res = await client.post(`${UserConfig.bookmarkUsers}${user_id}`);
  return res.data;
}

export async function removeFromBookmarkUser(user_id: string) {
  const res = await client.delete(`${UserConfig.bookmarkUsers}${user_id}`);
  return res.data;
}
