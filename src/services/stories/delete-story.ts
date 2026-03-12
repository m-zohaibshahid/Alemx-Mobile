import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { StoryConfig } from './config';

export async function deleteStory(story_id: string) {
  const endpoint = `${StoryConfig.deleteStory}?story_id=${story_id}`;
  
  console.log('🗑️ [DELETE_STORY_API] ==========================================');
  console.log('🗑️ [DELETE_STORY_API] Starting delete story API call');
  console.log('🗑️ [DELETE_STORY_API] Story ID:', story_id);
  console.log('🗑️ [DELETE_STORY_API] Endpoint:', endpoint);
  console.log('🗑️ [DELETE_STORY_API] Method: DELETE');
  console.log('🗑️ [DELETE_STORY_API] Timestamp:', new Date().toISOString());
  
  try {
    const res = await client.delete(endpoint);
    
    console.log('✅ [DELETE_STORY_API] Delete story API success');
    console.log('✅ [DELETE_STORY_API] Response:', JSON.stringify(res.data, null, 2));
    console.log('✅ [DELETE_STORY_API] Success:', res.data?.success);
    console.log('✅ [DELETE_STORY_API] ==========================================');
    
    return res.data;
  } catch (error: any) {
    console.error('❌ [DELETE_STORY_API] Delete story API error');
    console.error('❌ [DELETE_STORY_API] Error:', error);
    console.error('❌ [DELETE_STORY_API] Error message:', error?.message);
    console.error('❌ [DELETE_STORY_API] Error response:', error?.response?.data);
    console.error('❌ [DELETE_STORY_API] Status code:', error?.response?.status);
    console.error('❌ [DELETE_STORY_API] ==========================================');
    throw error;
  }
}
