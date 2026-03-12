import React, { useRef, useState, useCallback, useEffect, memo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Dimensions, Animated } from 'react-native';
import { BlurView } from '@react-native-community/blur';
import Slider from '@react-native-community/slider';
import TrackPlayer from 'react-native-track-player';
import StyledVideo from 'components/styled/video';
import UserAvatar from 'components/avatar/user';
import ReelsTagText from 'components/reels-tag-text';
import IconButton from 'components/icon-button';
import BlurButton from 'components/blur-button';
import { IS_IOS } from 'lib/constants/platform';
import { ReelsData } from 'types/services/reels';
import { debounce } from 'lib/utils/debounce';
import ChatReelsIcon from 'assets/svgs/chat-reels.svg';
import HeartFullReelsIcon from 'assets/svgs/heart-full-reels.svg';
import HeartReelsIcon from 'assets/svgs/heart-reels.svg';
import PersonReelsIcon from 'assets/svgs/person-reels.svg';
import MarkerReelsIcon from 'assets/svgs/marker-reels.svg';
import PointsIcon from 'assets/svgs/points.svg';
import PlayReelsIcon from 'assets/svgs/search-feed/reels-play.svg';
import PauseReelsIcon from 'assets/svgs/pause-reels.svg';
import ShareReelsIcon from 'assets/svgs/share-reels.svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type Props = {
  item: ReelsData;
  isActive: boolean;
  isVideo: boolean;
  videoUri: string;
  // Social interaction callbacks (only these from parent)
  onPressLike: () => void;
  onPressComments: () => void;
  onPressShare: () => void;
  onPressProfile: () => void;
  onPressTaggedPeople: () => void;
  onPressLocation: () => void;
  onPollToggle: () => void;
  onToggleMenu: () => void;
  onPressOutside: () => void;
  // Video navigation (for auto-play next)
  flashListRef?: any;
  height: number;
  currentIndex: number;
  reelsData: ReelsData[];
  onVideoEnd?: () => void;
};

