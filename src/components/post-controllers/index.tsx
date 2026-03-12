import React, { useCallback, useRef, useState, useEffect, memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import SimpleModal from 'components/modals/simple-modal';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useToggleLikeMutation } from 'services/posts/mutations';
import { PostData } from 'types/services/posts';
import Comments from 'components/comments';
import IconButton from 'components/icon-button';
import HeartFullIcon from 'assets/svgs/heartFull.svg';
import HeartIcon from 'assets/svgs/heart.svg';
import MessageIcon from 'assets/svgs/message.svg';
import RepostIcon from 'assets/svgs/repost.svg';
import DollarIcon from 'assets/svgs/dollarIcon.svg';
import SmileIcon from 'assets/svgs/smile.svg';
import { smileData } from './smile-data';
import { useFeedPosts } from 'services/posts/get-feed-posts';
import SafetyModal from 'components/posts-donates/SafetyModal';
import DonateModal from 'components/posts-donates/DonateModal';
import type { BottomModalRef } from 'components/posts-donates/BottomModal';
import useAppConfig from 'store/useAppConfig';
import { useNavigation } from '@react-navigation/native';
import useUser from 'store/user';

interface PostControllersData {
  st: string;
  post: PostData;
  isFeed?: boolean;
  handleAddReactionToPost: (value: string) => void;
  handleShare: (value: number) => void;
  toggleFeedLike?: (value: number) => void;
  toggleFeedComents?: (value: number) => void;
  onLikeOverride?: () => void;
  /** When true (e.g. from notification "replied your post"), open comment sheet on mount */
  openCommentsOnMount?: boolean;
  /** Optional comment id to scroll to when comments open */
  /** Optional comment id to scroll to when comments open */
  highlightCommentId?: string;
  disableInteractions?: boolean;
}

