import { useCallback, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import type { StoriesData } from 'navigation/screens/add-story';
import type { ActiveStoryData } from '../index';

const MAX_PREVIEW_TIME = 10000;

export function useStoryNavigation(
  stories: StoriesData | null,
  currentStoryIndex: number,
  setCurrentStoryIndex: (value: number | ((prev: number) => number)) => void,
  progressAnim: Animated.Value,
  setVideoDuration: (value: number | null) => void,
  videoDuration: number | null,
  isLongPress: boolean,
  videoPlayerRef: React.RefObject<any>,
  onStoryEnd?: (storyIndex: number) => void,
  customTapLeft?: (value: string) => void,
  user?: { user_id?: string } | null,
  stopMusic?: () => Promise<void>
) {
  const remainingTime = useRef(MAX_PREVIEW_TIME);

  const startAnimation = useCallback(
    (duration: number) => {
      const animInitStartTime = Date.now();
      console.log('🎬 [START_ANIMATION] ========== START ANIMATION CALLED ==========');
      console.log('🎬 [START_ANIMATION] Starting animation for story:', {
        currentStoryIndex,
        duration,
        durationSeconds: duration / 1000,
        hasVideoDuration: !!videoDuration,
        timestamp: new Date().toISOString()
      });
      
      // Stop previous animation
      const stopStartTime = Date.now();
      progressAnim.stopAnimation();
      progressAnim.setValue(0);
      const stopEndTime = Date.now();
      console.log(`⏱️ [START_ANIMATION] Stop/reset animation took: ${stopEndTime - stopStartTime}ms`);
      
      remainingTime.current = duration;
      
      const timingStartTime = Date.now();
      Animated.timing(progressAnim, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: false
      }).start(({ finished }) => {
        const animEndTime = Date.now();
        const animDuration = animEndTime - timingStartTime;
        console.log('🎬 [ANIMATION_FINISHED] Animation completed:', {
          finished,
          expectedDuration: duration,
          actualDuration: animDuration,
          difference: animDuration - duration,
          timestamp: new Date().toISOString()
        });
        
        if (finished) {
          const totalStories = stories?.content?.length ?? 0;
          const idx = currentStoryIndex;

          if (idx < totalStories - 1) {
            const advanceStartTime = Date.now();
            stopMusic?.();
            const nextIndex = idx + 1;
            console.log('⏭️ [AUTO_ADVANCE] ========== AUTO ADVANCE START ==========');
            console.log('⏭️ [AUTO_ADVANCE] Moving to next story:', { 
              currentIndex: idx, 
              nextIndex, 
              totalStories,
              timestamp: new Date().toISOString()
            });
            
            // Key: Completely reset all states
            const resetStartTime = Date.now();
            progressAnim.setValue(0);
            setVideoDuration(null);
            const resetEndTime = Date.now();
            console.log(`⏱️ [AUTO_ADVANCE] State reset took: ${resetEndTime - resetStartTime}ms`);
            
            // Force reset video player
            const videoResetStartTime = Date.now();
            if (videoPlayerRef.current) {
              try {
                videoPlayerRef.current.seek(0);
                // Stop current video
                if (typeof videoPlayerRef.current.stop === 'function') {
                  videoPlayerRef.current.stop();
                }
                if (typeof videoPlayerRef.current.reset === 'function') {
                  videoPlayerRef.current.reset();
                }
              } catch (error) {
                console.log('⚠️ Video player reset error:', error);
              }
            }
            const videoResetEndTime = Date.now();
            console.log(`⏱️ [AUTO_ADVANCE] Video reset took: ${videoResetEndTime - videoResetStartTime}ms`);
            
            // Use functional update to ensure using latest state
            setCurrentStoryIndex(nextIndex);
            const advanceEndTime = Date.now();
            console.log(`⏱️ [AUTO_ADVANCE] Total advance time: ${advanceEndTime - advanceStartTime}ms`);
            console.log('⏭️ [AUTO_ADVANCE] ========== AUTO ADVANCE END ==========');
          } else {
            stopMusic?.();
            progressAnim.setValue(1);
            console.log('🏁 [STORY_END] Last story reached, ending');
            console.log('🏁 [STORY_END] Calling onStoryEnd with index:', idx);
            console.log('🏁 [STORY_END] onStoryEnd callback exists:', !!onStoryEnd);
            if (onStoryEnd) {
              console.log('✅ [STORY_END] Calling onStoryEnd callback from animation finish');
              onStoryEnd(idx);
            } else {
              console.warn('⚠️ [STORY_END] onStoryEnd callback is not defined in animation finish!');
            }
          }
        }
      });
      const animInitEndTime = Date.now();
      console.log(`⏱️ [START_ANIMATION] Animation initialization took: ${animInitEndTime - animInitStartTime}ms`);
      console.log('🎬 [START_ANIMATION] ========== START ANIMATION COMPLETE ==========');
    },
    [progressAnim, stories?.content?.length, currentStoryIndex, setCurrentStoryIndex, setVideoDuration, onStoryEnd, stopMusic, videoPlayerRef]
  );

  const handleTapLeft = useCallback(() => {
    if (!isLongPress) {
      console.log('⬅️ [TAP_LEFT] Handling left tap');
      
      let shouldRestart = false;
      
      setCurrentStoryIndex((prevIndex) => {
        if (prevIndex > 0) {
          const newIndex = prevIndex - 1;
          console.log('⬅️ Moving to previous story:', { prevIndex, newIndex });
          return newIndex;
        } else {
          console.log('🔄 Restarting first story');
          shouldRestart = true;
          return prevIndex; // Stay at first story
        }
      });
      
      // Reset states
      progressAnim.setValue(0);
      setVideoDuration(null);
      
      // Reset video player
      if (videoPlayerRef.current) {
        try {
          videoPlayerRef.current.seek(0);
        } catch (error) {
          console.log('⚠️ Video player reset error:', error);
        }
      }
      
      // If at first story, restart animation
      if (shouldRestart) {
        const duration = videoDuration ? videoDuration * 1000 : MAX_PREVIEW_TIME;
        startAnimation(duration);
        customTapLeft && customTapLeft(user?.user_id as string);
      }
      
      // Stop music (non-blocking)
      stopMusic?.().catch(() => {});
    }
  }, [isLongPress, setCurrentStoryIndex, progressAnim, setVideoDuration, customTapLeft, user?.user_id, videoPlayerRef, stopMusic, videoDuration, startAnimation]);

  const handleTapRight = useCallback(() => {
    if (!isLongPress) {
      console.log('➡️ [TAP_RIGHT] Handling right tap');
      
      const totalStories = stories?.content?.length ?? 0;
      
      if (stories?.content && totalStories > 0) {
        setCurrentStoryIndex((prevIndex) => {
          if (prevIndex < totalStories - 1) {
            const newIndex = prevIndex + 1;
            console.log('➡️ Moving to next story:', { prevIndex, newIndex, totalStories });
            
            // Reset states for next story immediately
            progressAnim.setValue(0);
            setVideoDuration(null);
            
            // Reset video player
            if (videoPlayerRef.current) {
              try {
                videoPlayerRef.current.seek(0);
              } catch (error) {
                console.log('⚠️ Video player reset error:', error);
              }
            }
            
            return newIndex;
          } else {
            // At last story - end it to trigger next user navigation
            console.log('🏁 Last story reached, ending');
            console.log('🏁 Calling onStoryEnd with index:', prevIndex);
            console.log('🏁 onStoryEnd callback exists:', !!onStoryEnd);
            // Complete the progress animation
            progressAnim.setValue(1);
            // Call onStoryEnd immediately to trigger navigation to next user
            if (onStoryEnd) {
              console.log('✅ [TAP_RIGHT] Calling onStoryEnd callback');
              onStoryEnd(prevIndex);
            } else {
              console.warn('⚠️ [TAP_RIGHT] onStoryEnd callback is not defined!');
            }
            return prevIndex; // Stay at last story
          }
        });
      }
      
      // Stop music (non-blocking)
      stopMusic?.().catch(() => {});
    }
  }, [stories?.content?.length, isLongPress, setCurrentStoryIndex, progressAnim, setVideoDuration, stopMusic, videoPlayerRef, onStoryEnd, currentStoryIndex]);

  // Add reset function for complete story state reset
  const resetStoryState = useCallback(() => {
    console.log('🔄 [RESET_STORY_STATE] Resetting all story states');
    progressAnim.stopAnimation();
    progressAnim.setValue(0);
    setVideoDuration(null);
    
    if (videoPlayerRef.current) {
      try {
        videoPlayerRef.current.seek(0);
        if (typeof videoPlayerRef.current.stop === 'function') {
          videoPlayerRef.current.stop();
        }
      } catch (error) {
        console.log('⚠️ Video player reset error:', error);
      }
    }
  }, [progressAnim, setVideoDuration, videoPlayerRef]);

  return {
    startAnimation,
    handleTapLeft,
    handleTapRight,
    remainingTime,
    resetStoryState // Export reset function
  };
}