const MyReelsVideoOverlayComponent: React.FC<Props> = ({
  item,
  isActive,
  isVideo,
  videoUri,
  onPressLike,
  onPressComments,
  onPressShare,
  onPressProfile,
  onPressTaggedPeople,
  onPressLocation,
  onPollToggle,
  onToggleMenu,
  onPressOutside,
  flashListRef,
  height,
  currentIndex,
  reelsData,
  onVideoEnd
}) => {
  // Video state management (internal to this component)
  const videoRef = useRef<any>(null);
  const previewRef = useRef<any>(null);
  // ✅ Initialize isPaused based on isActive to ensure proper initial state
  const [isPaused, setIsPaused] = useState(!isActive);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const [previewPosition, setPreviewPosition] = useState(0);
  const [isSliderVisible, setIsSliderVisible] = useState(true);

  // Video progress refs (won't trigger re-renders)
  const durationRef = useRef(0);
  const currentTimeRef = useRef(0);
  const isManuallySeekingRef = useRef(false);

  // UI state for slider only
  const [sliderCurrentTime, setSliderCurrentTime] = useState(0);
  const [sliderDuration, setSliderDuration] = useState(0);

  // Debounced slider update
  const updateSliderDebounced = useRef(
    debounce((currentTime: number, duration: number) => {
      setSliderCurrentTime(currentTime);
      setSliderDuration(duration);
    }, 100)
  ).current;

  // State for button visibility
  const [isButtonVisible, setIsButtonVisible] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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

  // Handle pause/play toggle logic
  const performTogglePause = useCallback(() => {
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
          // Silent fail
        }
      }

      return newPaused;
    });
    onPressOutside();
    scheduleHideButton();
  }, [onPressOutside, scheduleHideButton]);

  const handleScreenTap = useCallback(() => {
    // Toggle button visibility on screen tap
    // First tap shows button, second tap (when button is visible) pauses
    if (!isButtonVisible) {
      scheduleHideButton();
    } else {
      performTogglePause();
    }
  }, [isButtonVisible, scheduleHideButton, performTogglePause]);

  // Handle seek
  const handleSeek = useCallback((value: number) => {
    if (videoRef.current) {
      isManuallySeekingRef.current = true;
      videoRef.current.seek(value);
      currentTimeRef.current = value;
      setSliderCurrentTime(value);

      setIsPaused(prev => {
        const newPaused = true;
        setTimeout(() => {
          setIsPaused(false);
          isManuallySeekingRef.current = false;
        }, 100);
        return newPaused;
      });
    }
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

  // Handle active state changes - play/pause video accordingly
  useEffect(() => {
    if (!videoRef.current) {
      if (!isActive) {
        setIsPaused(true);
      }
      return;
    }

    if (isActive) {
      if (isPaused) {
        setTimeout(() => {
          if (videoRef.current && isActive) {
            try {
              videoRef.current.resume();
              setIsPaused(false);
            } catch (error) {
              console.error('❌ Error resuming:', error);
            }
          }
        }, 100);
      } else {
        setIsPaused(false);
      }
    } else {
      console.log(`⏸️ [DEBUG] MyReelsVideoOverlay(${item.id}) - Pausing due to isActive=false`);
      setIsPaused(true);
      try {
        videoRef.current.pause();
      } catch (error) {
        console.error('❌ Error pausing:', error);
      }
      try {
        (TrackPlayer as any).pause();
      } catch (e) { }
      
      // Cleanup button state when scrolling away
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
  }, [isActive, item.id, item.reel_id, item.reel_music, fadeAnim]);

  if (!isVideo) return null;

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1 }}>
      {/* Video Player */}
      <StyledVideo
        key={`video-${item.id}-${videoUri}`}
        ref={videoRef}
        source={{ uri: videoUri }}
        resizeMode='cover'
        repeat={true}
        paused={!isActive || isPaused}
        style={{ height: '100%', width: '100%', backgroundColor: '#000' }}
        volume={item.reel_music?.[0]?.music?.music_url ? 0 : 1}
        muted={!!item.reel_music?.[0]?.music?.music_url}
        playInBackground={false}
        playWhenInactive={false}
        ignoreSilentSwitch="ignore"
        onPlaybackStateChanged={(state) => {
          console.log('🎬 MyReelsVideoOverlay - Playback state changed:', {
            itemId: item.id,
            reelId: item.reel_id,
            isActive: isActive,
            playbackState: state,
            hasApiMusic: !!item.reel_music?.[0]?.music?.music_url
          });
        }}
        bufferConfig={{
          minBufferMs: 1000,
          maxBufferMs: 5000,
          bufferForPlaybackMs: 1000,
          bufferForPlaybackAfterRebufferMs: 1000
        }}
        onLoad={meta => {
          if (isActive && meta?.duration) {
            durationRef.current = meta.duration;
            setSliderDuration(meta.duration);
          }
          // Ensure video plays when loaded and active
          if (isActive && videoRef.current && isPaused) {
            setTimeout(() => {
              if (videoRef.current && isActive) {
                videoRef.current.resume();
                setIsPaused(false);
              }
            }, 100);
          }
        }}
        onLoadStart={() => {
          // Video loading started
        }}
        onReadyForDisplay={() => {
          // Video is ready to display - ensure it plays if active
          if (isActive && videoRef.current && isPaused) {
            setTimeout(() => {
              if (videoRef.current && isActive) {
                videoRef.current.resume();
                setIsPaused(false);
              }
            }, 100);
          }
        }}
        onProgress={progress => {
          if (!isManuallySeekingRef.current && isActive) {
            currentTimeRef.current = progress.currentTime;
            updateSliderDebounced(progress.currentTime, durationRef.current);
          }
        }}
        onEnd={handleVideoEnd}
        onError={(error) => {
          console.error('Video error in MyReelsVideoOverlay:', error);
        }}
      />

      {/* Video Slider */}
      {isSliderVisible && (
        <View className='absolute bottom-[-18px] left-5 right-5 z-50 h-[35px] justify-end mx-[-24px]'>
          <Slider
            minimumValue={0}
            maximumValue={sliderDuration}
            value={sliderCurrentTime}
            onValueChange={value => {
              onPressOutside();
              setIsPreviewVisible(true);
              setPreviewPosition(
                Math.min((value / sliderDuration) * SCREEN_WIDTH, SCREEN_WIDTH - 25)
              );
              if (previewRef.current) {
                previewRef.current.seek(value);
              }
            }}
            onSlidingComplete={value => {
              handleSeek(value);
              setTimeout(() => setIsPreviewVisible(false), 300);
            }}
            minimumTrackTintColor='white'
            maximumTrackTintColor='#21222e'
            thumbTintColor='transparent'
          />
        </View>
      )}

      {/* Preview Video */}
      {isPreviewVisible && (
        <View
          style={{
            left: previewPosition - 42.5
          }}
          className='absolute bottom-3 w-[78px] h-[150px] z-50 rounded-lg overflow-hidden border border-blue-2'>
          <StyledVideo
            ref={previewRef}
            source={{ uri: videoUri }}
            resizeMode='cover'
            volume={1}
            paused={!isPreviewVisible}
            className='w-full h-full'
          />
        </View>
      )}

      {/* Hit area to toggle play/pause – leave right side free for buttons */}
      <TouchableOpacity
        onPress={handleScreenTap}
        activeOpacity={1}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          bottom: 0,
          width: '72%' // keep right ~28% for like/comment/share/menu
        }}
      />

      {/* Overlay UI - Moved social controls above hit area via zIndex if needed, or keep same */}
      {!isPreviewVisible && (
        <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 20 }}>
          <View className='absolute bottom-[33px] left-[0px] bg-transparent w-full px-6 flex-col'>
            <View>
              <View className='flex-col gap-1'>
                <View className='flex-row items-center mr-[10px]'>
                  <TouchableOpacity
                    onPress={() => {
                      onPressProfile();
                      onPressOutside();
                    }}>
                    <UserAvatar
                      category={'GRAY'}
                      className='w-10 h-10'
                      source={{ uri: item.profile.profile_photo }}
                    />
                  </TouchableOpacity>

                  <Text className='font-medium font-inter text-[14px] text-center text-lm-primary ml-[10px]'>
                    Your Reel
                  </Text>
                </View>
                {item.poll !== null &&
                  (IS_IOS ? (
                    <BlurView
                      blurType={'dark'}
                      blurAmount={20}
                      style={{
                        marginTop: 10,
                        width: 60,
                        height: 28,
                        borderRadius: 14,
                        overflow: 'hidden',
                        backgroundColor: 'rgba(0, 0, 0, 0.025)',
                        justifyContent: 'center',
                        alignItems: 'center'
                      }}>
                      <TouchableOpacity
                        className='w-full h-full rounded-full justify-center items-center '
                        onPress={() => {
                          onPollToggle();
                          onPressOutside();
                        }}>
                        <Text className='font-inter font-medium text-[12px] text-lm-primary'>
                          Vote
                        </Text>
                      </TouchableOpacity>
                    </BlurView>
                  ) : (
                    <TouchableOpacity
                      className='mt-2 w-[60px] h-[28px] rounded-full bg-[#6a6f7d] justify-center items-center'
                      onPress={() => {
                        onPollToggle();
                        onPressOutside();
                      }}>
                      <Text className='font-inter font-medium text-[12px] text-lm-primary'>
                        Vote
                      </Text>
                    </TouchableOpacity>
                  ))}
              </View>
              {item.caption && (
                <ReelsTagText
                  caption={item.caption}
                  mentioned_users={item.mentioned_users as any}
                  customHandle={onPressOutside}
                />
              )}
              {(item.people || item.location) && (
                <ScrollView
                  horizontal
                  className='mt-[10px] mr-[75px]'
                  showsHorizontalScrollIndicator={false}>
                  {item.people && Object.keys(item.people).length > 0 && (
                    <TouchableOpacity
                      className='flex-row items-center py-2 px-3 rounded-3xl border border-gray-2 bg-[#3d3b3a]'
                      onPress={() => {
                        onPressTaggedPeople();
                        onPressOutside();
                      }}>
                      <PersonReelsIcon />
                      <Text className='font-inter font-normal text-[12px] text-lm-primary ml-[6px]'>
                        {Object.keys(item.people).length} people
                      </Text>
                    </TouchableOpacity>
                  )}
                  {item.location && (
                    <TouchableOpacity
                      className={`${item.people && Object.keys(item.people).length > 0
                        ? 'ml-[10px]'
                        : ''
                        } flex-row items-center py-2 px-3 rounded-3xl border border-gray-2 bg-[#3d3b3a]`}
                      onPress={() => {
                        onPressLocation();
                        onPressOutside();
                      }}>
                      <MarkerReelsIcon />
                      <Text className='font-inter font-normal text-[12px] text-lm-primary ml-[6px]'>
                        {item.location.country}, {item.location.city}
                      </Text>
                    </TouchableOpacity>
                  )}
                </ScrollView>
              )}
            </View>
          </View>
          <View className='absolute bottom-[33px] right-6 flex-col items-center gap-y-5'>
            <TouchableOpacity
              className='items-center'
              onPress={() => {
                onPressLike();
                onPressOutside();
              }}>
              {item.is_liked ? <HeartFullReelsIcon /> : <HeartReelsIcon />}
              {item.show_likes && (
                <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
                  {item.total_likes}
                </Text>
              )}
            </TouchableOpacity>
            {item.allow_comments !== false && (
              <TouchableOpacity
                className='items-center'
                onPress={() => {
                  onPressComments();
                  onPressOutside();
                }}>
                <ChatReelsIcon />
                <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
                  {item.total_comments}
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              className='items-center'
              onPress={() => {
                onPressShare();
                onPressOutside();
              }}>
              <ShareReelsIcon />
              {item.show_shares && (
                <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
                  {item.total_shares}
                </Text>
              )}
            </TouchableOpacity>
            <IconButton
              onPress={onToggleMenu}>
              <PointsIcon color='white' />
            </IconButton>
          </View>
        </View>
      )}

      {/* Play/Pause Button Overlay */}
      {isActive && isButtonVisible && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: [{ translateX: -40 }, { translateY: -40 }],
            zIndex: 100,
            elevation: 10,
            width: 80,
            height: 80,
            justifyContent: 'center',
            alignItems: 'center',
            opacity: fadeAnim
          }}>
          <BlurButton
            icon={isPaused ? <PlayReelsIcon /> : <PauseReelsIcon />}
            handleClick={() => {}} // Controlled by hit area overlay
            width={80}
            height={80}
            borderRadius={40}
          />
        </Animated.View>
      )}
    </View>
  );
};

