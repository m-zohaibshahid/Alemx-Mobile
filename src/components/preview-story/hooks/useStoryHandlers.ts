import React, { useCallback, useMemo } from 'react';
import { Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import type { StoriesData } from 'navigation/screens/add-story';
import type { StoryMusic } from 'navigation/screens/add-story';
import type { ActiveStoryData, MediaItem } from '../index';
import PalleteIcon from 'assets/svgs/palette.svg';
import MusicIcon from 'assets/svgs/MusicNote.svg';
import TextIcon from 'assets/svgs/Text.svg';
import StickerSimileIcon from 'assets/svgs/StickerSmile.svg';
import HistoryIconn from 'assets/svgs/History.svg';

interface UseStoryHandlersProps {
  stories: StoriesData | null;
  setStories: React.Dispatch<React.SetStateAction<StoriesData>>;
  currentStoryIndex: number;
  activeStory: ActiveStoryData | null;
  isPaused: boolean;
  shareRef: React.RefObject<BottomSheetModal | null>;
  PrivacyModalRef: React.RefObject<BottomSheetModal | null>;
  StoryMusicModalRef: React.RefObject<BottomSheetModal | null>;
  updateUIState: (updates: any) => void;
  updateStoryState: (updates: any) => void;
  updatePlaybackState: (updates: any) => void;
  syncMusicWithVideo: (playing: boolean) => void;
  setMusic: (value: StoryMusic | null) => void;
  stopMusic: () => Promise<void>;
  handleDone: () => void;
  handleResetStory: () => void;
  progressAnim: any;
}

export function useStoryHandlers({
  stories,
  setStories,
  currentStoryIndex,
  activeStory,
  isPaused,
  shareRef,
  PrivacyModalRef,
  StoryMusicModalRef,
  updateUIState,
  updateStoryState,
  updatePlaybackState,
  syncMusicWithVideo,
  setMusic,
  stopMusic,
  handleDone,
  handleResetStory,
  progressAnim,
  videoDuration,
}: UseStoryHandlersProps & { videoDuration: number | null }) {
  const navigation = useNavigation();

  const removeStory = useCallback(
    (indexToRemove: number) => {
      setStories(prev => {
        const newContent = prev?.content?.filter((_, i) => i !== indexToRemove) || [];
        let newActiveIndex = currentStoryIndex;
        if (indexToRemove < currentStoryIndex) {
          newActiveIndex = currentStoryIndex - 1;
        } else if (indexToRemove === currentStoryIndex) {
          newActiveIndex = Math.min(currentStoryIndex, newContent.length - 1);
        }
        updateStoryState({ currentStoryIndex: newActiveIndex });
        return { ...prev, content: newContent };
      });
    },
    [currentStoryIndex, setStories, updateStoryState]
  );

  const handleShareStory = useCallback(async () => {
    updateUIState({ isShareOpen: true, isSheetOpen: true });
    // On iOS, add a small delay to ensure proper presentation
    if (Platform.OS === 'ios') {
      setTimeout(() => {
        shareRef.current?.present();
      }, 100);
    } else {
      shareRef.current?.present();
    }
  }, [updateUIState, shareRef]);

  const handlePrivacyFun = useCallback(() => {
    updateUIState({ showStoryMenu: false, isSheetOpen: true });
    PrivacyModalRef.current?.present();
  }, [updateUIState, PrivacyModalRef]);

  const handleNavigation = useCallback(() => {
    navigation.navigate('MyPublishStory', {
      screen: 'StorySetting',
      params: {},
    });
    updateUIState({ showStoryMenu: false });
  }, [navigation, updateUIState]);

  /* Use refs to keep track of current values without forcing re-renders of callbacks */
  const currentStoryIndexRef = React.useRef(currentStoryIndex);
  const storiesRef = React.useRef(stories);

  React.useEffect(() => {
    currentStoryIndexRef.current = currentStoryIndex;
  }, [currentStoryIndex]);

  React.useEffect(() => {
    storiesRef.current = stories;
  }, [stories]);

  const handleStatusNavigation = useCallback(() => {
    // Access current values via refs ensures we always have the latest state
    // inside the callback, even if the callback itself wasn't recreated.
    const currentIndex = currentStoryIndexRef.current;
    const currentStories = storiesRef.current;
    
    // Determine the *actual* active story based on current index
    const currentActiveStory = (currentStories?.content?.[currentIndex] as unknown as ActiveStoryData);
    
    // Fallback to activeStory prop if array access fails (though usually array access is robust)
    const storyToUse = currentActiveStory || activeStory;
    const storyId = storyToUse?.content?.story_id;

    console.log('🔍 [STATUS_NAV] Pressed. Index (Ref):', currentIndex, 'Derived ID:', storyId);

    if (storyId) {
      const uri = storyToUse.content.uri || storyToUse.content.videoUrl || storyToUse.content.path;
      const isVideoContent = storyToUse.content.type?.includes('video') || (uri && uri.match(/\.(mp4|mov|avi|mkv|webm|flv)$/i));

      console.log('🚀 [STATUS_NAV] Navigating to:', storyId);

      navigation.navigate('MyPublishStory' as any, {
        screen: 'StatusStory' as any,
        params: {
          storyId: storyId,
          imageUrl: uri,
          isVideo: !!isVideoContent,
        } as any,
      } as any);
    } else {
      console.warn('⚠️ [STATUS_NAV] No story ID found for index:', currentIndex);
    }
  }, [navigation, activeStory]); // Keep activeStory in deps if we use it as fallback, but primarily rely on refs

  const editButtons = useMemo(
    () => [
      {
        icon: React.createElement(PalleteIcon),
        onPress: handleDone,
      },
      {
        icon: React.createElement(MusicIcon),
        onPress: () => {
          console.log('Music button pressed');
          updateUIState({ isSheetOpen: true });
          StoryMusicModalRef.current?.present();
        },
      },
      {
        icon: React.createElement(TextIcon),
        onPress: handleDone,
      },
      {
        icon: React.createElement(StickerSimileIcon),
        onPress: handleDone,
      },
      {
        icon: React.createElement(HistoryIconn),
        onPress: handleResetStory,
      },
    ],
    [handleDone, handleResetStory, updateUIState, StoryMusicModalRef]
  );

  const handleVideoLoad = useCallback(
    (data: { duration: number }) => {
      const videoLoadStartTime = Date.now();
      console.log('✅ [HANDLE_VIDEO_LOAD] ========== HANDLE VIDEO LOAD ==========');
      console.log('✅ [HANDLE_VIDEO_LOAD] Video loaded successfully! Duration from player:', {
        duration: data.duration,
        durationSeconds: data.duration,
        timestamp: new Date().toISOString()
      });
      if (data.duration && data.duration > 0) {
        const updateStartTime = Date.now();
        // Only set isPaused to false if story is active
        // If story is not active, keep it paused
        updatePlaybackState({ 
          videoDuration: data.duration, 
          isPaused: false // Video loaded, ready to play (will be controlled by isActive)
        });
        const updateEndTime = Date.now();
        console.log(`⏱️ [HANDLE_VIDEO_LOAD] updatePlaybackState took: ${updateEndTime - updateStartTime}ms`);
        console.log('✅ [HANDLE_VIDEO_LOAD] Video duration set:', {
          duration: data.duration,
          isPaused: false
        });
      } else {
        console.warn('⚠️ [HANDLE_VIDEO_LOAD] Video player returned invalid duration:', data.duration);
      }
      const videoLoadEndTime = Date.now();
      console.log(`⏱️ [HANDLE_VIDEO_LOAD] Total handleVideoLoad took: ${videoLoadEndTime - videoLoadStartTime}ms`);
      console.log('✅ [HANDLE_VIDEO_LOAD] ========== HANDLE VIDEO LOAD COMPLETE ==========');
    },
    [updatePlaybackState]
  );

  const handleVideoProgress = useCallback(
    (data: { currentTime: number; duration?: number }) => {
      // Sync progress bar with video playback
      // videoDuration from state is set in handleVideoLoad (in seconds)
      // Use videoDuration from state as primary source since onProgress might not always have duration
      const duration = videoDuration || data.duration;
      
      if (duration && duration > 0 && data.currentTime >= 0) {
        const progress = Math.min(Math.max(data.currentTime / duration, 0), 1);
        // Stop any running time-based animation and set progress directly to match video position
        progressAnim.stopAnimation();
        progressAnim.setValue(progress);
      }
      
      syncMusicWithVideo(!isPaused);
    },
    [isPaused, syncMusicWithVideo, progressAnim, videoDuration]
  );

  const handleVideoEnd = useCallback(() => {
    console.log('🎬 [VIDEO_END] Video playback completed - auto-advancing');
    // Set progress to 100% to trigger auto-advance in startAnimation callback
    progressAnim.setValue(1);
  }, [progressAnim]);

  const handleVideoError = useCallback((error: any) => {
    const errorCode = error?.error?.errorCode;
    const errorString = error?.error?.errorString || '';
    
    // Check if it's an unsupported format error (likely trying to play audio file as video)
    if (errorCode === '23003' || errorString.includes('UnrecognizedInputFormatException')) {
      console.warn('⚠️ Video player tried to play unsupported format (possibly audio file):', {
        errorCode,
        errorString: errorString.substring(0, 100)
      });
      // Don't log full error for this case - it's expected if audio file is passed
      return;
    }
    
    console.error('❌ VIDEO ERROR:', JSON.stringify(error, null, 2));
  }, []);

  const handleReplaceMusic = useCallback(() => {
    updateUIState({ isSheetOpen: true });
    StoryMusicModalRef.current?.present();
  }, [updateUIState, StoryMusicModalRef]);

  const handleDeleteMusic = useCallback(async () => {
    try {
      await stopMusic();
      setMusic(null);
    } catch (error) {
      console.error('Error deleting music:', error);
      setMusic(null);
    }
  }, [setMusic, stopMusic]);

  const handleCancelDeleteMusic = useCallback(() => {
    // No longer needed, but keeping for compatibility
  }, []);

  const handleConfirmDeleteMusic = useCallback(async () => {
    // No longer needed, but keeping for compatibility
    await handleDeleteMusic();
  }, [handleDeleteMusic]);

  return {
    removeStory,
    handleShareStory,
    handlePrivacyFun,
    handleNavigation,
    handleStatusNavigation,
    editButtons,
    handleVideoLoad,
    handleVideoProgress,
    handleVideoError,
    handleVideoEnd,
    handleReplaceMusic,
    handleDeleteMusic,
    handleCancelDeleteMusic,
    handleConfirmDeleteMusic,
  };
}

