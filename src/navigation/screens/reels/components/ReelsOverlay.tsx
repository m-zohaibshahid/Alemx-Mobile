import React, { memo, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { IS_IOS } from 'lib/constants/platform';
import UserAvatar from 'components/avatar/user';
import IconButton from 'components/icon-button';
import ReelsTagText from 'components/reels-tag-text';
import { BlurView } from '@react-native-community/blur';
import HeartFullReelsIcon from 'assets/svgs/heart-full-reels.svg';
import HeartReelsIcon from 'assets/svgs/heart-reels.svg';
import ChatReelsIcon from 'assets/svgs/chat-reels.svg';
import ShareReelsIcon from 'assets/svgs/share-reels.svg';
import PersonReelsIcon from 'assets/svgs/person-reels.svg';
import MarkerReelsIcon from 'assets/svgs/marker-reels.svg';
import PointsIcon from 'assets/svgs/points.svg';
import { ReelsData } from 'types/services/reels';
import DollarIcon from 'assets/svgs/dollarIcon.svg';

interface ReelsOverlayProps {
  item: ReelsData;
  currentUserId?: string;
  isPreviewVisible: boolean;
  isVisibleMenu: boolean;
  onFollow: () => void;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
  onMenuToggle: () => void;
  onPressOutside: () => void;
  onRedirectToProfile: (userId: string) => void;
  onRedirectToLocation: () => void;
  onOpenTaggedSheet: () => void;
  onPollToggle: (item: ReelsData) => void;
  handleOpenSafetyTip: () => void;
}

const ReelsOverlay = memo<ReelsOverlayProps>(
  ({
    item,
    currentUserId,
    isPreviewVisible,
    isVisibleMenu,
    onFollow,
    onLike,
    onComment,
    onShare,
    onMenuToggle,
    onPressOutside,
    onRedirectToProfile,
    onRedirectToLocation,
    onOpenTaggedSheet,
    onPollToggle,
    handleOpenSafetyTip,
  }) => {

    const showFollowButton = useMemo(
      () => currentUserId && item.profile && currentUserId !== item.profile.user_id,
      [currentUserId, item.profile?.user_id]
    );

    const hasPeople = useMemo(
      () => item.people && Object.keys(item.people).length > 0,
      [item.people]
    );

    const hasLocation = useMemo(() => !!item.location, [item.location]);

    const handleProfilePress = useCallback(() => {
      if (item.profile?.user_id) {
        onRedirectToProfile(item.profile.user_id);
        onPressOutside();
      }
    }, [item.profile?.user_id, onRedirectToProfile, onPressOutside]);

    const handleLocationPress = useCallback(() => {
      onRedirectToLocation();
      onPressOutside();
    }, [onRedirectToLocation, onPressOutside]);

    const handlePollPress = useCallback(() => {
      onPollToggle(item);
      onPressOutside();
    }, [item, onPollToggle, onPressOutside]);

    if (isPreviewVisible) return null;

    console.log('item________________________', item)

    return (
      <View>
        <View className="absolute bottom-[33px] left-[0px] bg-transparent w-full px-6 flex-col">
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              handleOpenSafetyTip();
            }}
            activeOpacity={0.7}
            // disabled={disableInteractions}
            className='bg-gray-10 rounded-full w-10 h-10 px-3 flex-row items-center justify-center mb-16 border border-gray-10'
          >
            <DollarIcon color='rgba(255, 199, 0, 1)' width={14} height={20} />
          </TouchableOpacity>
          <View>
            {item.profile && (
              <View className="flex-row items-center">
                <TouchableOpacity
                  className="flex-row items-center mr-[10px]"
                  onPress={handleProfilePress}>
                  <UserAvatar
                    category="GRAY"
                    className="w-10 h-10"
                    source={{ uri: item.profile.profile_photo || '' }}
                  />
                  <Text className="font-normal text-[14px] text-center text-lm-primary ml-[10px]">
                    {item.profile.nickname || ''}
                  </Text>
                </TouchableOpacity>
                {showFollowButton && (
                  <TouchableOpacity
                    className="px-2 py-[5px] border border-gray-10 rounded-lg"
                    onPress={onFollow}>
                    <Text className="font-normal text-[14px] text-center text-lm-primary">
                      {item.profile.followed ? 'Unfollow' : 'Follow'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
            {item.caption && (
              <ReelsTagText
                caption={item.caption}
                mentioned_users={item.mentioned_users as any}
                customHandle={onPressOutside}
              />
            )}
            {(hasPeople || hasLocation) && (
              <ScrollView
                horizontal
                className="mt-[10px] mr-[75px]"
                showsHorizontalScrollIndicator={false}>
                {hasPeople && (
                  <TouchableOpacity
                    className="flex-row items-center py-2 px-3 rounded-3xl border border-gray-2 bg-[#3d3b3a]"
                    onPress={onOpenTaggedSheet}>
                    <PersonReelsIcon />
                    <Text className="font-inter font-normal text-[12px] text-lm-primary ml-[6px]">
                      {Object.keys(item.people!).length} people
                    </Text>
                  </TouchableOpacity>
                )}
                {hasLocation && (
                  <TouchableOpacity
                    className={`${hasPeople ? 'ml-[10px]' : ''
                      } flex-row items-center py-2 px-3 rounded-3xl border border-gray-2 bg-[#3d3b3a]`}
                    onPress={handleLocationPress}>
                    <MarkerReelsIcon />
                    <Text className="font-inter font-normal text-[12px] text-lm-primary ml-[6px]">
                      {item.location!.country}, {item.location!.city}
                    </Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
            )}
          </View>
          {item.poll !== null &&
            (IS_IOS ? (
              <View
                style={{
                  marginTop: 10,
                  width: 60,
                  height: 28
                }}>
                <BlurView
                  blurType="dark"
                  blurAmount={20}
                  style={{
                    borderRadius: 14,
                    overflow: 'hidden',
                    backgroundColor: 'rgba(0, 0, 0, 0.025)',
                    flex: 1
                  }}>
                  <TouchableOpacity
                    className="w-full h-full rounded-full justify-center items-center"
                    onPress={handlePollPress}>
                    <Text className="font-inter font-medium text-[12px] text-lm-primary">
                      Vote
                    </Text>
                  </TouchableOpacity>
                </BlurView>
              </View>
            ) : (
              <View
                style={{
                  marginTop: 10,
                  width: 60,
                  height: 28
                }}>
                <TouchableOpacity
                  className="w-full h-full rounded-full bg-[#6a6f7d] justify-center items-center"
                  onPress={handlePollPress}>
                  <Text className="font-inter font-medium text-[12px] text-lm-primary">
                    Vote
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
        </View>
        <View className="absolute bottom-[33px] right-6 flex-col items-center gap-y-5">
          <TouchableOpacity
            className="items-center"
            onPress={() => {
              onPressOutside();
              onLike();
            }}>
            {item.is_liked ? <HeartFullReelsIcon /> : <HeartReelsIcon />}
            <Text className="font-medium text-[13px] font-inter text-lm-primary mt-[5px]">
              {item.total_likes}
            </Text>
          </TouchableOpacity>
          {item.allow_comments !== false && (
            <TouchableOpacity
              className="items-center"
              onPress={() => {
                onPressOutside();
                onComment();
              }}>
              <ChatReelsIcon />
              <Text className="font-medium text-[13px] font-inter text-lm-primary mt-[5px]">
                {item.total_comments}
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            className="items-center"
            onPress={() => {
              onPressOutside();
              onShare();
            }}>
            <ShareReelsIcon />
            <Text className="font-medium text-[13px] font-inter text-lm-primary mt-[5px]">
              {item.total_shares}
            </Text>
          </TouchableOpacity>
          <IconButton
            onPress={() => {
              onMenuToggle();
            }}>
            <PointsIcon color="white" />
          </IconButton>
        </View>
      </View>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.item.id === nextProps.item.id &&
      prevProps.item.is_liked === nextProps.item.is_liked &&
      prevProps.item.total_likes === nextProps.item.total_likes &&
      prevProps.item.total_comments === nextProps.item.total_comments &&
      prevProps.item.total_shares === nextProps.item.total_shares &&
      prevProps.item.profile.followed === nextProps.item.profile.followed &&
      prevProps.isPreviewVisible === nextProps.isPreviewVisible &&
      prevProps.isVisibleMenu === nextProps.isVisibleMenu &&
      prevProps.currentUserId === nextProps.currentUserId
    );
  }
);

ReelsOverlay.displayName = 'ReelsOverlay';

export default ReelsOverlay;

