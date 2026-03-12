import React, { memo } from 'react';
import { ReelsData } from 'types/services/reels';
import ReelsVideoPlayer from './ReelsVideoPlayer';
import ReelsImageContent from './ReelsImageContent';
import ReelsOverlay from './ReelsOverlay';

interface ReelsItemProps {
  item: ReelsData;
  isActive: boolean;
  isVideo: boolean;
  autoplay: boolean;
  isPaused: boolean;
  height: number;
  isPreviewVisible: boolean;
  isVisibleMenu: boolean;
  currentUserId?: string;
  isManuallySeeking: boolean;
  currentTime: number;
  videoRefs: React.MutableRefObject<Map<number, any>>;
  onPauseToggle: (id: number) => void;
  onPressOutside: () => void;
  onFollow: () => void;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
  onMenuToggle: () => void;
  onRedirectToProfile: (userId: string) => void;
  onRedirectToLocation: () => void;
  onOpenTaggedSheet: () => void;
  onPollToggle: (item: ReelsData) => void;
  onLoad: (duration: number) => void;
  onProgress: (currentTime: number) => void;
  onEnd?: () => void;
  handleOpenSafetyTip: () => void;
}

const ReelsItem = memo<ReelsItemProps>(
  ({
    item,
    isActive,
    isVideo,
    autoplay,
    isPaused,
    height,
    isPreviewVisible,
    isVisibleMenu,
    currentUserId,
    isManuallySeeking,
    currentTime,
    videoRefs,
    onPauseToggle,
    onPressOutside,
    onFollow,
    onLike,
    onComment,
    onShare,
    onMenuToggle,
    onRedirectToProfile,
    onRedirectToLocation,
    onOpenTaggedSheet,
    onPollToggle,
    onLoad,
    onProgress,
    onEnd,
    handleOpenSafetyTip,
  }) => {
    return (
      <>
        {isVideo ? (
          <ReelsVideoPlayer
            item={item}
            isActive={isActive}
            autoplay={autoplay}
            isPaused={isPaused}
            height={height}
            onPauseToggle={onPauseToggle}
            onPressOutside={onPressOutside}
            onLoad={onLoad}
            onProgress={onProgress}
            onEnd={onEnd}
            videoRefs={videoRefs}
            isManuallySeeking={isManuallySeeking}
          />
        ) : (
          <ReelsImageContent
            item={item}
            height={height}
            isActive={isActive}
            isPaused={isPaused}
            isManuallySeeking={isManuallySeeking}
            currentTime={currentTime}
            onLoad={onLoad}
            onProgress={onProgress}
            onEnd={onEnd}
            onPress={onPressOutside}
          />
        )}
        <ReelsOverlay
          item={item}
          currentUserId={currentUserId}
          isPreviewVisible={isPreviewVisible}
          isVisibleMenu={isVisibleMenu}
          onFollow={onFollow}
          onLike={onLike}
          onComment={onComment}
          onShare={onShare}
          onMenuToggle={onMenuToggle}
          onPressOutside={onPressOutside}
          onRedirectToProfile={onRedirectToProfile}
          onRedirectToLocation={onRedirectToLocation}
          onOpenTaggedSheet={onOpenTaggedSheet}
          onPollToggle={onPollToggle}
          handleOpenSafetyTip={handleOpenSafetyTip}
        />
      </>
    );
  },
  (prevProps, nextProps) => {
    // Optimization: Only re-render for currentTime changes when seeking
    // This prevents 100ms re-renders during normal playback
    if (nextProps.isManuallySeeking && prevProps.currentTime !== nextProps.currentTime) {
      return false;
    }

    return (
      prevProps.item.id === nextProps.item.id &&
      prevProps.isActive === nextProps.isActive &&
      prevProps.isVideo === nextProps.isVideo &&
      prevProps.autoplay === nextProps.autoplay &&
      prevProps.isPaused === nextProps.isPaused &&
      prevProps.height === nextProps.height &&
      prevProps.isPreviewVisible === nextProps.isPreviewVisible &&
      prevProps.isVisibleMenu === nextProps.isVisibleMenu &&
      prevProps.isManuallySeeking === nextProps.isManuallySeeking &&
      prevProps.currentUserId === nextProps.currentUserId &&
      prevProps.item.is_liked === nextProps.item.is_liked &&
      prevProps.item.total_likes === nextProps.item.total_likes &&
      prevProps.item.total_comments === nextProps.item.total_comments &&
      prevProps.item.total_shares === nextProps.item.total_shares &&
      prevProps.item.profile.followed === nextProps.item.profile.followed
    );
  }
);

ReelsItem.displayName = 'ReelsItem';

export default ReelsItem;

