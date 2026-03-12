import React, { memo, useMemo, useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { IS_IOS } from 'lib/constants/platform';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';
import type { ActiveStoryData } from '../index';
import MusicButtons from 'components/music_replace_btn';
import type { StoryMusic } from 'navigation/screens/add-story';

interface StoryContentProps {
  activeStory: ActiveStoryData | null;
  currentStoryIndex: number;
  isPaused: boolean;
  isMuted: boolean;
  music: StoryMusic | null;
  release: boolean;
  videoPlayerRef: React.RefObject<any>;
  onVideoLoad: (data: { duration: number }) => void;
  onVideoProgress: (data: { currentTime: number }) => void;
  onVideoError: (error: any) => void;
  onVideoEnd?: () => void;
  onReplaceMusic: () => void;
  onDeleteMusic: () => void;
  editButtons: Array<{ icon: React.ReactNode; onPress: () => void }>;
  onStoryLoaded?: () => void;
  onVideoReady?: () => void; // Add new callback for video ready
}

const StoryContent = memo<StoryContentProps>(({
  activeStory,
  currentStoryIndex,
  isPaused,
  isMuted,
  music,
  release,
  videoPlayerRef,
  onVideoLoad,
  onVideoProgress,
  onVideoError,
  onVideoEnd,
  onReplaceMusic,
  onDeleteMusic,
  editButtons,
  onStoryLoaded,
  onVideoReady // Add new prop
}) => {
  const { isStoryVideo, resolvedUri } = useMemo(() => {
    if (!activeStory || !activeStory.content) {
      return { isStoryVideo: false, resolvedUri: '' };
    }

    // Get URI first - we need it for all checks
    let uri = activeStory.content.uri || activeStory.content.videoUrl || activeStory.content.path || '';

    // Audio/music file extensions - explicitly exclude these
    const audioExtensions = ['.mp3', '.m4a', '.aac', '.wav', '.flac', '.ogg', '.wma'];

    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const videoExtensions = ['.mp4', '.mov', '.avi', '.m4v', '.mkv', '.webm', '.flv', '.wmv'];

    const uriWithoutParams = uri?.split('?')[0].split('#')[0] || '';
    const videoUrlWithoutParams = activeStory.content.videoUrl?.split('?')[0].split('#')[0] || '';

    // Check if URI is an audio file - if so, it's NOT a video
    const hasAudioExtension = audioExtensions.some(ext =>
      uriWithoutParams.toLowerCase().endsWith(ext) ||
      videoUrlWithoutParams.toLowerCase().endsWith(ext)
    );

    if (hasAudioExtension) {
      return { isStoryVideo: false, resolvedUri: '' };
    }

    const hasVideoExtension =
      videoExtensions.some(ext =>
        uriWithoutParams.toLowerCase().endsWith(ext) ||
        videoUrlWithoutParams.toLowerCase().endsWith(ext)
      );

    const hasVideoType =
      activeStory.content.type?.toLowerCase().startsWith('video/') ||
      activeStory.content.type?.toLowerCase() === 'video';

    const hasImageType =
      activeStory.content.type?.toLowerCase().startsWith('image/') ||
      activeStory.content.type?.toLowerCase() === 'image' ||
      activeStory.content.type?.toLowerCase() === 'image/jpeg' ||
      activeStory.content.type?.toLowerCase() === 'image/png';

    const isNotRawPhoto = activeStory.content.isRawPhoto === false;
    const isRawPhoto = activeStory.content.isRawPhoto === true;

    const hasImageExtension = imageExtensions.some(ext =>
      uriWithoutParams.toLowerCase().endsWith(ext) ||
      videoUrlWithoutParams.toLowerCase().endsWith(ext)
    );

    // Resolve URI format for Android/iOS
    if (uri && uri !== '') {
      if (IS_IOS) {
        // For iOS, handle ph:// and http URLs
        if (uri.startsWith('ph://')) {
          // Keep ph:// as is for iOS
        } else if (uri.startsWith('/')) {
          // Keep absolute path as is
        } else if (uri.startsWith('http')) {
          // Keep http URLs as is
        } else if (!uri.startsWith('file://') && !uri.startsWith('ph://')) {
          // Add file:// if needed
          uri = `file://${uri}`;
        }
      } else {
        // For Android, ensure file:// prefix for local files
        if (uri.startsWith('/') && !uri.startsWith('file://')) {
          uri = `file://${uri}`;
        } else if (!uri.startsWith('file://') && !uri.startsWith('http') && !uri.startsWith('content://')) {
          // If it's a local path without /, add file://
          uri = `file://${uri}`;
        }
      }
    }
    if (isRawPhoto) {
      return { isStoryVideo: false, resolvedUri: uri };
    }

    if (hasImageType) {
      return { isStoryVideo: false, resolvedUri: uri };
    }

    if (hasImageExtension) {
      return { isStoryVideo: false, resolvedUri: uri };
    }

    const isPhotosStoriesPath = uriWithoutParams.includes('/photos/') &&
      uriWithoutParams.includes('/stories/') &&
      !hasImageExtension &&
      !hasVideoExtension;


    const isVideo = (hasVideoExtension && !hasImageExtension && !hasAudioExtension) ||
      (hasVideoType && !hasImageExtension && !hasAudioExtension && !hasImageType) ||
      (isNotRawPhoto && !hasImageExtension && !hasAudioExtension && !hasImageType && (hasVideoExtension || hasVideoType)) ||
      (isPhotosStoriesPath && isNotRawPhoto && !hasImageExtension && !hasImageType); // In /photos/.../stories/ path, if isRawPhoto is false, try as video

    if (isVideo) {
    } else {
    }

    return { isStoryVideo: isVideo, resolvedUri: uri };
  }, [activeStory]);

  // For /photos/.../stories/ paths without extension, try video first, fallback to image if video fails
  const uriWithoutParams = activeStory?.content?.uri?.split('?')[0].split('#')[0] || '';
  const isPhotosStoriesPath = uriWithoutParams.includes('/photos/') &&
    uriWithoutParams.includes('/stories/') &&
    !uriWithoutParams.match(/\.(jpg|jpeg|png|gif|webp|heic|heif|mp4|mov|avi|mkv|webm|flv|m4v)$/i);

  const [videoFailed, setVideoFailed] = useState(false);
  const [shouldTryVideo, setShouldTryVideo] = useState(isStoryVideo);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  // Reset loading states when story changes
  useEffect(() => {
    setVideoFailed(false);
    setShouldTryVideo(isStoryVideo);
    setImageLoaded(false);
    setVideoReady(false);
  }, [activeStory?.content?.id, isStoryVideo]);

  // Track if we've already called onStoryLoaded to prevent infinite loops
  const hasCalledLoadedRef = useRef(false);
  const storyStartTimeRef = useRef<number | null>(null);
  const lastProgressTimeRef = useRef<number | null>(null);
  const stuckCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const previousStoryIdRef = useRef<number | string | undefined>(undefined);
  useEffect(() => {
    if (videoPlayerRef.current && isStoryVideo) {

      if (isPaused) {
        try {
          if (typeof videoPlayerRef.current.pause === 'function') {
            videoPlayerRef.current.pause();
          }
        } catch (error) {
          console.log('⚠️ [PAUSE] Error pausing video:', error);
        }
      } else {
        try {
          if (typeof videoPlayerRef.current.resume === 'function') {
            videoPlayerRef.current.resume();
          } else if (typeof videoPlayerRef.current.play === 'function') {
            videoPlayerRef.current.play();
          }
        } catch (error) {
          console.log('⚠️ [RESUME] Error resuming video:', error);
        }
      }
    }
  }, [isPaused, isStoryVideo, videoPlayerRef, currentStoryIndex, activeStory?.content?.id]);

  // Reset the ref when story changes and track start time
  useEffect(() => {
    const currentStoryId = activeStory?.content?.id;
    const isActualStoryChange = previousStoryIdRef.current !== currentStoryId;
    if (isActualStoryChange && previousStoryIdRef.current !== undefined && videoPlayerRef.current) {
      try {
        if (typeof videoPlayerRef.current.pause === 'function') {
          videoPlayerRef.current.pause();
        }
        if (typeof videoPlayerRef.current.stop === 'function') {
          videoPlayerRef.current.stop();
        }
        try {
          videoPlayerRef.current.seek(0);
        } catch (seekError) {
        }
      } catch (error) {
        // ignore
      }
    }

    // Update previous story ID
    previousStoryIdRef.current = currentStoryId;
    hasCalledLoadedRef.current = false;

    // Track story start time for stuck detection
    const now = Date.now();
    storyStartTimeRef.current = now;
    lastProgressTimeRef.current = now;

    if (stuckCheckIntervalRef.current) {
      clearInterval(stuckCheckIntervalRef.current);
    }

    stuckCheckIntervalRef.current = setInterval(() => {
      if (!isStoryVideo) {
        return;
      }

      if (storyStartTimeRef.current && lastProgressTimeRef.current) {
        const timeSinceStart = Date.now() - storyStartTimeRef.current;
        const timeSinceLastProgress = Date.now() - lastProgressTimeRef.current;
        if (timeSinceLastProgress > 2000 && timeSinceStart > 2000) {
          if (!isPaused && videoReady) {
          }
        }
      }
    }, 500);

    return () => {
      if (stuckCheckIntervalRef.current) {
        clearInterval(stuckCheckIntervalRef.current);
        stuckCheckIntervalRef.current = null;
      }
    };
  }, [currentStoryIndex, activeStory?.content?.id, isStoryVideo, videoReady, isPaused, videoPlayerRef]);

  useEffect(() => {
    const isLoaded = shouldTryVideo ? videoReady : imageLoaded;

    if (isLoaded && onStoryLoaded && !hasCalledLoadedRef.current && resolvedUri) {
      hasCalledLoadedRef.current = true;
      onStoryLoaded();
    } else if (isLoaded && !hasCalledLoadedRef.current && !resolvedUri) {
      hasCalledLoadedRef.current = true;
      onStoryLoaded?.();
    }
  }, [imageLoaded, videoReady, shouldTryVideo, resolvedUri]);

  useEffect(() => {
    if (isPhotosStoriesPath && !isStoryVideo && activeStory?.content?.isRawPhoto === false) {
      setShouldTryVideo(true);
    }
  }, [isPhotosStoriesPath, activeStory?.content?.isRawPhoto, activeStory?.content?.id, isStoryVideo, uriWithoutParams]);

  const shouldShowImage = videoFailed || (!shouldTryVideo && !isStoryVideo);
  useEffect(() => {
    if (resolvedUri && shouldShowImage && !isStoryVideo) {
      FastImage.preload([{ uri: resolvedUri }]);
    }
  }, [resolvedUri, shouldShowImage, isStoryVideo]);
  if (!activeStory || !activeStory.content) {
    return (
      <View className="w-full h-[90%] rounded-20 overflow-hidden" style={{ backgroundColor: '#000' }}>
        <View className="w-full h-full items-center justify-center">
          <Text className="text-white">No story content</Text>
        </View>
      </View>
    );
  }

  if (isStoryVideo && !resolvedUri && !shouldTryVideo) {
    return (
      <View className="w-full h-[90%] rounded-20 overflow-hidden" style={{ backgroundColor: '#000' }}>
        <Text className="text-white text-center">No video</Text>
      </View>
    );
  }

  return (
    <View className="w-full h-[90%] rounded-20 overflow-hidden" style={{ backgroundColor: '#000', pointerEvents: 'box-none' }}>
      {shouldTryVideo && !videoFailed ? (
        <View style={{ width: '100%', height: '100%', backgroundColor: '#000', pointerEvents: 'box-none' }}>
          <Video
            key={`video-${currentStoryIndex}-${activeStory?.content?.id || 'unknown'}-${resolvedUri?.substring(0, 50) || 'no-uri'}`} // Unique key for complete re-render on story change
            ref={videoPlayerRef}
            source={{ uri: resolvedUri }}
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: '#000'
            }}
            resizeMode="cover"
            repeat={false}
            paused={isPaused}
            volume={music ? 0 : isMuted ? 0 : 1}
            ignoreSilentSwitch="ignore"
            playInBackground={false}
            playWhenInactive={false}
            onLoad={(data) => {
              onVideoLoad(data);
            }}
            onLoadStart={() => {
              setVideoReady(false);
              lastProgressTimeRef.current = Date.now();
            }}
            onProgress={(data) => {
              lastProgressTimeRef.current = Date.now();
              onVideoProgress({
                currentTime: data.currentTime,
                duration: data.seekableDuration || data.playableDuration
              });
            }}
            onEnd={() => {
              if (onVideoEnd) {
                onVideoEnd();
              }
            }}
            onReadyForDisplay={() => {
              const readyStartTime = Date.now();
              if (storyStartTimeRef.current) {
                const timeToReady = readyStartTime - storyStartTimeRef.current;
              }

              setVideoReady(true);

              // Update progress time - video is ready
              lastProgressTimeRef.current = Date.now();

              if (videoPlayerRef.current && !isPaused) {
                try {
                  if (typeof videoPlayerRef.current.resume === 'function') {
                    videoPlayerRef.current.resume();
                    console.log('▶️ [VIDEO_READY] Video resumed - Story Index:', currentStoryIndex);
                  }
                  // Also try play() as fallback
                  if (typeof videoPlayerRef.current.play === 'function') {
                    videoPlayerRef.current.play();
                    console.log('▶️ [VIDEO_READY] Video played (fallback) - Story Index:', currentStoryIndex);
                  }
                } catch (error) {
                  console.log('⚠️ [VIDEO_READY] Error playing video:', error);
                }
              } else if (isPaused) {
              }
              if (onVideoReady) {
                onVideoReady();
              }

        
              if (onStoryLoaded && shouldTryVideo && !hasCalledLoadedRef.current) {
                hasCalledLoadedRef.current = true;
                onStoryLoaded();
              }
            }}
            onSeek={() => {
              if (!videoReady) {
                setVideoReady(true);
                if (onVideoReady) {
                  onVideoReady();
                }
              }
            }}
            onError={(error) => {
              const errorCode = error?.error?.errorCode;
              const errorString = error?.error?.errorString;

              console.error('❌ Video error:', { errorCode, errorString });

              // If video fails in /photos/.../stories/ path, it might be an image - fallback
              if (isPhotosStoriesPath) {
                setVideoFailed(true);
                setShouldTryVideo(false);
                if (onStoryLoaded && !hasCalledLoadedRef.current) {
                  hasCalledLoadedRef.current = true;
                  onStoryLoaded();
                }
                return; // Don't call onVideoError, just fallback to image
              }

              // Check for fatal errors
              const isFatalError = errorCode === '-11800' || errorString?.includes('decoder');

              if (isFatalError) {
                console.warn('⚠️ Fatal video error, falling back to image');
                setVideoFailed(true);
                setShouldTryVideo(false);
              } else {
                // For other errors, notify parent component
                onVideoError(error);
              }

              // Even on error, notify story is loaded to prevent stuck state
              if (onStoryLoaded && !hasCalledLoadedRef.current) {
                hasCalledLoadedRef.current = true;
                onStoryLoaded();
              }
            }}
            pointerEvents="none"
          />
        </View>
      ) : shouldShowImage ? (
        resolvedUri ? (
          <View pointerEvents="box-none" style={{ width: '100%', height: '100%' }}>
            <FastImage
              source={{ uri: resolvedUri }}
              className="w-full h-full object-cover rounded-20"
              resizeMode={FastImage.resizeMode.cover}
              onError={() => {
                console.error('❌ FastImage error loading photo:', {
                  uri: resolvedUri,
                  isRawPhoto: activeStory.content.isRawPhoto,
                  type: activeStory.content.type
                });
                setImageLoaded(false);
              }}
              onLoad={() => {
                const imageLoadStartTime = Date.now();
                setImageLoaded(true);
                if (onStoryLoaded && !shouldTryVideo && !hasCalledLoadedRef.current) {
                  hasCalledLoadedRef.current = true;
                  onStoryLoaded();
                }
                const imageLoadEndTime = Date.now();
              }}
              onLoadStart={() => {
                setImageLoaded(false);
                // Don't call onStoryLoaded here - it's already set to true in story change effect
                // This prevents duplicate calls and infinite loops
              }}
            />
          </View>
        ) : (
          <View className="w-full h-full bg-black items-center justify-center">
            <Text className="text-white">No image URI</Text>
          </View>
        )
      ) : null}

      {!release && (
        <View className="absolute left-0 bottom-0 w-full h-[100px] flex-row items-center justify-center">
          {editButtons.map((btn, idx) => (
            <TouchableOpacity
              key={idx}
              className="w-13 h-13 rounded-28 bg-[#00000066] justify-center items-center mx-2"
              onPress={btn.onPress}
            >
              {btn.icon}
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View
        style={{
          position: 'absolute',
          bottom: 164,
          left: 0,
          right: 0,
          zIndex: 10000,
          pointerEvents: 'box-none',
          elevation: 10000 // For Android
        }}
      >
        <MusicButtons
          music={music}
          onReplace={onReplaceMusic}
          onDelete={onDeleteMusic}
          position={{ left: 0, bottom: 0 }}
        />
      </View>

    </View>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.activeStory?.content?.id === nextProps.activeStory?.content?.id &&
    prevProps.activeStory?.content?.uri === nextProps.activeStory?.content?.uri &&
    prevProps.activeStory?.content?.videoUrl === nextProps.activeStory?.content?.videoUrl &&
    prevProps.currentStoryIndex === nextProps.currentStoryIndex &&
    prevProps.isPaused === nextProps.isPaused &&
    prevProps.isMuted === nextProps.isMuted &&
    prevProps.music?.uri === nextProps.music?.uri &&
    prevProps.release === nextProps.release
  );
});

StoryContent.displayName = 'StoryContent';

export default StoryContent;

