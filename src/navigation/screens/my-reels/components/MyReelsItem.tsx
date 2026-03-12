import React, { memo, useCallback, useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { BlurView } from '@react-native-community/blur';
import TrackPlayer, { State, usePlaybackState } from 'react-native-track-player';
import FilteredImageWrapper from 'components/filtered-image-wrapper';
import { ReelsData } from 'types/services/reels';
import { COLORS } from 'lib/colors';
import { MyReelsTexts } from './MyReelsTexts';
import { MyReelsStickers } from './MyReelsStickers';
import MyReelsVideoOverlay from './MyReelsVideoOverlay';
import UserAvatar from 'components/avatar/user';
import ReelsTagText from 'components/reels-tag-text';
import IconButton from 'components/icon-button';
import BlurButton from 'components/blur-button';
import ChatReelsIcon from 'assets/svgs/chat-reels.svg';
import HeartFullReelsIcon from 'assets/svgs/heart-full-reels.svg';
import HeartReelsIcon from 'assets/svgs/heart-reels.svg';
import PersonReelsIcon from 'assets/svgs/person-reels.svg';
import MarkerReelsIcon from 'assets/svgs/marker-reels.svg';
import PointsIcon from 'assets/svgs/points.svg';
import ShareReelsIcon from 'assets/svgs/share-reels.svg';
import PlayReelsIcon from 'assets/svgs/search-feed/reels-play.svg';
import PauseReelsIcon from 'assets/svgs/pause-reels.svg';
import { IS_IOS } from 'lib/constants/platform';

type Props = {
  item: ReelsData;
  isActive: boolean;
  height: number;
  onPressLike: () => void;
  onPressComments: () => void;
  onPressShare: () => void;
  onPressProfile: () => void;
  onPressTaggedPeople: () => void;
  onPressLocation: () => void;
  onPollToggle: () => void;
  onToggleMenu: () => void;
  onPressOutside: () => void;
  flashListRef?: any;
  currentIndex: number;
  reelsData: ReelsData[];
};

const MyReelsItemComponent: React.FC<Props> = ({
  item,
  isActive,
  height,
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
  currentIndex,
  reelsData
}) => {
  const playbackState = usePlaybackState();
  const [isMusicPaused, setIsMusicPaused] = useState(false);
  const hasMusic = item.reel_music?.[0]?.music?.music_url;

  // Sync pause state with TrackPlayer
  useEffect(() => {
    if (isActive && hasMusic) {
      // Handle both object format {state: 'playing'} and number format
      const state = (playbackState as any)?.state ?? playbackState;
      const stateValue = typeof state === 'string'
        ? (state === 'playing' ? State.Playing : state === 'paused' ? State.Paused : State.Stopped)
        : state;

      if (stateValue === State.Paused || stateValue === State.Stopped) {
        setIsMusicPaused(true);
      } else if (stateValue === State.Playing) {
        setIsMusicPaused(false);
      }
    } else if (!isActive) {
      // Reset pause state when not active
      setIsMusicPaused(false);
    }
  }, [playbackState, isActive, hasMusic]);

  const handleToggleMusicPause = useCallback(async () => {
    if (!hasMusic || !isActive) {
      console.log('Cannot toggle: hasMusic=', hasMusic, 'isActive=', isActive);
      return;
    }

    try {
      // Handle both object format {state: 'playing'} and number format
      const state = (playbackState as any)?.state ?? playbackState;
      const stateValue = typeof state === 'string'
        ? (state === 'playing' ? State.Playing : state === 'paused' ? State.Paused : State.Stopped)
        : state;

      console.log('Current playback state:', playbackState, 'parsed stateValue:', stateValue, 'isMusicPaused:', isMusicPaused);

      // Toggle based on current state
      if (stateValue === State.Playing) {
        console.log('🛑 Pausing music for item:', item.id);
        await TrackPlayer.pause();
        setIsMusicPaused(true);
      } else {
        // If paused, stopped, ready, or none - play it
        console.log('▶️ Playing music for item:', item.id);
        await TrackPlayer.play();
        setIsMusicPaused(false);
      }
    } catch (error) {
      console.error('❌ Error toggling music pause:', error);
      // Fallback: try to toggle based on current isMusicPaused state
      try {
        if (isMusicPaused) {
          console.log('🔄 Fallback: Playing music');
          await TrackPlayer.play();
          setIsMusicPaused(false);
        } else {
          console.log('🔄 Fallback: Pausing music');
          await TrackPlayer.pause();
          setIsMusicPaused(true);
        }
      } catch (fallbackError) {
        console.error('❌ Error in fallback toggle:', fallbackError);
      }
    }
  }, [hasMusic, playbackState, isMusicPaused, isActive, item.id]);

  if (!item.reel_images || item.reel_images.length === 0) {
    return null;
  }

  const imageUrl = item.reel_images[0]?.images.image_url || '';

  if (!imageUrl) {
    return null;
  }

  let uri = imageUrl.startsWith('/') ? `file://${imageUrl}` : imageUrl;

  // Video detection
  const videoExtensions = ['.mp4', '.mov', '.avi', '.MP4', '.mkv', '.m4v', '.flv'];
  const isVideo = videoExtensions.some(ext => imageUrl.toLowerCase().endsWith(ext));

  const rawFilters = item.reel_images[0]?.images.filters;
  const parsedFilters = (() => {
    if (!rawFilters) return null;
    if (typeof rawFilters === 'object') return rawFilters;
    if (typeof rawFilters === 'string') {
      try {
        if (
          rawFilters.toLowerCase() === 'null' ||
          rawFilters.toLowerCase() === 'undefined' ||
          rawFilters.toLowerCase() === 'none'
        ) {
          return null;
        }

        const cleanedFilters = rawFilters.replace(/'/g, '"');
        return JSON.parse(cleanedFilters);
      } catch (e) {
        return null;
      }
    }
    return null;
  })();

  return (
    <View
      style={{ height, backgroundColor: COLORS.primaryBg }}
      className='relative w-full'>
      {/* Image/Video Content */}
      <View style={{ flex: 1 }} pointerEvents="box-none">
        {isVideo ? (
          // Video will be handled by MyReelsVideoOverlay (rendered below)
          null
        ) : (
          <FilteredImageWrapper
            uri={uri as string}
            filter={parsedFilters?.filter}
            intensity={parsedFilters?.intensity}
            style={{ width: '100%', height: '100%' }}
          />
        )}
      </View>

      {/* Texts and Stickers */}
      <MyReelsTexts texts={item?.reel_images[0]?.texts as any} />
      <MyReelsStickers stickers={item?.reel_images[0]?.stickers as any} />

      {/* Video Overlay with all video controls (includes video player) */}
      {isVideo && (
        <MyReelsVideoOverlay
          item={item}
          isActive={isActive}
          isVideo={isVideo}
          videoUri={uri}
          onPressLike={onPressLike}
          onPressComments={onPressComments}
          onPressShare={onPressShare}
          onPressProfile={onPressProfile}
          onPressTaggedPeople={onPressTaggedPeople}
          onPressLocation={onPressLocation}
          onPollToggle={onPollToggle}
          onToggleMenu={onToggleMenu}
          onPressOutside={onPressOutside}
          flashListRef={flashListRef}
          height={height}
          currentIndex={currentIndex}
          reelsData={reelsData}
        />
      )}

      {/* Image Overlay with like/dislike buttons */}
      {!isVideo && (
        <View>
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
                        className='w-[60px] h-[28px] rounded-full justify-center items-center'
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
          <View className='absolute bottom-[33px] right-6'>
            <TouchableOpacity
              className='flex-col items-center'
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
            <TouchableOpacity
              className='flex-col items-center my-[20px]'
              onPress={() => {
                onPressComments();
                onPressOutside();
              }}>
              <ChatReelsIcon />
              {item.allow_comments && (
                <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
                  {item.total_comments}
                </Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-col items-center'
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
              className='mt-[40px]'
              onPress={onToggleMenu}>
              <PointsIcon color='white' />
            </IconButton>
          </View>
        </View>
      )}

      {/* Music Pause/Play Button for Image Reels */}
      {!isVideo && isActive && hasMusic && (
        <View
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: [{ translateX: -40 }, { translateY: -40 }],
            zIndex: 1000,
            width: 80,
            height: 80,
            justifyContent: 'center',
            alignItems: 'center',
            elevation: 1000
          }}
          pointerEvents="box-none">
          <BlurButton
            icon={isMusicPaused ? <PlayReelsIcon /> : <PauseReelsIcon />}
            handleClick={() => {
              console.log('🎵 Pause button clicked for item:', item.id, 'isMusicPaused:', isMusicPaused);
              handleToggleMusicPause();
            }}
            width={80}
            height={80}
            borderRadius={40}
          />
        </View>
      )}
    </View>
  );
};

export const MyReelsItem = memo(MyReelsItemComponent, (prev, next) => {
  // Re-render if essential props change, including like state
  if (prev.item.id !== next.item.id) return false;
  if (prev.isActive !== next.isActive) return false;
  if (prev.height !== next.height) return false;
  if (prev.currentIndex !== next.currentIndex) return false;

  // Re-render if like state or counts change (for icon update)
  if (prev.item.is_liked !== next.item.is_liked) return false;
  if (prev.item.total_likes !== next.item.total_likes) return false;
  if (prev.item.total_comments !== next.item.total_comments) return false;
  if (prev.item.total_shares !== next.item.total_shares) return false;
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

  // No changes detected - skip re-render
  return true;
}
);
