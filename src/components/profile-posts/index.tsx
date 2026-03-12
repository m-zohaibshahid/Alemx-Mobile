import { memo, useMemo, useEffect, useState, useRef } from 'react';
import {
  Text,
  View,
  Dimensions,
  TouchableOpacity,
  Linking,
} from 'react-native';
import UserAvatar from 'components/avatar/user';
import PostControllers from 'components/post-controllers';
import GeneralModal from 'components/GeneralModal';
import SharePostActionSheet from 'components/share-post-action-sheet';
import SetPostPrice from 'components/set-post-price';
import MenuSheet from 'components/bottom-sheets/menu-sheet';
import MenuSheetButton from 'components/menu-sheet-button';
import HideAuthorModal from 'components/profile-posts/hideAuthor-modal';
import PopoverMenuModal from 'components/popover-menu-modal';
import PostTagText from 'components/post-pag-text';
import ReportActionSheet from 'components/report-action-sheet';
import ViewMediaPopup from 'components/view-media-popup';
import VideoPostModal from 'components/video-post-modal';
import WhoLikesActionSheet from 'components/who-likes-action-sheet';
import PollCard from 'components/poll-card';
import StyledFastImage from 'components/styled/fast-image';
import { timeAgo } from 'lib/utils/date';
import { smileData } from 'components/post-controllers/smile-data';
import { User } from 'types/base/User';
import PointsIcon from 'assets/svgs/points.svg';
import PersonIcon from 'assets/svgs/group-people-2.svg';
import DocumentIcon from 'assets/svgs/document.svg';
import LocationIcon from 'assets/svgs/location.svg';
import TaggedPeople from 'components/tagged-people';
import { RenderGrid } from './render-grid';
import { QUALITY_BITRATES } from 'components/video-quality-modal';
import DownloadIcon from 'assets/svgs/download.svg';
import CopyIcon from 'assets/svgs/copyLinkIcon.svg';
import FlagIcon from 'assets/svgs/ReportIcon.svg';
import HqIcon from 'assets/svgs/VideoQualityIcon.svg';
import PostsPlaybackSpeed from 'assets/svgs/postsPlaybackSpeed.svg';
import type { PopoverMenuItem } from 'components/popover-menu-modal';
import CloseIcon from 'assets/svgs/close.svg';
import SoundIcon from 'assets/svgs/sound.svg';
import MuteSoundIcon from 'assets/svgs/no-sound-icon.svg';
import DownloadProgressModal from 'components/modals/download-progress';

// Local imports
import { ProfilePostProps } from './types';
import { isBuy } from './constants';
import { useProfilePostHooks } from './hooks';
import { useProfilePostHandlers } from './handlers';
import { usePostImages } from './utils';
import { useMenuConfig } from './menu-config';
import { usePostLikeToggle } from './usePostLikeToggle';
import { isVideo } from 'lib/utils/is-video';
import { parseFileMetaFromUrl } from 'lib/utils/file-meta';

const { width } = Dimensions.get('window');

