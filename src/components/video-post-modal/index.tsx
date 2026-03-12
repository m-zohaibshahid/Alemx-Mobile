import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  GestureResponderEvent,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Slider from '@react-native-community/slider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import UserAvatar from 'components/avatar/user';
import StyledVideo from 'components/styled/video';
import type { VideoRef } from 'react-native-video';
import CaptionIcon from 'assets/svgs/captionsIcon.svg';
import ZoomInIcon from 'assets/svgs/zoomInScreenIcon.svg';
import ZoomOutIcon from 'assets/svgs/zoomOutIcon.svg';
import CloseIcon from 'assets/svgs/close.svg';
import PointsIcon from 'assets/svgs/points.svg';
import BackwardIcon from 'assets/svgs/video-backward.svg';
import ForwardIcon from 'assets/svgs/video-forward.svg';
import PlayIcon from 'assets/svgs/video-play.svg';
import PauseIcon from 'assets/svgs/video-pause.svg';
import VolumeIcon from 'assets/svgs/sound-icon.svg';
import MuteIcon from 'assets/svgs/no-sound-icon.svg';
import FullScreenIcon from 'assets/svgs/full-screen.svg';
import type { PopoverMenuItem } from 'components/popover-menu-modal';
import HqIcon from 'assets/svgs/hq.svg';
import Checkmark from 'assets/svgs/checkmark.svg';
import PostsPlaybackSpeed from 'assets/svgs/postsPlaybackSpeed.svg';

type ProfileInfo = {
  profile_photo?: string | null;
  username?: string;
  nickname?: string;
};

type VideoPlaybackConfig = {
  playbackRate?: number;
  maxBitRate?: number;
  selectedVideoTrack?: Record<string, unknown>;
  onBandwidthUpdate?: (data: { bitrate: number }) => void;
  onProgress?: (data: { currentTime: number }) => void;
  onLoad?: (data: any) => void;
};

interface VideoPostModalProps {
  visible: boolean;
  videoUrl: string;
  onClose: () => void;
  onPressMenu: () => void;
  onPressProfile: () => void;
  user: ProfileInfo;
  createdAt?: string;
  showHeader?: boolean;
  videoRef?: React.RefObject<VideoRef>;
  videoConfig?: VideoPlaybackConfig;
  menuVisible?: boolean;
  menuItems?: PopoverMenuItem[];
  onMenuClose?: () => void;
  videoQualityVisible?: boolean;
  onVideoQualityClose?: () => void;
  onQualitySelect?: (quality: string) => void;
  selectedQuality?: string;
  actualQuality?: string;
  playbackSpeedVisible?: boolean;
  onPlaybackSpeedClose?: () => void;
  onSpeedSelect?: (speed: string) => void;
  selectedSpeed?: string;
  downloadProgress?: number;
  isDownloading?: boolean;
  thumbnailUrl?: string;
  onCancelDownload?: () => void;
}

const AUTO_HIDE_DELAY = 3000;
const PROGRESS_UPDATE_MIN_INTERVAL = 200; // ms
const PROGRESS_UPDATE_MIN_DELTA = 0.2; // seconds

const QUALITY_BITRATES = {
  'Auto': 0,
  '1080p': 5000000,
  '720p': 2500000,
  '480p': 1000000,
  '360p': 500000,
  '144p': 250000
} as const;

const SPEEDS = ['0.25x', '0.50x', '0.75x', 'Default', '1.25x', '1.50x', '1.75x', '2.0x'] as const;