function PostControllers({
  st,
  post,
  isFeed = false,
  handleAddReactionToPost,
  handleShare,
  toggleFeedLike,
  toggleFeedComents,
  onLikeOverride,
  openCommentsOnMount,
  highlightCommentId,
  disableInteractions = false
}: PostControllersData) {
  // Always call useFeedPosts hook (Rules of Hooks) but only use it in feed context
  const feedQuery = useFeedPosts();
  const { configs } = useAppConfig();

  const user = useUser(state => state.user);
  const sheetRef = useRef<BottomSheetModal>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [hasBeenOpened, setHasBeenOpened] = useState(false); // Track if sheet has ever been opened
  const openedFromMountRef = useRef(false);
  const [isSafetyModalOpen, setIsSafetyModalOpen] = useState(false);
  const [hasDonateModalBeenOpened, setHasDonateModalBeenOpened] = useState(false); // Track if donate modal has ever been opened
  const donateRef = useRef<BottomModalRef>(null);
  const [visibleMenu, setVisibleMenu] = useState<'smile' | 'money' | null>(
    null
  );
  const [pendingReplyUser, setPendingReplyUser] = useState<{ id: number; name: string } | null>(null);
  const navigation = useNavigation();

  // ✅ TanStack Query mutation - handles optimistic updates automatically!
  const { mutate: toggleLike, isPending: isLikePending } = useToggleLikeMutation();

  const handleOpenSheet = useCallback((initialReply?: { id: number; name: string }) => {
    if (disableInteractions) return;
    setHasBeenOpened(true); // Mark as opened so component can render
    setIsSheetOpen(true); // Enable the query to fetch comments

    if (initialReply) {
      setPendingReplyUser(initialReply);
    }

    requestAnimationFrame(() => {
      sheetRef.current?.present();
    });
  }, [disableInteractions]);

  const handleSheetOpen = useCallback(() => {
  }, []);

  const handleCloseSheet = useCallback(() => {
    setIsSheetOpen(false);
    setPendingReplyUser(null);
  }, []);

  // Open comment sheet on mount when coming from notification (e.g. "replied your post")
  useEffect(() => {
    if (disableInteractions) return;
    if (!openCommentsOnMount || !post?.id || openedFromMountRef.current || !post?.allow_comments) return;
    openedFromMountRef.current = true;
    setHasBeenOpened(true);
    setIsSheetOpen(true);
    const t = setTimeout(() => {
      sheetRef.current?.present();
    }, 100);
    return () => clearTimeout(t);
  }, [openCommentsOnMount, post?.id, post?.allow_comments, disableInteractions]);

  const handleOpenSafetyTip = () => {
    if (disableInteractions) return;
    setHasDonateModalBeenOpened(true);
    setIsSafetyModalOpen(true);
  };

  const handleCloseSafetyModal = useCallback(() => {
    setIsSafetyModalOpen(false);
  }, []);

  const handleContinueFromSafety = useCallback(() => {
    setIsSafetyModalOpen(false);
    setTimeout(() => {
      donateRef.current?.present();
    }, 450);
  }, []);

  function handleCLickMenu(value: 'money' | 'smile') {
    if (disableInteractions) return;
    if (visibleMenu === value) {
      setVisibleMenu(null);
    } else {
      setVisibleMenu(value);
    }
  }

  function handleClickReaction(smile: string) {
    if (disableInteractions) return;
    setVisibleMenu(null);
    handleAddReactionToPost(smile);
    if (feedQuery?.refetch) {
      feedQuery.refetch();
    }
  }

  // ✅ Local like state for instant UI (jab onLikeOverride na ho)
  const [localLiked, setLocalLiked] = useState<boolean>(post?.is_liked ?? false);
  const [localLikesCount, setLocalLikesCount] = useState<number>(post?.total_likes ?? 0);

  // Sirf naye post (id change) par local state reset karo
  useEffect(() => {
    if (!onLikeOverride) {
      setLocalLiked(post?.is_liked ?? false);
      setLocalLikesCount(post?.total_likes ?? 0);
    }
  }, [post?.id, onLikeOverride]);

  // ✅ TanStack Query + local optimistic update
  const handleLike = useCallback(
    (e?: any) => {
      if (disableInteractions) return;
      e?.stopPropagation?.();

      // If parent provides a custom like handler (e.g. ProfilePosts with
      // debounced logic like My Reels), use that instead of the default mutation.
      if (onLikeOverride) {
        // ProfilePosts jaisi jagah pe parent khud state handle kare
        onLikeOverride();
        return;
      }

      // Local UI ko turant flip karo – prev state ke basis par
      setLocalLiked(prevLiked => {
        const newLiked = !prevLiked;
        setLocalLikesCount(prevCount =>
          newLiked ? prevCount + 1 : Math.max(0, prevCount - 1)
        );

        // Parent feed / cache ko notify karo
        toggleFeedLike?.(post?.id);
        // Backend mutation: "currentlyLiked" = prevLiked
        toggleLike(post?.id, prevLiked);

        return newLiked;
      });
    },
    [onLikeOverride, toggleLike, toggleFeedLike, post?.id, disableInteractions]
  );

  return (
    <View className={`flex flex-row justify-between items-center mx-3 ${st}`}>
      <View className='flex flex-row  gap-3 items-center  px-3'>
        <TouchableOpacity
          className='flex flex-row items-center'
          onPress={(e) => {
            e.stopPropagation();
            handleLike(e);
          }}
          activeOpacity={0.7}
          // Button ko disable mat karo taa ke har tap pe turant response mile
          disabled={disableInteractions}
          accessibilityLabel={
            (onLikeOverride ? post?.is_liked : localLiked)
              ? 'Unlike post'
              : 'Like post'
          }
        >
          {(onLikeOverride ? post?.is_liked : localLiked)
            ? <HeartFullIcon width={20} height={20} />
            : <HeartIcon width={20} height={20} />}
          <Text className='font-inter text-sm font-normal text-lm-primary ml-2'>
            {onLikeOverride ? post?.total_likes : localLikesCount}
          </Text>
        </TouchableOpacity>
        {post?.allow_comments && (
          <TouchableOpacity
            className='flex flex-row items-center ml-3'
            disabled={disableInteractions}
            onPress={() => handleOpenSheet()}>
            <MessageIcon color='white' />
            <Text className='font-inter text-sm font-normal text-lm-primary ml-2'>
              {post?.total_comments}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          className='flex flex-row items-center ml-3'
          disabled={disableInteractions}
          onPress={() => handleShare(post?.id)}>
          <RepostIcon />
          <Text className='font-inter text-sm font-normal text-lm-primary ml-2'>
            {post?.total_reposts}
          </Text>
        </TouchableOpacity>
        <SimpleModal
          visible={visibleMenu === 'smile'}
          onClose={() => setVisibleMenu(null)}
          position="center"
          animation="fade"
          containerStyle={{
            backgroundColor: '#1F2937',
            height: 150,
            padding: 12,
            borderRadius: 8
          }}
        >
          <View className="flex-row items-start flex-wrap">
            {smileData.map((item, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleClickReaction(item)}
                className="p-2 hover:bg-gray-700 active:bg-gray-700 rounded-lg"
              >
                <Text className="font-inter text-2xl">{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </SimpleModal>
        <IconButton
          className=""
          disabled={disableInteractions}
          onPress={() => handleCLickMenu('smile')}>
          <SmileIcon color='white' />
        </IconButton>
      </View>

      {post?.profile_data?.user_id !== user?.id && (<>
        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation();
            handleOpenSafetyTip();
          }}
          activeOpacity={0.8}
          disabled={disableInteractions}
          className='bg-gray-7 rounded-full w-8 h-8 px-3 flex-row items-center justify-center'
        >
          <DollarIcon color='rgba(255, 199, 0, 1)' width={16} height={16} />
        </TouchableOpacity>
      </>)}

      {/* Only render Comments component when sheet is actually open to prevent unnecessary API calls */}
      {/* Use hasBeenOpened to ensure component only mounts after user explicitly opens the sheet */}
      {post?.allow_comments && hasBeenOpened && (
        <Comments
          sheetRef={sheetRef as any}
          postId={post?.id}
          isSheetOpen={isSheetOpen}
          allowComments={post.allow_comments}
          toggleFeedComents={toggleFeedComents}
          onSheetClose={handleCloseSheet}
          onSheetOpen={handleSheetOpen}
          onOpenComments={handleOpenSheet}
          initialReplyUser={pendingReplyUser}
          highlightCommentId={highlightCommentId}
        />
      )}

      <SafetyModal
        isOpen={isSafetyModalOpen}
        onClose={handleCloseSafetyModal}
        title="Safety Tip"
        message="Never send funds to users you don't trust."
        onContinue={handleContinueFromSafety}
        continueText="Continue"
        cancelText="Cancel"
        iconSize={45}
        showCancelButton={true}
      />

      {/* Only render DonateModal when it has been opened at least once */}
      {hasDonateModalBeenOpened && (
        <DonateModal
          ref={donateRef}
          recipientName={post?.profile_data?.nickname}
          recipientUserId={post?.profile_data?.user_id?.toString?.() || String(post?.user_id)}
          recipientImage={post?.profile_data?.profile_photo}
        />
      )}
    </View>
  );
}

export default memo(PostControllers);

