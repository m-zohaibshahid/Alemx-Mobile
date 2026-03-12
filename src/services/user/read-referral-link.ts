import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export type ReadReferralLinkResponse = {
  success: boolean;
  data?: {
    data?: {
      $deeplink_path?: string;
      url?: string;
      referral_code?: string;
      [key: string]: unknown;
    };
    type?: number;
    campaign?: string;
    feature?: string;
  };
};

export async function readReferralLink(url: string): Promise<{ userId: string }> {
  const res = await client.get<ReadReferralLinkResponse>(UserConfig.referralLinkRead, {
    params: { url },
  });

  const data = res.data;
  if (!data?.success || !data?.data?.data) {
    throw new Error('Invalid referral link read response');
  }

  const deeplinkPath = data.data.data.$deeplink_path;
  if (!deeplinkPath || typeof deeplinkPath !== 'string') {
    throw new Error('Missing $deeplink_path in referral link response');
  }

  // Format: "user/{user_id}/{ref_code}"
  const parts = deeplinkPath.split('/').filter(Boolean);
  const userIdx = parts.findIndex((p: string) => p === 'user');
  const userId = userIdx >= 0 && parts[userIdx + 1] ? parts[userIdx + 1] : null;

  if (!userId) {
    throw new Error('Could not parse user_id from $deeplink_path');
  }

  return { userId };
}
