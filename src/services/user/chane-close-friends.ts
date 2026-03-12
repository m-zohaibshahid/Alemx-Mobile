import client from 'lib/utils/client';
import { UserConfig } from './config';

export async function changeCloseFriends(data: { friend_id: string[] }) {
  console.log('data body', data);

  const res = await client.post(UserConfig.closeFriends, data);
  return res.data;
}
