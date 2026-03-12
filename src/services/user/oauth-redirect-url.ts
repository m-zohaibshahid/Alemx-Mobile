import { UserConfig } from 'services/user/config';

import client from 'lib/utils/client';

export async function getOauthRedirectUrl(authType: string) {
  const res = await client.get(`${UserConfig.oauthRedirectUrl}`, {
    params: { provider: 'twitter', purpose: authType }
  });
  return res;
}
