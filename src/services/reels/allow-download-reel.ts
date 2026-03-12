import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function allowDownloadReel(
  reelId: string,
  allowDownload: boolean
) {
  const res = await client.patch(
    `${ReelsConfig.allowDownload}${reelId}&allow_download=${allowDownload}`
  );
  return res.data;
}
