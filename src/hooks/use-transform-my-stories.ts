import { useMemo } from 'react';
import type { StoryResponceData } from 'types/services/story';
import type { StoriesData, StoryMusic } from 'navigation/screens/add-story';
import { isVideo } from 'lib/utils/is-video';

interface StoryMusicData {
  id: string;
  music_url: string;
}

interface StoryMusicItem {
  musics: StoryMusicData;
}

export interface MyStoriesData {
  music: StoryMusic | null;
  story: StoriesData;
}

interface UseTransformMyStoriesParams {
  pages?: Array<{
    success: boolean;
    data?: StoryResponceData[];
    profile?: any;
  }>;
  error: any;
}

export function useTransformMyStories({
  pages,
  error
}: UseTransformMyStoriesParams): MyStoriesData[] {
  return useMemo(() => {
    if (error) {
      return [];
    }

    if (!pages || pages.length === 0) {
      return [];
    }

    try {
      const allStories = pages.flatMap(page => {
        if (!page || !page.success || !page.data || !Array.isArray(page.data)) {
          return [];
        }

        return page.data
          .map(story => {
            if (!story || !story.story_id) {
              return null;
            }

            // Handle shared reel
            if ((story as any).shared_reel) {
              const shared = (story as any).shared_reel;
              const content = [
                {
                  created: story.created || new Date().toISOString(),
                  content: {
                    path: shared.content_url || '',
                    isRawPhoto: false,
                    height: 1200,
                    orientation: 'portrait',
                    width: 1920,
                    uri: shared.content_url || '',
                    story_id: shared.reel_id?.toString() || '0',
                    id: shared.reel_id?.toString() || '0',
                    fileName: 'image.png',
                    fileSize: 0,
                    type: 'image'
                  },
                  text: null,
                  type: 'shared' as const
                }
              ];

              const storyData: StoriesData = {
                id: story.story_id,
                content: content as any,
                file: null,
                date: story.created ? new Date(story.created) : new Date()
              };

              const musicData: StoryMusic | null = shared.music_url
                ? {
                    id: shared.reel_id?.toString() || '0',
                    fileCopyUri: '',
                    fileSize: 0,
                    fileName: 'music.mp3',
                    type: 'audio',
                    uri: shared.music_url,
                    height: 0,
                    width: 0,
                    musicInfo: null as any
                  }
                : null;

              return { music: musicData, story: storyData };
            }

            // Regular story
            const storyImages = story.story_images || [];
            const storyMusics = (story.story_musics || []) as StoryMusicItem[];

            if (storyImages.length === 0) {
              return null;
            }

            const content = storyImages.map(image => {
              const imageUrl = image.images.image_url || '';
              
              // Check multiple indicators to determine if it's a video:
              // 1. Explicit file extensions (most reliable)
              // 2. URL-based detection (isVideo function)
              // 3. For /photos/.../stories/ paths without extension, we can't determine from URL alone
              const hasImageExtension = /\.(jpg|jpeg|png|gif|webp|heic|heif)$/i.test(imageUrl);
              const hasVideoExtension = /\.(mp4|mov|avi|mkv|webm|flv|m4v)$/i.test(imageUrl);
              const isVideoByUrl = isVideo(imageUrl);
              
              // IMPORTANT: Backend stores videos in /photos/.../stories/ path too!
              // If URL has no extension and is in /photos/.../stories/ path,
              // we can't determine from URL alone. We need to be smarter.
              
              // Check if URL is in /photos/.../stories/ path without extension
              const isPhotosStoriesPath = imageUrl.includes('/photos/') && imageUrl.includes('/stories/') && !hasImageExtension && !hasVideoExtension;
              
              // Strategy for /photos/.../stories/ paths without extension:
              // Since we can't determine from URL alone, we need a smart approach.
              // Videos are more likely to be misclassified as images (causing black screen),
              // so we'll assume video for ambiguous paths and let StoryContent fallback to image if wrong.
              
              // If it has video extension, it's definitely a video
              // If it has image extension, it's definitely an image
              // If neither and isVideoByUrl is true, trust it (for /videos/ or /reels/ paths)
              // If neither and isPhotosStoriesPath, assume video (StoryContent will fallback to image if wrong)
              const isVideoContent = hasVideoExtension || 
                                     (isVideoByUrl && !hasImageExtension && !isPhotosStoriesPath) || // Only trust isVideoByUrl if NOT in /photos/.../stories/ path
                                     (isPhotosStoriesPath && !hasImageExtension); // For ambiguous paths, assume video
              
              console.log('🔍 Transforming story content:', {
                url: imageUrl.substring(0, 80),
                isVideoByUrl,
                hasImageExtension,
                hasVideoExtension,
                isPhotosStoriesPath,
                isVideoContent,
                finalType: isVideoContent ? 'video' : 'image'
              });
              
              return {
                created: image.images.created || new Date().toISOString(),
                content: {
                  path: imageUrl,
                  // For photos: isRawPhoto should be true, for videos: false
                  isRawPhoto: !isVideoContent,
                  height: 1200,
                  orientation: 'portrait',
                  width: 1920,
                  uri: imageUrl,
                  id: image.images.id?.toString() || '0',
                  fileName: isVideoContent ? 'video.mp4' : 'image.png',
                  fileSize: 0,
                  type: isVideoContent ? 'video/mp4' : 'image/jpeg'
                },
                text:
                  image.images.image_texts?.map(textItem => ({
                    text: textItem.texts?.text || '',
                    x: textItem.texts?.x_align || 0,
                    y: textItem.texts?.y_align || 0
                  })) || null,
                type: 'upload' as const
              };
            });

            if (content.length === 0) {
              return null;
            }

            const storyData: StoriesData = {
              id: story.story_id,
              content,
              file: null,
              date: story.created ? new Date(story.created) : new Date()
            };

            const musicData: StoryMusic | null =
              storyMusics.length > 0 && storyMusics[0]?.musics
                ? {
                    id: storyMusics[0].musics?.id?.toString() || '0',
                    fileCopyUri: '',
                    fileSize: 0,
                    fileName: 'music.mp3',
                    type: 'audio',
                    uri: storyMusics[0].musics?.music_url || '',
                    height: 0,
                    width: 0,
                    musicInfo: null as any
                  }
                : null;

            return { music: musicData, story: storyData };
          })
          .filter((item): item is MyStoriesData => item !== null);
      });

      return allStories;
    } catch (error) {
      console.error('Error transforming stories:', error);
      return [];
    }
  }, [pages, error]);
}

