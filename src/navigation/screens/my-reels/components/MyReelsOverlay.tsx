import React, { memo } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { BlurView } from '@react-native-community/blur';
import UserAvatar from 'components/avatar/user';
import ReelsTagText from 'components/reels-tag-text';
import IconButton from 'components/icon-button';
import ChatReelsIcon from 'assets/svgs/chat-reels.svg';
import HeartFullReelsIcon from 'assets/svgs/heart-full-reels.svg';
import HeartReelsIcon from 'assets/svgs/heart-reels.svg';
import PersonReelsIcon from 'assets/svgs/person-reels.svg';
import MarkerReelsIcon from 'assets/svgs/marker-reels.svg';
import PointsIcon from 'assets/svgs/points.svg';
import PlayReelsIcon from 'assets/svgs/search-feed/reels-play.svg';
import PauseReelsIcon from 'assets/svgs/pause-reels.svg';
import ShareReelsIcon from 'assets/svgs/share-reels.svg';
import BlurButton from 'components/blur-button';
import { IS_IOS } from 'lib/constants/platform';
import { ReelsData } from 'types/services/reels';

type Props = {
  item: ReelsData;
  isActive: boolean;
  isVideo: boolean;
  isPreviewVisible: boolean;
  isPaused: boolean;
  onTogglePause: () => void;
  onPressProfile: () => void;
  onPollToggle: () => void;
  onPressTaggedPeople: () => void;
  onPressLocation: () => void;
  onPressLike: () => void;
  onPressComments: () => void;
  onPressShare: () => void;
  onToggleMenu: () => void;
  onPressOutside: () => void;
};

const MyReelsOverlayComponent: React.FC<Props> = ({
  item,
  isActive,
  isVideo,
  isPreviewVisible,
  isPaused,
  onTogglePause,
  onPressProfile,
  onPollToggle,
  onPressTaggedPeople,
  onPressLocation,
  onPressLike,
  onPressComments,
  onPressShare,
  onToggleMenu,
  onPressOutside
}) => {
  if (!isVideo) return null;
  return (
    <>
      {isActive && (
        <View
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: [{ translateX: -40 }, { translateY: -40 }],
            zIndex: 100,
            width: 80,
            height: 80,
            justifyContent: 'center',
            alignItems: 'center'
          }}>
          <BlurButton
            icon={isPaused ? <PlayReelsIcon /> : <PauseReelsIcon />}
            handleClick={() => {
              console.log('Play/Pause button pressed, isPaused:', isPaused, 'item.id:', item.id);
              console.log('onTogglePause callback:', onTogglePause);
              try {
                if (onTogglePause && typeof onTogglePause === 'function') {
                  onTogglePause();
                  console.log('onTogglePause called successfully');
                } else {
                  console.error('onTogglePause is not a function:', typeof onTogglePause);
                }
                if (onPressOutside && typeof onPressOutside === 'function') {
                  onPressOutside();
                }
              } catch (error) {
                console.error('Error in play/pause button:', error);
              }
            }}
            width={80}
            height={80}
            borderRadius={40}
          />
        </View>
      )}

      {!isPreviewVisible && (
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
                        className='w-full h-full rounded-full justify-center items-center w-[60px] h-[28px]'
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
                      className={`${
                        item.people && Object.keys(item.people).length > 0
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
              onPress={() => {
                onToggleMenu();
              }}>
              <PointsIcon color='white' />
            </IconButton>
          </View>
        </View>
      )}
    </>
  );
};

const MyReelsOverlay = memo(
  MyReelsOverlayComponent,
  (prev, next) => {
    // Item identity
    if (prev.item.id !== next.item.id) return false;

    // Core visibility / playback state - isPaused is critical for button icon
    if (
      prev.isActive !== next.isActive ||
      prev.isVideo !== next.isVideo ||
      prev.isPreviewVisible !== next.isPreviewVisible ||
      prev.isPaused !== next.isPaused
    ) {
      console.log('MyReelsOverlay re-render triggered:', {
        isActive: prev.isActive !== next.isActive,
        isVideo: prev.isVideo !== next.isVideo,
        isPreviewVisible: prev.isPreviewVisible !== next.isPreviewVisible,
        isPaused: prev.isPaused !== next.isPaused,
        prevIsPaused: prev.isPaused,
        nextIsPaused: next.isPaused
      });
      return false;
    }

    // Like / comment / share counters and flags
    if (
      prev.item.is_liked !== next.item.is_liked ||
      prev.item.total_likes !== next.item.total_likes ||
      prev.item.total_comments !== next.item.total_comments ||
      prev.item.total_shares !== next.item.total_shares ||
      prev.item.allow_comments !== next.item.allow_comments ||
      prev.item.show_likes !== next.item.show_likes ||
      prev.item.show_shares !== next.item.show_shares
    ) {
      return false;
    }

    // Caption and basic profile avatar (used in UI)
    if (
      prev.item.caption !== next.item.caption ||
      prev.item.profile.profile_photo !== next.item.profile.profile_photo
    ) {
      return false;
    }

    // Poll presence (only boolean check – object content is handled by parent)
    const prevHasPoll = !!prev.item.poll;
    const nextHasPoll = !!next.item.poll;
    if (prevHasPoll !== nextHasPoll) {
      return false;
    }

    // Location label (string compare – avoids re-render when same location)
    const prevLocation =
      prev.item.location &&
      `${prev.item.location.country}-${prev.item.location.city}`;
    const nextLocation =
      next.item.location &&
      `${next.item.location.country}-${next.item.location.city}`;
    if (prevLocation !== nextLocation) {
      return false;
    }

    // Tagged people count (badge text)
    const prevPeopleCount = prev.item.people
      ? Object.keys(prev.item.people).length
      : 0;
    const nextPeopleCount = next.item.people
      ? Object.keys(next.item.people).length
      : 0;
    if (prevPeopleCount !== nextPeopleCount) {
      return false;
    }

    // If all relevant visual props are same, skip re-render
    return true;
  }
);

export default MyReelsOverlay;


