import { useEffect, useCallback, useRef } from 'react';
import { AppState, BackHandler, Keyboard, Dimensions, Platform } from 'react-native';
import TrackPlayer from 'react-native-track-player';
import { useFocusEffect } from '@react-navigation/native';
import type { StoriesData } from 'navigation/screens/add-story';
import type { ActiveStoryData } from '../index';
import type { StoryMusic } from 'navigation/screens/add-story';

const MAX_PREVIEW_TIME = 10000;

export function useStoryEffects(
  isActive: boolean,
  activeStory: ActiveStoryData | null,
  stories: StoriesData | null,
  currentStoryIndex: number,
  videoDuration: number | null,
  progressAnim: any,
  setIsPaused: (value: boolean) => void,
  setVideoDuration: (value: number | null) => void,
  setCurrentStoryIndex: (value: number | ((prev: number) => number)) => void,
  onStoryIndexChange: ((currentStoryIndex: number) => void) | undefined,
  playMusic: (story: any, customMusicUrl?: string, forcePlay?: boolean) => Promise<void>,
  stopMusic: () => Promise<void>,
  preloadNextMusic: (nextStory: any) => Promise<void>,
  preloadVideo: (sourceUrl: string | undefined) => Promise<void>,
  startAnimation: (duration: number) => void,
  syncMusicWithVideo: (isPlaying: boolean) => void,
  reelPreviewMusic?: string,
  music?: StoryMusic | null,
  handlePressIn?: () => void,
  setWindowWidth?: (value: number) => void,
  setWindowHeight?: (value: number) => void,
  setShowComments?: (value: boolean) => void,
  setIsSheetOpen?: (value: boolean) => void,
  user?: { user_id?: string } | null,
  ownerUser?: { user_id?: string } | null,
  isStoryLoaded?: boolean,
  isPaused?: boolean,
  isSheetOpen?: boolean
) {
  // Track current animation to prevent unnecessary restarts
  const lastAnimationKeyRef = useRef<string | null>(null);
  const videoTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const lastStoryIndexRef = useRef<number>(currentStoryIndex);

  useEffect(() => {
    if (lastStoryIndexRef.current !== currentStoryIndex) {
      lastAnimationKeyRef.current = null;
      lastVideoDurationRef.current = null;
      lastStoryIndexRef.current = currentStoryIndex;
    }
  }, [currentStoryIndex]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopMusic();
    };
  }, [stopMusic]);

  // Keyboard listener
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        handlePressIn?.();
      }
    );

    return () => {
      keyboardDidShowListener.remove();
    };
  }, [handlePressIn]);


  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        TrackPlayer.pause();
        setIsPaused(true);
        progressAnim.stopAnimation();
      }
    });
    const backSub = BackHandler.addEventListener('hardwareBackPress', () => {
      TrackPlayer.pause();
      setIsPaused(true);
      progressAnim.stopAnimation();
      return false;
    });
    return () => {
      subscription.remove();
      backSub.remove();
    };
  }, [progressAnim]);

  // Dimensions listener
  useEffect(() => {
    if (!setWindowWidth || !setWindowHeight) return;

    const onChange = ({ window }: { window: { width: number; height: number } }) => {
      setWindowWidth(window.width);
      setWindowHeight(window.height);
    };

    const subscription = Dimensions.addEventListener('change', onChange);
    return () => subscription.remove();

  }, []);

  // Show comments delay
  useEffect(() => {
    if (!setShowComments) return;
    setShowComments(false);
    const timer = setTimeout(() => {
      setShowComments(true);
    }, 25);
    return () => clearTimeout(timer);
  }, [currentStoryIndex]);

  // Reel music effect
  useEffect(() => {
    const playReelMusic = async () => {
      if (reelPreviewMusic) {
        await playMusic(null, reelPreviewMusic);
      }
    };
    playReelMusic();
  }, [reelPreviewMusic, playMusic]);

  // Story index validation
  useEffect(() => {
    const len = stories?.content?.length ?? 0;
    if (len === 0) return;

    let newIndex = currentStoryIndex;
    if (currentStoryIndex > len - 1) {
      newIndex = len - 1;
      setCurrentStoryIndex(newIndex);
    }

    onStoryIndexChange?.(newIndex);
    // Exclude setCurrentStoryIndex from deps to prevent loops - it's stable anyway
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStoryIndex, onStoryIndexChange, stories?.content?.length]);

  // Focus effect - only play music, don't manipulate sheet state to avoid loops
  useFocusEffect(
    useCallback(() => {
      if (!isActive) return;
      if (activeStory && (reelPreviewMusic || music?.uri || activeStory?.music?.[0]?.music_url)) {
        playMusic(activeStory);
        // Removed setIsSheetOpen to prevent infinite loops - sheet state should be managed elsewhere
      }
      return () => {
        stopMusic();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeStory, reelPreviewMusic, music, isActive, playMusic, stopMusic])
  );

  // Track previous isActive to prevent unnecessary updates
  const prevIsActiveRef = useRef<boolean>(isActive);
  const prevStoryIdRef = useRef<string | number | undefined>(activeStory?.content?.id);
  
  // Inactive effect - pause when inactive, play when active
  useEffect(() => {
    // Only update if isActive or story actually changed
    const storyId = activeStory?.content?.id;
    if (prevIsActiveRef.current === isActive && prevStoryIdRef.current === storyId) {
      return; // No change, skip update
    }
    
    prevIsActiveRef.current = isActive;
    prevStoryIdRef.current = storyId;
    
    if (!isActive) {
      // Stop music and pause when inactive
      (async () => {
        try {
          await stopMusic();
        } catch (e) {
          /* ignore */
        }
        progressAnim.stopAnimation();
        setIsPaused(true);
      })();
    } else if (!isSheetOpen) {
      // Play when active only if no sheet is open
      setIsPaused(false);
    }
  }, [isActive, isSheetOpen, stopMusic, progressAnim, setIsPaused, activeStory?.content?.id]);

  // Track previous story index to prevent unnecessary resets
  const prevStoryIndexRef = useRef<number>(currentStoryIndex);
 
  useEffect(() => {
  
    if (prevStoryIndexRef.current === currentStoryIndex) {
      return;
    }
    prevStoryIndexRef.current = currentStoryIndex;
    
    (async () => {
      try {
   
        if (Platform.OS === 'android') {
          try {
            await TrackPlayer.stop();
          } catch (e) {
            /* ignore */
          }
          // Small delay to ensure stop completes
          await new Promise(resolve => setTimeout(resolve, 50));
        }
        await TrackPlayer.reset();
      } catch (e) {
        try { 
          await TrackPlayer.stop(); 
        } catch (err) { 
          // ignore
        }
      }
    })();
  }, [currentStoryIndex, isActive]);

  // Main music management effect
  const lastManagedUrlRef = useRef<string | null>(null);
  const isManagingMusicRef = useRef<boolean>(false);
  const lastVideoDurationRef = useRef<number | null>(null);
  
  useEffect(() => {
    const manageMusic = async () => {
      // Prevent multiple simultaneous calls
      if (isManagingMusicRef.current) {
        return;
      }
      

      const currentVideoDuration = videoDuration; // Get from closure, not dependency
      
 
      const animationKey = `${currentStoryIndex}-${currentVideoDuration || 'no-duration'}-${isActive}-${isPaused}`;
      
      if (lastAnimationKeyRef.current === animationKey && lastVideoDurationRef.current === currentVideoDuration) {
        return;
      }
      
      // Update refs to track this animation
      lastAnimationKeyRef.current = animationKey;
      lastVideoDurationRef.current = currentVideoDuration;
      
      if (!isActive) {
    
        if (lastManagedUrlRef.current) {
          try {
            await stopMusic();
          } catch (e) {
            /* ignore */
          }
          lastManagedUrlRef.current = null;
        }
        // Stop progress animation when inactive
        progressAnim.stopAnimation();
        setIsPaused(true);
        return;
      }
      if (!activeStory) return;
      
      isManagingMusicRef.current = true;

      // Get story-level music from StoriesData if available
      const storyLevelMusic = stories?.story_music?.music_url;
      
      // Prefer reelPreviewMusic -> attached music (editor) -> story-level music -> content item music
      const url = reelPreviewMusic || music?.uri || storyLevelMusic || activeStory?.music?.[0]?.music_url;
  
      if (url === lastManagedUrlRef.current && url) {
        return; // Same URL, skip
      }
      if (url && url !== lastManagedUrlRef.current) {

        try {
          await stopMusic();
        } catch (e) {
          // ignore
        }
        
        lastManagedUrlRef.current = url;
        
        if (!isActive) {
          try {
            await stopMusic();
            if (Platform.OS === 'android') {
              await TrackPlayer.reset();
            }
            lastManagedUrlRef.current = null;
          } catch (e) {
            // ignore
          }
          return;
        }
        
        playMusic(activeStory, url).then(() => {
  
          if (!isActive) {
            stopMusic().catch(() => {});
            if (Platform.OS === 'android') {
              TrackPlayer.reset().catch(() => {});
            }
          }
        }).catch((error) => {
          // ignore music errors
          console.error('❌ [MUSIC] Error details:', JSON.stringify(error, null, 2));
          if (Platform.OS === 'android') {
            TrackPlayer.reset().catch(() => {});
          }
        });
      } else if (!url && lastManagedUrlRef.current) {
 
        if (lastManagedUrlRef.current) {
          try {
            await stopMusic();
          } catch (e) {
            // ignore
          }
          lastManagedUrlRef.current = null;
        }
      }
      
      // Reset managing flag BEFORE starting animation to prevent blocking
      isManagingMusicRef.current = false;

      // Preload next story music if exists
      try {
        const nextStory = stories?.content?.[currentStoryIndex + 1];
        if (nextStory) preloadNextMusic(nextStory);
        const currentVideo = activeStory?.content?.uri || (activeStory?.content as any)?.videoUrl;
        const nextVideo = nextStory?.content?.uri || (nextStory?.content as any)?.videoUrl;
        if (currentVideo) preloadVideo(currentVideo);
        if (nextVideo) preloadVideo(nextVideo);
        
        // Preload next story images for instant display
        if (nextStory?.content) {
          const nextImageUri = nextStory.content.uri || '';
          if (nextImageUri && !nextImageUri.endsWith('.mp4') && !nextImageUri.endsWith('.mov') && !nextImageUri.endsWith('.avi')) {
            const FastImage = require('react-native-fast-image').default;
            FastImage.preload([{ uri: nextImageUri }]);
          }
        }
      } catch (err) {
        // ignore
      }

      // Better video detection - check multiple indicators
      const uri = activeStory.content.uri || activeStory.content.videoUrl || '';
      const hasVideoExtension = typeof uri === 'string' &&
        (uri.endsWith('.mp4') ||
          uri.endsWith('.mov') ||
          uri.endsWith('.avi') ||
          uri.endsWith('.mkv') ||
          uri.endsWith('.m4v'));
      const hasVideoType = activeStory.content.type?.toLowerCase().startsWith('video/');
      const isNotRawPhoto = activeStory.content.isRawPhoto === false;
      // If videoDuration is set, it means video player has loaded it, so it's definitely a video
      // Use currentVideoDuration already declared above
      const hasVideoDuration = currentVideoDuration && currentVideoDuration > 0;
      const isStoryVideo = hasVideoExtension || hasVideoType || isNotRawPhoto || hasVideoDuration;
      
      const contentDuration = 'duration' in activeStory.content ? activeStory.content.duration : undefined;
      const durationValue = (contentDuration && contentDuration > 0) ? contentDuration : (currentVideoDuration && currentVideoDuration > 0 ? currentVideoDuration : null);
      const duration = isStoryVideo && durationValue ? durationValue * 1000 : MAX_PREVIEW_TIME;
      
      progressAnim.stopAnimation();
      progressAnim.setValue(0);
      
      if (!isStoryVideo) {
        if (isActive && !isPaused) {
          startAnimation(duration);
        }
      }
      // For videos, progress will be updated via handleVideoProgress callback
    };
    
    if (!isManagingMusicRef.current) {
      manageMusic();
    }
    return () => {
      if (videoTimeoutRef.current) {
        clearTimeout(videoTimeoutRef.current);
        videoTimeoutRef.current = null;
      }
    };
  }, [
    currentStoryIndex,
    isActive,
    isPaused,
    music?.uri,
    reelPreviewMusic,
    stories?.story_music?.music_url,
    activeStory?.music?.[0]?.music_url,
    activeStory?.content?.uri,
    activeStory?.content?.type,
    activeStory?.content?.isRawPhoto,
    activeStory?.content?.duration,
    // Functions are stable, but include them to be safe
    playMusic,
    stopMusic,
    startAnimation,
    preloadNextMusic,
    preloadVideo,
    setIsPaused,
    progressAnim,
  ]);
}


