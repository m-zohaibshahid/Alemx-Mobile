import React, { memo, useCallback, useRef, useState, useEffect, useMemo } from 'react';
import { View, TouchableOpacity, Animated, StyleSheet, ActivityIndicator } from 'react-native';
import FastImage from 'react-native-fast-image';
import StyledVideo from 'components/styled/video';
import BlurButton from 'components/blur-button';
import PlayReelsIcon from 'assets/svgs/search-feed/reels-play.svg';
import PauseReelsIcon from 'assets/svgs/pause-reels.svg';
import { ReelsData } from 'types/services/reels';
import convertToProxyURL from 'react-native-video-cache-control';


interface ReelsVideoPlayerProps {
  item: ReelsData;
  isActive: boolean;
  autoplay: boolean;
  isPaused: boolean;
  height: number;
  onPauseToggle: (id: number) => void;
  onPressOutside: () => void;
  onLoad: (duration: number) => void;
  onProgress: (currentTime: number) => void;
  onEnd?: () => void;
  videoRefs: React.MutableRefObject<Map<number, any>>;
  isManuallySeeking: boolean;
}

const ReelsVideoPlayer = memo<ReelsVideoPlayerProps>(
  ({ item, isActive, autoplay, isPaused, height, onPauseToggle, onPressOutside, onLoad, onProgress, onEnd, videoRefs, isManuallySeeking }) => {

    const [isButtonVisible, setIsButtonVisible] = useState(false);
    const [isVideoReady, setIsVideoReady] = useState(false);
    const [isBuffering, setIsBuffering] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Reset ready state when item changes
    useEffect(() => {
      setIsVideoReady(false);
      setIsBuffering(false);
    }, [item.id]);

    // Safety checks for URIs to prevent native crashes
    const getSafeUri = (val: any) => (typeof val === 'string' ? val : '');

    const rawVideoUrl = getSafeUri(item.reel_images?.[0]?.images?.image_url);
    // Use proxy URL for caching and faster loading
    const videoUri = useMemo(() => {
      if (!rawVideoUrl) return '';
      const uri = rawVideoUrl.startsWith('/') ? `file://${rawVideoUrl}` : rawVideoUrl;
      return convertToProxyURL({ url: uri });
    }, [rawVideoUrl]);
    
    // Improved poster logic: only fallback to image_url if it's NOT a video
    const posterUri = useMemo(() => {
      const cover = getSafeUri(item.cover);
      if (cover) return cover;
      
      const contentUrl = getSafeUri(item.reel_images?.[0]?.images?.image_url);
      if (!contentUrl) return '';
      
      // If contentUrl is a video, don't use it as a poster (to avoid black screen/load overhead)
      const videoExtensions = ['.mp4', '.mov', '.avi', '.MP4', '.mkv', '.webm', '.m4v'];
      const cleanUrl = contentUrl.split('?')[0].toLowerCase();
      const isActuallyVideo = videoExtensions.some(ext => cleanUrl.endsWith(ext));
      
      return isActuallyVideo ? '' : contentUrl;
    }, [item.cover, item.reel_images?.[0]?.images?.image_url]);

    // Auto-hide button after 2 seconds
    const scheduleHideButton = useCallback(() => {
      // Clear any existing timeout
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }

      // Show button immediately
      setIsButtonVisible(true);
      fadeAnim.setValue(1);

      // Hide after 2 seconds
      hideTimeoutRef.current = setTimeout(() => {
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(({ finished }) => {
          if (finished) {
            setIsButtonVisible(false);
          }
        });
      }, 2000);
    }, [fadeAnim]);

    // Cleanup timeout on unmount or when reel becomes inactive
    useEffect(() => {
      if (!isActive) {
        if (hideTimeoutRef.current) {
          clearTimeout(hideTimeoutRef.current);
        }
        setIsButtonVisible(false);
        fadeAnim.setValue(0);
      }

      return () => {
        if (hideTimeoutRef.current) {
          clearTimeout(hideTimeoutRef.current);
        }
      };
    }, [isActive, fadeAnim]);

    const handlePauseClick = useCallback(() => {
      onPauseToggle(item.id);
      onPressOutside();
      // Show button again when user taps
      scheduleHideButton();
    }, [item.id, onPauseToggle, onPressOutside, scheduleHideButton]);

    const handleScreenTap = useCallback(() => {
      // Toggle button visibility on screen tap
      // First tap shows button, second tap (when button is visible) pauses
      if (!isButtonVisible) {
        scheduleHideButton();
      } else {
        handlePauseClick();
      }
    }, [isButtonVisible, scheduleHideButton, handlePauseClick]);

    const videoRef = useRef<any>(null);

    // Throttle progress updates to avoid re-rendering the whole screen on every frame
    const lastProgressUpdateRef = useRef<number>(0);

    const handleVideoRef = useCallback(
      (ref: any) => {
        if (ref) {
          videoRef.current = ref;
          videoRefs.current.set(item.id, ref);
        }
      },
      [item.id, videoRefs]
    );

    // Only play if: active AND autoplay enabled AND not manually paused
    const shouldPause = !isActive || isPaused || !autoplay;

    return (
      <View style={{ height, width: '100%', backgroundColor: 'black' }}>
        <View className="flex-1 relative bg-black">
          {/* Background image to prevent black/blank screen before video loads */}
          <View style={StyleSheet.absoluteFill} className="items-center justify-center">
             <FastImage
              source={{ 
                uri: posterUri,
                priority: FastImage.priority.high 
              }}
              style={StyleSheet.absoluteFill}
              resizeMode={FastImage.resizeMode.cover}
            />
          </View>
          
          <StyledVideo
            ref={handleVideoRef}
            source={{ uri: videoUri }}
            resizeMode="cover"
            repeat={false}
            paused={shouldPause}
            hideShutterView={true}
            shutterColor="transparent"
            style={[StyleSheet.absoluteFill, { opacity: isVideoReady ? 1 : 0 }]}
            volume={1}
            ignoreSilentSwitch="ignore"
            playInBackground={false}
            playWhenInactive={false}
            allowsExternalPlayback={false}
            automaticallyWaitsToMinimizeStalling={true}
            onLoad={(meta) => onLoad(meta.duration)}
            onProgress={(progress) => {
              if (!isManuallySeeking) {
                onProgress(progress.currentTime);
              }
            }}
            onEnd={onEnd}
            onReadyForDisplay={() => setIsVideoReady(true)}
            onBuffer={({ isBuffering: bufferStatus }) => {
               setIsBuffering(bufferStatus);
            }}
            progressUpdateInterval={100}
            bufferConfig={{
              minBufferMs: 5000,
              maxBufferMs: 15000,
              bufferForPlaybackMs: 2500,
              bufferForPlaybackAfterRebufferMs: 5000
            }}
            onError={error => console.error('Video error:', error?.error || error)}
          />

          {isBuffering && (
            <View style={StyleSheet.absoluteFill} className="items-center justify-center z-10">
              <ActivityIndicator size="large" color="white" />
            </View>
          )}
          
          {/* Hit area for play/pause toggle – keep right side free for action buttons */}
          <TouchableOpacity
            onPress={handleScreenTap}
            activeOpacity={1}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              bottom: 0,
              width: '72%' // leave ~28% on the right for like/comment/share buttons
            }}
          />
        </View>

        {isActive && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: [{ translateX: -40 }, { translateY: -40 }],
              zIndex: 100,
              elevation: 10,
              opacity: fadeAnim, // Still controls visibility via opacity
            }}>
            <BlurButton
              icon={shouldPause ? <PlayReelsIcon /> : <PauseReelsIcon />}
              handleClick={() => {}} // Handled by parent overlay
              width={80}
              height={80}
              borderRadius={40}
            />
          </Animated.View>
        )}
      </View>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.item.id === nextProps.item.id &&
      prevProps.isActive === nextProps.isActive &&
      prevProps.autoplay === nextProps.autoplay &&
      prevProps.isPaused === nextProps.isPaused &&
      prevProps.height === nextProps.height &&
      prevProps.isManuallySeeking === nextProps.isManuallySeeking
    );
  }
);

ReelsVideoPlayer.displayName = 'ReelsVideoPlayer';

export default ReelsVideoPlayer;