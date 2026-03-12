import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function deleteReel(reelId: string) {
  console.log('========================================');
  console.log('🗑️ DELETE REEL API CALL');
  console.log('========================================');
  console.log('Reel ID:', reelId);
  console.log('URL:', `${ReelsConfig.deleteReel}${reelId}`);
  
  const res = await client.delete(`${ReelsConfig.deleteReel}${reelId}`);
  
  console.log('Response Status:', res.status);
  console.log('Response Data:', JSON.stringify(res.data, null, 2));
  console.log('Success:', res.data?.success);
  console.log('========================================');
  
  return res.data;
}
