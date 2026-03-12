import { ReelsData } from 'types/services/reels';

export function transformReelData(reel: any): ReelsData {
  // Map profile_data to profile - ALWAYS ensure profile exists
  let profile = reel.profile_data
    ? {
        id: reel.profile_data.user_id || reel.user_id || 0,
        user_id: reel.profile_data.user_id || '',
        username: reel.profile_data.username || '',
        nickname: reel.profile_data.nickname || '',
        profile_photo: reel.profile_data.profile_photo || '',
        followed: reel.profile_data.is_followed || false
      }
    : reel.profile; // Fallback to existing profile if profile_data doesn't exist

  // Ensure profile always exists with default values
  if (!profile) {
    profile = {
      id: reel.user_id || 0,
      user_id: String(reel.user_id || ''),
      username: '',
      nickname: '',
      profile_photo: '',
      followed: false
    };
  }

  // Map reel_musics to reel_music (singular)
  const reel_music = Array.isArray(reel.reel_musics)
    ? reel.reel_musics
    : reel.reel_music || [];

  // Map reel_images (plural) - API sometimes returns reel_images or reel_image
  const reel_images = Array.isArray(reel.reel_images)
    ? reel.reel_images
    : (Array.isArray(reel.reel_image) ? reel.reel_image : []);

  // Map reel_cover to cover
  const cover = reel.reel_cover?.images?.image_url || reel.cover || null;

  // Generate reel_id from id if not present
  const reel_id = reel.reel_id || String(reel.id);

  return {
    ...reel,
    reel_id,
    profile,
    reel_music,
    reel_images,
    cover,
    // Ensure all required fields exist
    total_likes: reel.total_likes || reel.likes_count || 0,
    total_comments: reel.total_comments || reel.comments_count || 0,
    total_views: reel.total_views || reel.view_count || 0,
    total_shares: reel.total_shares || reel.share_count || 0,
    is_liked: !!(reel.is_liked || reel.liked),
    is_saved: !!(reel.is_saved || reel.saved),
    allow_comments: reel.allow_comments !== false,
    show_likes: reel.show_likes !== false,
    show_shares: reel.show_shares !== false,
    allow_download: reel.allow_download !== false,
    privacy_status: reel.privacy_status || 'EVERYONE',
    blocked_people: reel.blocked_people || {},
    hashtags: reel.hashtags || [],
    mentioned_users: reel.mentioned_users || {},
    people: reel.people || null,
    location: reel.location || null,
    poll: reel.poll || null
  };
}