const ProfilePosts = ({
  item,
  refetchPosts,
  isSave = false,
  isFeed = false,
  isFull = false,
  isPublic = false,
  toggleFeedLike,
  toggleFeedSavePost,
  toggleFeedFollow,
  toggleFeedRepost,
  handleScrollToIndex,
  index,
  toggleFeedComents,
  onPostDeleted,
  onRemove,
  isArchive = false,
  isInView = true,
  openCommentsOnMount,
  highlightCommentId,
  isPreview = false,
  onAuthorHidden,
  onPostRemoved
}: ProfilePostProps) => {
  // ✅ Custom hooks for state and mutations
  const hooks = useProfilePostHooks(item);

  // Ref and state for dynamic popover anchor (use any to support .measure on TouchableOpacity)
  const threeDotsRef = useRef<any>(null);
  const [popoverAnchor, setPopoverAnchor] = useState<{ top?: number; bottom?: number; right: number }>({ top: 160, right: 16 });
  const {
    freeImages,
    freeFileImages,
    paidFileImages,
    allMediaUrls
  } = usePostImages(item);

  // 🔇 By default videos are muted in profile posts; user can toggle with speaker button
  const [isMuted, setIsMuted] = useState(true);

  const hasVideo = useMemo(
    () =>
      freeImages.some(
        (img) => img?.images?.image_url && isVideo(img.images.image_url)
      ),
    [freeImages]
  );

  // ✅ Handlers
  const handlers = useProfilePostHandlers({
    item,
    hooks,
    refetchPosts,
    toggleFeedLike,
    toggleFeedSavePost,
    toggleFeedFollow,
    toggleFeedComents,
    onPostDeleted,
    onAuthorHidden,
    onPostRemoved,
    freeImages,
    allMediaUrls
  });

  // ✅ Local like state with debounced behaviour (similar to My Reels)
  const { state: likeState, toggleLike: togglePostLike } = usePostLikeToggle(
    item.id,
    useMemo(
      () => ({
        isLiked: item.is_liked ?? false,
        totalLikes: item.total_likes ?? 0
      }),
      [item.id, item.is_liked, item.total_likes]
    )
  );

  // ✅ Pause all videos when post goes out of view
  useEffect(() => {
    if (!isInView) {
      // Post is not visible - pause all videos
      hooks.videoRefs.current.forEach((videoRef) => {
        if (videoRef && typeof videoRef.pause === 'function') {
          try {
            videoRef.pause();
          } catch (error) {
            console.warn('Error pausing video when out of view:', error);
          }
        }
      });
    }
  }, [isInView, hooks.videoRefs]);

  // ✅ Menu configuration
  const { postBtns, popoverMenuItems } = useMenuConfig({
    item,
    user: hooks.user,
    isSave,
    isFeed,
    isFull,
    isPublic,
    isPinned: hooks.isPinned,
    isArchived: hooks.isArchived,
    allowCommentsState: hooks.allowCommentsState,
    isNotificationOn: hooks.isNotificationOn,
    isOwnPost: hooks.isOwnPost,
    isArchive,
    handlers
  });

  // ✅ Video menu items - created in component to allow JSX
  const videoMenuItems = useMemo<PopoverMenuItem[]>(() => {
    if (!hooks.videoModalUrl) return [];

    return [
      {
        icon: <HqIcon color='#FFFFFF' />,
        text: 'Video Quality',
        textColor: '#FFFFFF',
        onPress: handlers.handleOpenVideoQuality
      },
      {
        icon: <PostsPlaybackSpeed color='#FFFFFF' />,
        text: 'Playback Speed',
        textColor: '#FFFFFF',
        onPress: handlers.handleOpenVideoPlaybackSpeed
      },
      {
        icon: <DownloadIcon color="white" />,
        text: 'Download to device',
        textColor: '#FFFFFF',
        onPress: handlers.handleVideoDownload
      },
      {
        icon: <CopyIcon color="white" />,
        text: 'Copy link',
        textColor: '#FFFFFF',
        onPress: handlers.handleVideoCopy,
        closeOnPress: true
      },
      {
        icon: <FlagIcon color='#FF8000' />,
        text: 'Report',
        textColor: '#FF8000',
        onPress: handlers.handleVideoReport
      }
    ];
  }, [hooks.videoModalUrl, handlers.handleOpenVideoQuality, handlers.handleOpenVideoPlaybackSpeed, handlers.handleVideoDownload, handlers.handleVideoCopy, handlers.handleVideoReport]);


  return (
    <View>
      <View
        className='relative py-4 bg-dm-primary border border-brdr-primary-dm rounded-2xl overflow-hidden my-2'
        // style={{ minHeight: 300 }}
      >
        {/* Header */}
        <View className='flex flex-row items-center justify-between px-3'>
          <TouchableOpacity
            className='flex flex-row items-center'
            activeOpacity={1}
            disabled={isPreview}
            onPress={(e) => {
              e.stopPropagation();
              handlers.handleRedirectToProfile();
            }}>
            {item?.profile_data?.profile_photo ? (
              <UserAvatar
                category={'GRAY'}
                className='w-11 h-11'
                source={{ uri: item?.profile_data?.profile_photo }}
              />
            ) : (
              <View className='w-11 h-11 rounded-full bg-gray-3' />
            )}
            <View className='ml-[10px]'>
              <Text className='font-inter text-sm font-normal text-txt-dm-primary'>
                {item?.profile_data?.nickname}
              </Text>
              <Text className='font-inter text-xs font-normal text-gray-6 mt-2'>
                {timeAgo(item.created)}
              </Text>
            </View>
          </TouchableOpacity>
          <View className='relative flex flex-row items-center'>
            {onRemove ? (
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  onRemove();
                }}
                className='w-8 h-8 bg-black/50 rounded-full items-center justify-center'>
                <CloseIcon width={16} height={16} color='#FFFFFF' />
              </TouchableOpacity>
            ) : !isPreview && (
              <TouchableOpacity
                ref={threeDotsRef}
                onPress={(e) => {
                  e.stopPropagation();
                  // Measure the button's position on screen before opening popover
                  threeDotsRef.current?.measure?.((fx: number, fy: number, w: number, h: number, px: number, py: number) => {
                    const screen = Dimensions.get('window');
                    const screenWidth = screen.width;
                    const screenHeight = screen.height;
                    const rightOffset = screenWidth - (px + w);

                    // Estimate menu height: each item ~48px + 16px vertical padding
                    const estimatedMenuHeight = (popoverMenuItems.length * 48) + 16;
                    // Reserve space for bottom tab bar (~80px) plus a small margin
                    const bottomTabBarHeight = 90;
                    const spaceBelow = screenHeight - (py + h) - bottomTabBarHeight;

                    if (spaceBelow >= estimatedMenuHeight) {
                      // Enough space below — open downward
                      setPopoverAnchor({
                        top: py + h + 4,
                        right: rightOffset,
                      });
                    } else {
                      // Not enough space below — flip upward, anchored from bottom
                      const bottomFromScreenBottom = screenHeight - py + 4;
                      setPopoverAnchor({
                        bottom: bottomFromScreenBottom,
                        right: rightOffset,
                      });
                    }
                  });
                  handlers.handlePopoverMenuPress();
                }}
                className={`${item.location && 'ml-2'}`}>
                <PointsIcon color='rgba(205, 208, 219, 0.5)' />
              </TouchableOpacity>
            )}
          </View>
        </View>


        {/* Media Content */}
        <View style={{ overflow: 'hidden' }}>
          {freeImages.length > 0 && (
            <View
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
                marginTop: 12,
                position: 'relative'
              }}
            >
              {/* Grid / carousel with videos muted by default */}
              <RenderGrid
                freeImages={freeImages}
                handleOpenMediaPopup={handlers.handleOpenMediaPopup}
                isInView={isInView}
                videoRefs={hooks.videoRefs}
                muted={isMuted}
              />

              {/* Speaker toggle button for video posts */}
              {hasVideo && !isPreview && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={(e) => {
                    e.stopPropagation();
                    setIsMuted((prev) => !prev);
                  }}
                  style={{
                    position: 'absolute',
                    right: 20,
                    bottom: 20,
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {isMuted ? (
                    <MuteSoundIcon width={18} height={18} color="#FFFFFF" />
                  ) : (
                    <SoundIcon width={18} height={18} color="#FFFFFF" />
                  )}
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* Post Tags */}
        <View className='flex flex-row items-center justify-start flex-wrap'>
          <PostTagText
            item={item}
            handleRedirectToProfileUser={isPreview ? (id: string) => {} : handlers.handleRedirectToProfileUser}
          />
          {item?.hashtags?.length > 0 && (
            <View className='flex-row items-center flex-wrap mx-4'>
              {(hooks.showMoreTags ? item?.hashtags : item?.hashtags?.slice(0, 3))?.map(
                (hashtag, index) => (
                  <TouchableOpacity
                    className='flex flex-row mr-1 rounded items-center'
                    key={index}
                    disabled={isPreview}
                    onPress={() => handlers.handleClickHashtag(hashtag)}>
                    <Text
                      key={index}
                      className='mr-1 text-sm font-int-medium font-normal text-red'>
                      #{hashtag}
                    </Text>
                  </TouchableOpacity>
                )
              )}
              {item?.hashtags?.length > 3 && (
                <TouchableOpacity
                  disabled={isPreview}
                  onPress={() => {
                    hooks.setShowMoreTags(pre => !pre);
                    if (hooks.showMoreTags) {
                      handleScrollToIndex?.(index);
                    }
                  }}
                  className='flex flex-row rounded items-center bg-blue-9 px-2 py-0.5'>
                  <Text className='text-[13px] font-int-medium font-normal text-txt-dm-primary'>
                    +{' '}
                    {hooks.showMoreTags
                      ? 'show less'
                      : `${item?.hashtags?.length - 3} more`}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>


        {/* Free File Images */}
        <View className='flex flex-col ml-0 mt-[-10px]'>
          {freeFileImages.map((image, index) => {
            const { displayName, extension } = parseFileMetaFromUrl(
              image.images.image_url
            );

            return (
              <TouchableOpacity
                key={index}
                disabled={isPreview}
                className='flex flex-row items-center mt-6 ml-4'
                onPress={() => Linking.openURL(image.images.image_url)}
              >
                <DocumentIcon />
                <View className='ml-3'>
                  <Text className='font-inter text-sm font-normal text-txt-dm-primary'>
                    {displayName}
                  </Text>
                  <Text className='font-inter text-xs font-normal text-gray-6 mt-1'>
                    {extension} File
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Paid File Images */}
        {isBuy ? (
          <View className='flex flex-col ml-0'>
            {paidFileImages.map((image, index) => {
              const { displayName, extension } = parseFileMetaFromUrl(
                image.images.image_url
              );

              return (
                <View key={index} className='flex flex-col mt-6 ml-4'>
                  <DocumentIcon />
                  <View className='ml-3'>
                    <Text className='font-inter text-sm font-normal text-txt-dm-primary'>
                      {displayName}
                    </Text>
                    <Text className='font-inter text-xs font-normal text-gray-6 mt-1'>
                      {extension} File
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View className='flex flex-row items-center ml-0'>
            {paidFileImages.map((_, index) => (
              <TouchableOpacity
                className='flex flex-row items-center mt-2 ml-2'
                key={index}
                disabled={isPreview}
              >
                <StyledFastImage
                  source={require('assets/images/paid-file.png')}
                  className='w-[47px] h-[47px]'
                />
                <StyledFastImage
                  source={require('assets/images/paid-text.png')}
                  className='w-[128px] h-[47px]'
                />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Hashtags */}


        {/* Location and Tagged People Row */}
        <View className={`flex-row items-center gap-2 px-3 ${freeImages.length > 0 ? 'mt-3' : 'mt-2'}`}>
          {item?.location && (
            <TouchableOpacity
              activeOpacity={0.8}
              disabled={isPreview}
              onPress={handlers.handleOpenLocationMap}
              className='flex-1'>
              <View className='flex-row items-center'>
                <View className='w-[30px] h-[30px] bg-gray-2 flex items-center justify-center rounded-lg'>
                  <LocationIcon color='white' width={16} height={16} />
                </View>
                <View className='ml-2 flex-col items-start flex-1'>
                  {item?.location?.country && item?.location?.city && (
                    <Text
                      className='font-inter text-xs font-normal text-gray-6 pr-2 whitespace-normal'
                      numberOfLines={1}
                      ellipsizeMode='tail'>
                      {item?.location?.country}
                      {item?.location?.city && `, ${item?.location?.city}`}
                    </Text>
                  )}
                  <Text
                    className='font-inter text-xs font-normal text-gray-6 pr-2 whitespace-normal'
                    numberOfLines={1}
                    ellipsizeMode='tail'>
                    {item?.location?.name}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}

          {(item as any)?.people && Array.isArray((item as any).people) && (item as any).people.length > 0 && (
            <TouchableOpacity
              activeOpacity={0.8}
              disabled={isPreview}
              onPress={handlers.handleOpenTaggedPeople}
              className='py-2 px-3 rounded-3xl border border-gray-2 bg-[#3d3b3a] flex-row items-center'>
              <PersonIcon width={16} height={16} color='white' />
              <Text className='font-inter font-normal text-[12px] text-lm-primary ml-[6px]'>
                {(item as any).people.length} {(item as any).people.length === 1 ? 'person' : 'people'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Poll Card */}
        {item?.poll && (
          <View className="px-4 mt-3">
            <PollCard
              poll={item.poll}
              postId={item.post_id}
              disabled={isPreview}
              onVoteSuccess={() => {
                refetchPosts?.();
              }}
            />
          </View>
        )}

        {/* Post Controllers */}
        <PostControllers
          st='mt-4'
          // Inject local like state so UI reflects instant toggles
          post={{
            ...item,
            is_liked: likeState.isLiked,
            total_likes: likeState.totalLikes
          }}
          isFeed={isFeed}
          handleAddReactionToPost={isPreview ? () => {} : handlers.handleAddReactionToPost}
          handleShare={isPreview ? () => {} : handlers.handleOpenShareSheet}
          // Keep parent feed state in sync if callback provided
          toggleFeedLike={isPreview ? () => {} : toggleFeedLike}
          toggleFeedComents={isPreview ? () => {} : toggleFeedComents}
          // Override like behaviour to use debounced post-like hook
          onLikeOverride={() => {
            if (isPreview) return;
            togglePostLike();
            toggleFeedLike?.(item.id);
          }}
          openCommentsOnMount={openCommentsOnMount}
          highlightCommentId={highlightCommentId}
          disableInteractions={isPreview}
        />

        {/* Reactions */}
        <View
          className='flex-row items-center mt-3 mx-4 flex-wrap'
          style={{ gap: 8 }}>
          {(hooks.showMoreReactions
            ? hooks.dataReactions?.reactions
            : hooks.dataReactions?.reactions?.slice(0, 4)
          )?.map((reactionItem, index) => (
            <TouchableOpacity
              key={index}
              className={`p-1 rounded-md ${hooks.dataReactions?.my_reaction &&
                smileData.includes(hooks.dataReactions.my_reaction) &&
                reactionItem.reaction === hooks.dataReactions.my_reaction &&
                'bg-gray-3'
                }`}
              onPress={() => handlers.handleClickReaction(reactionItem.reaction)}>
              <Text className='font-inter text-sm font-normal text-lm-primary'>
                {reactionItem?.reaction} {reactionItem?.reaction_count}
              </Text>
            </TouchableOpacity>
          ))}
          {hooks.dataReactions && hooks.dataReactions?.reactions?.length > 5 && (
            <TouchableOpacity
              onPress={() => {
                hooks.setShowMoreReactions(pre => !pre);
                if (hooks.showMoreReactions) {
                  handleScrollToIndex?.(index);
                }
              }}
              className='flex flex-row rounded items-center bg-blue-9 px-2 py-0.5'>
              <Text className='text-[13px] font-int-medium font-normal text-txt-dm-primary'>
                +{' '}
                {hooks.showMoreReactions
                  ? 'show less'
                  : `${hooks.dataReactions && hooks.dataReactions?.reactions?.length - 5} more`}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Modals and Sheets */}
      <GeneralModal
        isOpen={hooks.isVisibleNotice}
        setIsOpen={hooks.setIsVisibleNotice}
        title={hooks.titleNotice}
        cancelText="Cancel"
        confirmText={hooks.btnNotice}
        onCancel={() => hooks.setIsVisibleNotice(false)}
        onConfirm={
          item?.profile_data?.nickname === hooks.user?.nickname
            ? handlers.handleDeletePost
            : handlers.handleDeleteNotMyPost
        }
        confirmButtonColor="#FF6B35"
      />
      <SetPostPrice sheetRef={hooks.sheetRef as any} />
      <SharePostActionSheet
        sheetRef={hooks.shareRef as any}
        id={hooks.postShareId}
        isOpen={hooks.isOpenShare}
        isFeed={isFeed}
        photoLink={item?.post_images[0]?.images?.image_url || ''}
        toggleFeedRepost={toggleFeedRepost}
        shareId={item.post_id}
        refetch={() => { }}
        customLink={hooks.shareLink}
        postMediaUrls={allMediaUrls || []}
        postDescription={item?.caption || ''}
        postAuthorId={item?.profile_data?.user_id}
        isInPostSection={true}
      />
      <MenuSheet ref={hooks.menuSheetRef} height={postBtns.length * 50}>
        {postBtns.map(btn => (
          <MenuSheetButton
            key={btn.text}
            icon={btn.icon}
            text={btn.text}
            onPress={btn.onPress}
          />
        ))}
      </MenuSheet>
      <ReportActionSheet
        sheetRef={hooks.reportRef as any}
        handleSendReport={handlers.handleSendReport}
      />
      {hooks.isVisibleMediaPopup && hooks.activeMedia && (
        <ViewMediaPopup
          isOpen={hooks.isVisibleMediaPopup}
          setIsOpen={handlers.handleCloseMediaPopup}
          media={hooks.activeMedia}
          initialIndex={hooks.activeMediaIndex}
          user={item.profile_data as unknown as User}
          isPost
          onReport={handlers.handleOpenReportSheet}
        />
      )}
      {hooks.isVisibleVideoModal && hooks.videoModalUrl && (
        <VideoPostModal
          visible={hooks.isVisibleVideoModal}
          onClose={handlers.handleCloseVideoModal}
          videoUrl={hooks.videoModalUrl}
          onPressMenu={handlers.handleVideoMenuOpen}
          onPressProfile={handlers.handleRedirectToProfile}
          user={item.profile_data as unknown as User}
          createdAt={item.created}
          showHeader={true}
          menuVisible={hooks.videoMenuVisible}
          menuItems={videoMenuItems}
          onMenuClose={handlers.handleVideoMenuClose}
          videoQualityVisible={hooks.videoQualityVisible}
          onVideoQualityClose={() => hooks.setVideoQualityVisible(false)}
          onQualitySelect={(quality) => {
            hooks.setVideoQualityVisible(false);
            hooks.setSelectedVideoQuality(quality);
          }}
          selectedQuality={hooks.selectedVideoQuality}
          actualQuality={hooks.actualVideoQuality}
          playbackSpeedVisible={hooks.playbackSpeedVisible}
          onPlaybackSpeedClose={() => hooks.setPlaybackSpeedVisible(false)}
          onSpeedSelect={(speed) => {
            hooks.setPlaybackSpeedVisible(false);
            hooks.setSelectedPlaybackSpeed(speed);
          }}
          selectedSpeed={hooks.selectedPlaybackSpeed}
          videoConfig={{
            playbackRate: hooks.selectedPlaybackSpeed === 'Default' ? 1 : parseFloat(hooks.selectedPlaybackSpeed),
            maxBitRate: hooks.selectedVideoQuality === 'Auto'
              ? undefined
              : (QUALITY_BITRATES[hooks.selectedVideoQuality as keyof typeof QUALITY_BITRATES] || undefined),
            selectedVideoTrack: hooks.selectedVideoQuality === 'Auto'
              ? { type: 'auto' }
              : { type: 'resolution', value: hooks.selectedVideoQuality.replace('p', '') }
          }}
          downloadProgress={handlers.progress}
          isDownloading={handlers.isDownloading}
          thumbnailUrl={item.post_images?.[0]?.images?.image_url}
          onCancelDownload={handlers.cancelDownload}
        />
      )}
      <WhoLikesActionSheet
        sheetRef={hooks.whoLikesRef as any}
        postId={item?.post_id}
        setIsVisibleWhoLikes={hooks.setIsVisibleWhoLikes}
        isVisibleWhoLikes={hooks.isVisibleWhoLikes}
      />
      <TaggedPeople
        sheetRef={hooks.taggedPeopleRef as any}
        data={
          (item as any)?.people && Array.isArray((item as any).people)
            ? (item as any).people.reduce((acc: Record<string, any>, person: any, index: number) => {
              acc[person.user_id || index] = {
                id: index,
                user_id: person.user_id,
                username: person.username,
                nickname: person.nickname,
                profile_photo: person.profile_photo
              };
              return acc;
            }, {} as Record<string, any>)
            : {}
        }
      />
      <PopoverMenuModal
        visible={hooks.isPopoverVisible}
        onClose={handlers.handlePopoverMenuClose}
        items={popoverMenuItems}
        minWidth={240}
        anchor={popoverAnchor}
        backgroundColor="#2F3142E5"
      />
      <HideAuthorModal
        visible={hooks.isVisibleHideAuthor}
        title="You'll remain subscribed, but their posts will be hidden from view"
        buttonLabel="Hide author's posts"
        onConfirm={handlers.handleHideAuthorPosts}
        onClose={() => hooks.setIsVisibleHideAuthor(false)}
      />
      {/* Only show shared modal when NOT in video modal (video modal has its own inline progress for iOS) */}
      <DownloadProgressModal
        visible={handlers.isDownloading && !hooks.isVisibleVideoModal}
        progress={handlers.progress}
        fileName={handlers.currentFileName}
        thumbnailUrl={handlers.hookThumbnailUrl}
        onCancel={handlers.cancelDownload}
      />
    </View>
  );
};

export default memo(ProfilePosts);
