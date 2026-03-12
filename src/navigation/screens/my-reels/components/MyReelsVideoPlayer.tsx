import React, { useRef, useState, useCallback, useEffect, memo } from 'react';
import { View } from 'react-native';
import TrackPlayer from 'react-native-track-player';
import StyledVideo from 'components/styled/video';
import { ReelsData } from 'types/services/reels';

type Props = {
  item: ReelsData;
  isActive: boolean;
  videoUri: string;
  onVideoEnd?: () => void;
  onVideoLoad?: (duration: number) => void;
  onVideoProgress?: (currentTime: number, duration: number) => void;
  flashListRef?: any;
  height: number;
  currentIndex: number;
  reelsData: ReelsData[];
};

const MyReelsVideoPlayerComponent: React.FC<Props> = ({
  item,
  isActive,
  videoUri,
  onVideoEnd,
  onVideoLoad,
  onVideoProgress,
  flashListRef,
  height,
  currentIndex,
  reelsData
}) => {
  const videoRef = useRef<any>(null);
  const [isPaused, setIsPaused] = useState(false);
  const isManuallySeekingRef = useRef(false);
  const durationRef = useRef(0);
  const currentTimeRef = useRef(0);

  // Expose video ref to parent if needed
  useEffect(() => {
    if (videoRef.current) {
      // Store ref in parent's videoRefs map if needed
    }
  }, [videoRef.current]);

  // Handle pause/play toggle
  const handleTogglePause = useCallback(() => {
    setIsPaused(prev => {
      const newPaused = !prev;
      
      // Control video directly
      if (videoRef.current) {
        try {
          if (newPaused) {
            videoRef.current.pause();
            (TrackPlayer as any).pause();
          } else {
            videoRef.current.resume();
            (TrackPlayer as any).play();
          }
        } catch (error) {
          console.error('Error controlling video:', error);
        }
      }
      
      return newPaused;
    });
  }, []);

  // Auto-play next reel when current ends
  const handleVideoEnd = useCallback(() => {
    if (isActive && item.id === reelsData[currentIndex]?.id) {
      const nextIndex = currentIndex + 1;
      if (nextIndex < reelsData.length && flashListRef) {
        setTimeout(() => {
          try {
            flashListRef?.scrollToIndex({
              index: nextIndex,
              animated: true
            });
          } catch (error) {
            const offset = nextIndex * height;
            flashListRef?.scrollToOffset({
              offset,
              animated: true
            });
          }
        }, 300);
      }
    }
    onVideoEnd?.();
  }, [isActive, item.id, currentIndex, reelsData, flashListRef, height, onVideoEnd]);

  // Pause when not active
  useEffect(() => {
    if (!isActive && videoRef.current && !isPaused) {
      videoRef.current.pause();
      setIsPaused(true);
    }
  }, [isActive, isPaused]);

  return (
    <StyledVideo
      ref={videoRef}
      source={{ uri: videoUri }}
      resizeMode='cover'
      paused={!isActive || isPaused}
      style={{ height: '100%', width: '100%' }}
      volume={0}
      muted={true}
      playInBackground={false}
      playWhenInactive={false}
      onLoad={meta => {
        if (isActive && meta?.duration) {
          durationRef.current = meta.duration;
          onVideoLoad?.(meta.duration);
        }
      }}
      onProgress={progress => {
        if (!isManuallySeekingRef.current && isActive) {
          currentTimeRef.current = progress.currentTime;
          onVideoProgress?.(progress.currentTime, durationRef.current);
        }
      }}
      onEnd={handleVideoEnd}
      onError={error => {
        console.error('Video error in MyReelsVideoPlayer:', error);
      }}
    />
  );
};

// Export both component and pause handler
export const MyReelsVideoPlayer = memo(MyReelsVideoPlayerComponent);
export type MyReelsVideoPlayerRef = {
  togglePause: () => void;
  isPaused: boolean;
};