const MyReelsVideoOverlay = memo(
  MyReelsVideoOverlayComponent,
  (prev, next) => {
    // Item identity
    if (prev.item.id !== next.item.id) return false;

    // Core visibility state
    if (prev.isActive !== next.isActive || prev.isVideo !== next.isVideo) {
      return false;
    }

    // Social interaction counters (only these trigger re-render)
    if (
      prev.item.is_liked !== next.item.is_liked ||
      prev.item.total_likes !== next.item.total_likes ||
      prev.item.total_comments !== next.item.total_comments ||
      prev.item.total_shares !== next.item.total_shares ||
      prev.item.show_likes !== next.item.show_likes ||
      prev.item.show_shares !== next.item.show_shares
    ) {
      return false;
    }

    // Caption and profile avatar
    if (
      prev.item.caption !== next.item.caption ||
      prev.item.profile.profile_photo !== next.item.profile.profile_photo
    ) {
      return false;
    }

    // Poll presence
    const prevHasPoll = !!prev.item.poll;
    const nextHasPoll = !!next.item.poll;
    if (prevHasPoll !== nextHasPoll) {
      return false;
    }

    // Location label
    const prevLocation =
      prev.item.location &&
      `${prev.item.location.country}-${prev.item.location.city}`;
    const nextLocation =
      next.item.location &&
      `${next.item.location.country}-${next.item.location.city}`;
    if (prevLocation !== nextLocation) {
      return false;
    }

    // Tagged people count
    const prevPeopleCount = prev.item.people
      ? Object.keys(prev.item.people).length
      : 0;
    const nextPeopleCount = next.item.people
      ? Object.keys(next.item.people).length
      : 0;
    if (prevPeopleCount !== nextPeopleCount) {
      return false;
    }

    // Callbacks
    if (
      prev.onPressLike !== next.onPressLike ||
      prev.onPressComments !== next.onPressComments ||
      prev.onPressShare !== next.onPressShare ||
      prev.onPressProfile !== next.onPressProfile ||
      prev.onPressTaggedPeople !== next.onPressTaggedPeople ||
      prev.onPressLocation !== next.onPressLocation ||
      prev.onPollToggle !== next.onPollToggle ||
      prev.onToggleMenu !== next.onToggleMenu ||
      prev.onPressOutside !== next.onPressOutside
    ) {
      return false;
    }

    return true;
  }
);

export default MyReelsVideoOverlay;

