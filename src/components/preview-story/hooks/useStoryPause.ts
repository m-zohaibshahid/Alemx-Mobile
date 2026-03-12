import { useCallback, useRef } from 'react';
import { Animated } from 'react-native';
import TrackPlayer from 'react-native-track-player';

export function useStoryPause(
  setIsPaused: (value: boolean) => void,
  setIsLongPress: (value: boolean) => void,
  progressAnim: Animated.Value,
  syncMusicWithVideo: (isPlaying: boolean) => void,
  startAnimation: (duration: number) => void,
  remainingTime: React.MutableRefObject<number>
) {
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  const handlePressIn = useCallback(() => {
    longPressTimer.current = setTimeout(() => {
      setIsPaused(true);
      setIsLongPress(true);
      progressAnim.stopAnimation();
      syncMusicWithVideo(false);
    }, 200);
  }, [setIsPaused, setIsLongPress, progressAnim, syncMusicWithVideo]);

  const handlePressOut = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  const resumeStory = useCallback(() => {
    setIsPaused(false);
    setIsLongPress(false);
    startAnimation(remainingTime.current);
    syncMusicWithVideo(true);
  }, [setIsPaused, setIsLongPress, startAnimation, remainingTime, syncMusicWithVideo]);

  const playVideoAndMusic = useCallback(() => {
    setIsPaused(false);
    TrackPlayer.play();
  }, [setIsPaused]);

  // Cleanup on unmount
  const cleanup = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  return {
    handlePressIn,
    handlePressOut,
    resumeStory,
    playVideoAndMusic,
    cleanup,
    longPressTimer
  };
}