function VideoPostModal({
  visible,
  videoUrl,
  onClose,
  onPressMenu,
  onPressProfile,
  user,
  createdAt,
  showHeader = true,
  videoRef: externalVideoRef,
  videoConfig,
  menuVisible = false,
  menuItems = [],
  onMenuClose,
  videoQualityVisible = false,
  onVideoQualityClose,
  onQualitySelect,
  selectedQuality = 'Auto',
  actualQuality = 'Auto',
  playbackSpeedVisible = false,
  onPlaybackSpeedClose,
  onSpeedSelect,
  selectedSpeed = 'Default',
  downloadProgress = 0,
  isDownloading = false,
  thumbnailUrl,
  onCancelDownload
}: VideoPostModalProps) {

  const insets = useSafeAreaInsets();
  const safeTop = useMemo(() => {
    return Platform.OS === 'android' 
      ? (StatusBar.currentHeight || 0) 
      : insets.top;
  }, [insets.top]);

  const androidPaddingOffset = Platform.OS === 'android' ? 60 : 0;
  const internalVideoRef = useRef<VideoRef | null>(null);
  const videoRef = externalVideoRef ?? internalVideoRef;
  const hideTimer = useRef<NodeJS.Timeout | null>(null);
  const lastProgressRef = useRef<{ time: number; value: number }>({
    time: 0,
    value: 0
  });

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const previousQualityRef = useRef<string | undefined>(undefined);
  const lowLatencyBufferConfig = useMemo(
    () => ({
      minBufferMs: 1000, 
      maxBufferMs: 3000,
      bufferForPlaybackMs: 500,
      bufferForPlaybackAfterRebufferMs: 1000
    }),
    []
  );

  const proxyVideoUrl = useMemo(() => {
    if (!videoUrl) return '';
    try {
      // @ts-ignore - avoid import at top to keep focus
      const convertToProxyURL = require('react-native-video-cache-control').default;
      return convertToProxyURL({ url: videoUrl });
    } catch (e) {
      return videoUrl;
    }
  }, [videoUrl]);

  const safePosterUrl = useMemo(() => {
    if (!thumbnailUrl) return undefined;
    const lower = thumbnailUrl.toLowerCase();
    const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm'];
    if (videoExtensions.some(ext => lower.endsWith(ext))) return undefined;
    return thumbnailUrl;
  }, [thumbnailUrl]);

  const displayName = useMemo(
    () => user?.nickname || user?.username || 'User',
    [user?.nickname, user?.username]
  );

  const formattedDate = useMemo(() => {
    if (!createdAt) return '';
    const date = new Date(createdAt);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    }).format(date);
  }, [createdAt]);

  useEffect(() => {
    console.log(
      '[VideoPostModal] controlsVisible changed:',
      controlsVisible
    );
  }, [controlsVisible]);

  const {
    playbackRate = 1,
    maxBitRate,
    selectedVideoTrack,
    onBandwidthUpdate,
    onProgress: externalProgress,
    onLoad: externalLoad
  } = videoConfig ?? {};

  const formattedProgress = useMemo(() => {
    return `${formatTime(currentTime)} / ${formatTime(duration)}`;
  }, [currentTime, duration]);

  const sliderRange = useMemo(() => {
    const safeDuration = duration > 0 ? duration : Math.max(currentTime, 1);
    const safeValue = Math.min(currentTime, safeDuration);
    return {
      max: safeDuration,
      value: safeValue
    };
  }, [currentTime, duration]);
  const clearHideTimer = useCallback(() => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  }, []);

  const scheduleHide = useCallback(
    (shouldAutoHide: boolean) => {
      clearHideTimer();
      if (!shouldAutoHide) return;
      hideTimer.current = setTimeout(() => {
        setControlsVisible(false);
        hideTimer.current = null;
      }, AUTO_HIDE_DELAY);
    },
    [clearHideTimer]
  );

  const showControls = useCallback(
    (autoHide: boolean) => {
      setControlsVisible(true);
      scheduleHide(autoHide);
    },
    [scheduleHide]
  );

  const hideControls = useCallback(() => {
    clearHideTimer();
    setControlsVisible(false);
  }, [clearHideTimer]);

  const handleBackdropPress = useCallback(() => {
    console.log(
      '[VideoPostModal] handleBackdropPress',
      controlsVisible ? 'hiding controls' : 'showing controls'
    );
    if (controlsVisible) {
      hideControls();
    } else {
      showControls(true);
    }
  }, [controlsVisible, hideControls, showControls]);

  const handleBackdropPressWithEvent = useCallback(
    (event?: GestureResponderEvent) => {
      event?.stopPropagation?.();
      handleBackdropPress();
    },
    [handleBackdropPress]
  );


  const handleTogglePlay = useCallback(() => {
    setIsPlaying(prev => {
      const next = !prev;
      if (next) {
        showControls(true);
      } else {
        clearHideTimer();
        setControlsVisible(true);
      }
      return next;
    });
  }, [clearHideTimer, showControls]);

  const handleToggleMute = useCallback(() => {
    setIsMuted(prev => !prev);
    showControls(true);
  }, [showControls]);

  const handleToggleFullscreen = useCallback(() => {
    const player = videoRef.current;
    if (!player) return;

    if (isFullscreen) {
      player.dismissFullscreenPlayer?.();
    } else {
      player.presentFullscreenPlayer?.();
    }

    showControls(true);
  }, [isFullscreen, showControls, videoRef]);

  const handleSkip = useCallback(
    (offset: number) => {
      const target = Math.min(
        Math.max(currentTime + offset, 0),
        duration || currentTime + offset
      );
      videoRef.current?.seek?.(target);
      setCurrentTime(target);
      showControls(true);
    },
    [currentTime, duration, showControls]
  );

  const handleLoad = useCallback(
    (meta: { duration?: number }) => {
      const newDuration = meta?.duration ?? 0;
      setDuration(newDuration);
      // Don't reset currentTime to 0 if we're restoring after quality change
      if (currentTime === 0) {
        setCurrentTime(0);
      }
      // Initialize quality reference on first load
      if (selectedQuality && !previousQualityRef.current) {
        previousQualityRef.current = selectedQuality;
      }
      showControls(true);
      externalLoad?.(meta);
    },
    [externalLoad, showControls, selectedQuality, currentTime]
  );

  const handleProgress = useCallback(
    (progress: { currentTime: number }) => {
      if (isScrubbing) return;

      const now = Date.now();
      const elapsed = now - lastProgressRef.current.time;
      const delta = Math.abs(progress.currentTime - lastProgressRef.current.value);

      if (
        elapsed >= PROGRESS_UPDATE_MIN_INTERVAL ||
        delta >= PROGRESS_UPDATE_MIN_DELTA ||
        progress.currentTime === 0 ||
        progress.currentTime >= duration
      ) {
        lastProgressRef.current = {
          time: now,
          value: progress.currentTime
        };
        setCurrentTime(progress.currentTime);
        externalProgress?.(progress);
      }
    },
    [duration, externalProgress, isScrubbing]
  );

  const handleEnd = useCallback(() => {
    if (!isPlaying) return;
    videoRef.current?.seek?.(0);
  }, [isPlaying]);

  const handleToggleCaptions = useCallback(() => {
    console.log('Toggle captions (not implemented)');
    showControls(true);
  }, [showControls]);

  const handleZoomIn = useCallback(() => {
    console.log('Zoom in (not implemented)');
    showControls(true);
  }, [showControls]);

  const handleZoomOut = useCallback(() => {
    console.log('Zoom out (not implemented)');
    showControls(true);
  }, [showControls]);

  const handleSliderStart = useCallback(() => {
    setIsScrubbing(true);
    clearHideTimer();
    setControlsVisible(true);
  }, [clearHideTimer]);

  const handleSliderChange = useCallback((value: number) => {
    setCurrentTime(value);
  }, []);

  const handleSliderComplete = useCallback(
    (value: number) => {
      setIsScrubbing(false);
      videoRef.current?.seek?.(value);
      setCurrentTime(value);
      showControls(true);
    },
    [showControls]
  );

  useEffect(() => {
    if (!visible) {
      clearHideTimer();
      setIsPlaying(true);
      setIsMuted(false);
      setDuration(0);
      setCurrentTime(0);
      setControlsVisible(false);
      return;
    }

    setControlsVisible(true);
    lastProgressRef.current = { time: 0, value: 0 };
    setIsPlaying(true);
    showControls(true);

    return () => {
      clearHideTimer();
    };
  }, [clearHideTimer, showControls, visible]);

  // Initialize previous quality on video load
  useEffect(() => {
    if (selectedQuality && !previousQualityRef.current) {
      previousQualityRef.current = selectedQuality;
    }
  }, [selectedQuality]);

  // When quality changes, update video track without restarting playback
  useEffect(() => {
    if (!videoRef.current || !selectedVideoTrack || !visible || currentTime === 0) return;

    // Check if quality actually changed
    const currentQuality = selectedQuality || 'Auto';
    if (previousQualityRef.current === currentQuality) {
      return; // No change, skip update
    }

    const savedTime = currentTime;
    const wasPlaying = isPlaying;

    // Update previous quality reference
    previousQualityRef.current = currentQuality;
    if (savedTime > 0) {
      const restoreTimer = setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.seek?.(savedTime);
          if (wasPlaying) {
            setIsPlaying(true);
          }
        }
      }, 300);

      return () => {
        clearTimeout(restoreTimer);
      };
    }
  }, [selectedVideoTrack, maxBitRate, selectedQuality, currentTime, isPlaying, visible]);


  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  const bottomButtons = useMemo(
    () => [
      {
        key: 'mute',
        onPress: handleToggleMute,
        icon: isMuted ? (
          <MuteIcon />
        ) : (
          <VolumeIcon />
        )
      },
      //   {
      //     key: 'fullscreen',
      //     onPress: handleToggleFullscreen,
      //     icon: <FullScreenIcon  />
      //   },
      {
        key: 'captions',
        onPress: handleToggleCaptions,
        icon: <CaptionIcon />
      },
      {
        key: 'zoom-in',
        onPress: handleZoomIn,
        icon: <ZoomInIcon />
      },
      {
        key: 'zoom-out',
        onPress: handleToggleFullscreen,
        icon: <ZoomOutIcon />
      }
    ],
    [
      handleToggleCaptions,
      handleToggleFullscreen,
      handleToggleMute,
      handleZoomIn,
      handleZoomOut,
      isMuted
    ]
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      statusBarTranslucent
      presentationStyle={Platform.OS === 'ios' ? 'overFullScreen' : undefined}>
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />
      <View style={styles.modalContainer}>
        <View style={styles.videoWrapper}>
          <View style={styles.videoContainer}>
            <StyledVideo
              ref={videoRef}
              source={{ uri: proxyVideoUrl }}
              style={styles.video}
              resizeMode="contain"
              muted={isMuted}
              paused={!isPlaying}
              rate={playbackRate}
              maxBitRate={maxBitRate}
              selectedVideoTrack={selectedVideoTrack as any}
              onBandwidthUpdate={onBandwidthUpdate as any}
              onLoad={handleLoad}
              onProgress={handleProgress}
              onEnd={handleEnd}
              onReadyForDisplay={() => setIsVideoReady(true)}
              poster={safePosterUrl}
              posterResizeMode="contain"
              bufferConfig={lowLatencyBufferConfig}
              repeat
              controls={false}
              onFullscreenPlayerWillPresent={() => setIsFullscreen(true)}
              onFullscreenPlayerDidPresent={() => setIsFullscreen(true)}
              onFullscreenPlayerWillDismiss={() => setIsFullscreen(false)}
              onFullscreenPlayerDidDismiss={() => setIsFullscreen(false)}
            />
            {!isVideoReady && safePosterUrl && (
              <View style={StyleSheet.absoluteFill} pointerEvents="none">
                <Image
                  source={{ uri: safePosterUrl }}
                  style={styles.video}
                  resizeMode="contain"
                />
              </View>
            )}
          </View>
          {Platform.OS === 'android' ? (
            !controlsVisible ? (
              <Pressable
                style={styles.touchOverlay}
                onPress={handleBackdropPressWithEvent}
                pointerEvents="auto"
              />
            ) : null
          ) : (
            <Pressable
              style={styles.touchOverlay}
              onPress={handleBackdropPressWithEvent}
            />
          )}
        </View>

        {controlsVisible && (
          <>
            {/* Header Overlay - Fix: Use fixed container to stop flickering */}
            <View
              pointerEvents="box-none"
              style={[
                styles.headerOverlay,
                { paddingTop: Math.max(safeTop, 20) } // Ensure minimum stable padding
              ]}>
              <View style={styles.headerRow} pointerEvents="box-none">
                <View style={styles.headerUserContainer} pointerEvents="box-none">
                  {showHeader ? (
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={styles.headerUser}
                      onPress={event => {
                        event.stopPropagation();
                        onPressProfile();
                      }}
                      hitSlop={HIT_SLOP}>
                      <UserAvatar
                        category="GRAY"
                        className="w-10 h-10"
                        source={
                          user?.profile_photo
                            ? { uri: user.profile_photo }
                            : undefined
                        }
                      />
                      <View style={styles.headerTextWrapper}>
                        <Text style={styles.headerName}>{displayName}</Text>
                        {!!formattedDate && (
                          <Text style={styles.headerDate}>{formattedDate}</Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  ) : null}
                </View>
                <View style={styles.headerActions} pointerEvents="box-none">
                  <TouchableOpacity
                    onPress={event => {
                      event.stopPropagation();
                      showControls(isPlaying);
                      onPressMenu();
                    }}
                    hitSlop={HIT_SLOP}
                    style={styles.headerActionButton}
                    activeOpacity={0.7}>
                    <PointsIcon color='#FFFFFF' />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={event => {
                      event.stopPropagation();
                      handleClose();
                    }}
                    hitSlop={HIT_SLOP}
                    style={[styles.headerActionButton, styles.closeButton]}
                    activeOpacity={0.7}>
                    <CloseIcon />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <View
              pointerEvents="none"
              style={[
                styles.headerOverlay,
                styles.topShadow,
                {
                  paddingTop: showHeader
                    ? safeTop + 60 + androidPaddingOffset
                    : safeTop + 8 + androidPaddingOffset
                }
              ]}
            />

            <View pointerEvents="box-none" style={styles.middleControls}>
              <TouchableOpacity
                onPress={event => {
                  event.stopPropagation();
                  handleSkip(-15);
                }}
                hitSlop={HIT_SLOP}
                activeOpacity={0.7}>
                <BackwardIcon width={46} height={46} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={event => {
                  event.stopPropagation();
                  handleTogglePlay();
                }}
                hitSlop={HIT_SLOP}
                style={styles.playButton}
                activeOpacity={0.7}>
                {isPlaying ? (
                  <PauseIcon width={50} height={50} />
                ) : (
                  <PlayIcon width={50} height={50} />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={event => {
                  event.stopPropagation();
                  handleSkip(15);
                }}
                hitSlop={HIT_SLOP}
                activeOpacity={0.7}>
                <ForwardIcon width={46} height={46} />
              </TouchableOpacity>
            </View>

            <LinearGradient
              colors={['transparent', 'transparent']}
              pointerEvents="box-none"
              style={[
                styles.bottomOverlay,
                { paddingBottom: insets.bottom + 32 }
              ]}>
              <View style={styles.bottomRow}
                className='pr-6' pointerEvents="box-none">
                <Text style={styles.progressText}>{formattedProgress}</Text>
                <View style={styles.bottomActions} pointerEvents="box-none">
                  {bottomButtons.map((button, index) => (
                    <TouchableOpacity
                      key={button.key}
                      onPress={event => {
                        event.stopPropagation();
                        button.onPress();
                      }}
                      hitSlop={HIT_SLOP}
                      style={index === 0 ? undefined : styles.bottomIconRight}
                      activeOpacity={0.7}>
                      {button.icon}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={sliderRange.max}
                value={sliderRange.value}
                minimumTrackTintColor="#FF3B30"
                maximumTrackTintColor="rgba(255,255,255,0.25)"
                thumbTintColor="#FF3B30"
                onSlidingStart={handleSliderStart}
                onValueChange={handleSliderChange}
                onSlidingComplete={handleSliderComplete}
                onTouchStart={event => event.stopPropagation()}
                onTouchMove={event => event.stopPropagation()}
                onTouchEnd={event => event.stopPropagation()}
              />
            </LinearGradient>
          </>
        )}

        {/* Popover Menu rendered inside Modal for iOS compatibility */}
        {menuVisible && menuItems && Array.isArray(menuItems) && menuItems.length > 0 && (
          <>
            <TouchableOpacity
              activeOpacity={1}
              onPress={onMenuClose}
              style={{
                ...StyleSheet.absoluteFillObject,
                zIndex: 9999,
                backgroundColor: 'rgba(0, 0, 0, 0.3)'
              }}
            />
            <View
              pointerEvents="box-none"
              style={{
                position: 'absolute',
                top: showHeader ? safeTop + 58 : safeTop + 50,
                right: 12,
                zIndex: 10000
              }}
            >
              <View
                className="rounded-2xl backdrop-blur-[60px] opacity-100 py-2"
                style={{
                  minWidth: 240,
                  backgroundColor: '#2b3136',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 8
                }}
              >
                {menuItems.map((btn, index) => (
                  <View key={btn.text}>
                    <TouchableOpacity
                      className="flex-row items-center py-3 px-3 rounded-lg active:bg-blue-2"
                      onPress={() => {
                        if (btn.closeOnPress !== false) {
                          onMenuClose?.();
                        }
                        btn.onPress?.();
                      }}
                    >
                      {btn.icon}
                      <Text
                        className="text-base font-normal text-lm-primary ml-3 flex-1"
                        style={{ color: btn.textColor || undefined }}
                      >
                        {btn.text}
                      </Text>
                      {btn.showIndicator && (
                        <View
                          className="w-3 h-3 rounded-full mr-2"
                          style={{
                            backgroundColor: btn.indicatorColor || '#717171'
                          }}
                        />
                      )}
                    </TouchableOpacity>
                    {index < menuItems.length - 1 && (
                      <View className="h-px bg-gray-600" />
                    )}
                  </View>
                ))}
              </View>
            </View>
          </>
        )}

        {/* Video Quality Modal rendered inside Modal for iOS compatibility */}
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 9999,
            opacity: videoQualityVisible ? 1 : 0,
            pointerEvents: videoQualityVisible ? 'auto' : 'none'
          }}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={onVideoQualityClose}
            style={{
              ...StyleSheet.absoluteFillObject,
              backgroundColor: 'rgba(0, 0, 0, 0.5)'
            }}
          />
          <View
            pointerEvents="box-none"
            style={{
              position: 'absolute',
              top: showHeader ? insets.top + 58 : insets.top + 50,
              right: 12,
              zIndex: 10000
            }}
          >
            <View
              className="rounded-2xl backdrop-blur-[60px] opacity-100 py-2"
              style={{
                minWidth: 240,
                backgroundColor: '#2b3136',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 8
              }}
            >
              {Object.keys(QUALITY_BITRATES).map((quality, index) => (
                <View key={quality}>
                  <TouchableOpacity
                    className="flex-row items-center py-3 px-3 rounded-lg active:bg-blue-2"
                    onPress={() => {
                      onQualitySelect?.(quality);
                      onVideoQualityClose?.();
                    }}
                  >
                    <HqIcon color="#FFFFFF" />
                    <Text className="text-base font-normal text-lm-primary ml-3 flex-1" style={{ color: '#FFFFFF' }}>
                      {quality}
                    </Text>
                    {selectedQuality === quality && (
                      <Checkmark color="#FFFFFF" />
                    )}
                  </TouchableOpacity>
                  {index < Object.keys(QUALITY_BITRATES).length - 1 && (
                    <View className="h-px bg-gray-600" />
                  )}
                </View>
              ))}
              <View className="h-px bg-gray-600" />
              <TouchableOpacity
                className="flex-row items-center py-3 px-3 rounded-lg active:bg-blue-2"
                onPress={onVideoQualityClose}
              >
                <CloseIcon color="#FF8000" />
                <Text className="text-base font-normal text-lm-primary ml-3 flex-1" style={{ color: '#FF8000' }}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Playback Speed Modal rendered inside Modal for iOS compatibility */}
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 9999,
            opacity: playbackSpeedVisible ? 1 : 0,
            pointerEvents: playbackSpeedVisible ? 'auto' : 'none'
          }}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={onPlaybackSpeedClose}
            style={{
              ...StyleSheet.absoluteFillObject,
              backgroundColor: 'rgba(0, 0, 0, 0.5)'
            }}
          />
          <View
            pointerEvents="box-none"
            style={{
              position: 'absolute',
              top: showHeader ? insets.top + 58 : insets.top + 50,
              right: 12,
              zIndex: 10000
            }}
          >
            <View
              className="rounded-2xl backdrop-blur-[60px] opacity-100 py-2"
              style={{
                minWidth: 240,
                backgroundColor: '#2b3136',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 8
              }}
            >
              {SPEEDS.map((speed, index) => (
                <View key={speed}>
                  <TouchableOpacity
                    className="flex-row items-center py-3 px-3 rounded-lg active:bg-blue-2"
                    onPress={() => {
                      onSpeedSelect?.(speed);
                      onPlaybackSpeedClose?.();
                    }}
                  >
                    {selectedSpeed === speed ? (
                      <Checkmark color="#FFFFFF" />
                    ) : (
                      <PostsPlaybackSpeed color="#FFFFFF" />
                    )}
                    <Text className="text-base font-normal text-lm-primary ml-3 flex-1" style={{ color: '#FFFFFF' }}>
                      {speed}
                    </Text>
                  </TouchableOpacity>
                  {index < SPEEDS.length - 1 && (
                    <View className="h-px bg-gray-600" />
                  )}
                </View>
              ))}
              <View className="h-px bg-gray-600" />
              <TouchableOpacity
                className="flex-row items-center py-3 px-3 rounded-lg active:bg-blue-2"
                onPress={onPlaybackSpeedClose}
              >
                <CloseIcon color="#FF8000" />
                <Text className="text-base font-normal text-lm-primary ml-3 flex-1" style={{ color: '#FF8000' }}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      {/* Download Progress - inline so it shows on iOS (shared modal was not showing on iOS) */}
      {isDownloading && (
        <View
          style={{
            position: 'absolute',
            top: 120,
            left: 24,
            right: 24,
            zIndex: 10000,
            alignItems: 'center',
          }}
        >
          <View
            style={{
              width: '100%',
              height: 44,
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderRadius: 16,
              flexDirection: 'row',
              alignItems: 'center',
              overflow: 'hidden',
              paddingTop: 4,
              paddingBottom: 4,
              paddingLeft: 12,
              paddingRight: 12,
              borderWidth: 1,
              borderColor: 'rgba(255, 255, 255, 0.1)',
            }}
          >
            {/* Progress Fill Background */}
            <View
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                bottom: 0,
                width: `${downloadProgress}%`,
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
              }}
            />

            {/* Thumbnail */}
            {thumbnailUrl ? (
              <Image
                source={{ uri: thumbnailUrl }}
                style={{ width: 36, height: 36, borderRadius: 12, marginRight: 12, backgroundColor: '#333' }}
                resizeMode="cover"
              />
            ) : (
              <View style={{ width: 36, height: 36, borderRadius: 12, marginRight: 12, backgroundColor: '#444' }} />
            )}

            {/* Text Content */}
            <View style={{ flex: 1, justifyContent: 'center' }}>
              <Text style={{ color: 'white', fontSize: 13, fontWeight: '500' }}>
                Downloading...
              </Text>
            </View>

            {/* Close Button */}
            <TouchableOpacity onPress={onCancelDownload} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} style={{ padding: 4 }}>
              <CloseIcon width={16} height={16} color="rgba(255, 255, 255, 0.6)" />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Modal>
  );
}

