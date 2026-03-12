import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function createCustomLink(data: {
  link_type: string;
  link_url: string;
}) {
  const res = await client.post(UserConfig.createCustomLink, data);
  return res.data;
}