function formatTime(value: number) {
  const totalSeconds = Math.max(0, Math.floor(value));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

const HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 };

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#000'
  },
  videoWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000'
  },
  videoContainer: {
    width: '100%',
    flex: 1,
    overflow: 'hidden'
  },
  touchOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
    ...(Platform.OS === 'android' && {
      pointerEvents: 'auto'
    })
  },
  video: {
    width: '100%',
    height: '100%',
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120, // ✅ Fixed height instead of bottom: 0 to stabilize layout
    flexDirection: 'row',
    paddingHorizontal: 15,
    alignItems: 'flex-start',
    zIndex: 10,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%'
  },
  headerUserContainer: {
    flexDirection: 'row',
    alignItems: 'center',

  },
  topShadow: {
    paddingBottom: 0,
    zIndex: 1,
    elevation: 2
  },
  headerUser: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12
  },
  headerTextWrapper: {
    marginLeft: 12
  },
  headerName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600'
  },
  headerDate: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    marginTop: 2
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 20,
  },
  headerActionButton: {
    marginLeft: 18
  },
  closeButton: {
    marginLeft: 18
  },
  middleControls: {
    position: 'absolute',
    top: '45%',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 40,
    zIndex: 10
  },
  playButton: {
    marginHorizontal: 20
  },
  bottomOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    zIndex: 10
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500'
  },
  bottomActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bottomIconRight: {
    marginLeft: 18
  },
  slider: {
    width: '100%',
    height: 32,
    marginBottom: 20
  }
});

export default memo(VideoPostModal);

