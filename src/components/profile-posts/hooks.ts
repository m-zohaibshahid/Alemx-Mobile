import { useState, useEffect, useRef, useMemo } from 'react';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { PostData } from 'types/services/posts';
import useReactionsPost from 'services/posts/get-reactions-post';
import useUser from 'store/user';
import useRefetchFeedStories from 'store/is-refetch-feed-stories';
import {
  useDeletePostMutation,
  useDeleteFeedPostMutation,
  useToggleSaveMutation,
  useAddReactionMutation,
  useDeleteReactionMutation,
  useReportPostMutation,
  useFetchShareLinkMutation
} from 'services/posts/mutations';
import useFollow from 'services/user/use-follow';
import useUnfollow from 'services/user/use-unfollow';
import usePinPost from 'services/posts/pin-post';
import useUnPinPost from 'services/posts/unpin-post';
import useArchivePost, { useUnArchivePost } from 'services/posts/archive-post';
import {
  usenotInterestedPost,
  useHideAuthorPost,
  useUpdatePostComments,
  useTurnOnPostNotifications,
  useTurnOffPostNotifications
} from 'services/posts/bookmarks-post';

export const useProfilePostHooks = (item: PostData) => {
  // Mutations
  const unpinPost = useUnPinPost();
  const pinPost = usePinPost();
  const archivePost = useArchivePost();
  const unArchivePost = useUnArchivePost();
  const hideAuthorMutation = useHideAuthorPost();
  const turnOnPostNotifications = useTurnOnPostNotifications();
  const turnOffPostNotifications = useTurnOffPostNotifications();
  const imNotInterested = usenotInterestedPost();
  const updatePostCommentsMutation = useUpdatePostComments();
  const deletePostMutation = useDeletePostMutation();
  const deleteFeedPostMutation = useDeleteFeedPostMutation();
  const toggleSaveMutation = useToggleSaveMutation();
  const addReactionMutation = useAddReactionMutation();
  const deleteReactionMutation = useDeleteReactionMutation();
  const reportPostMutation = useReportPostMutation();
  const fetchShareLinkMutation = useFetchShareLinkMutation();

  // State
  const [activeFreeSlide, setActiveFreeSlide] = useState(0);
  const [activeMedia, setActiveMedia] = useState<string | string[] | null>(null);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const [titleNotice, setTitleNotice] = useState('');
  const [btnNotice, setBtnNotice] = useState('');
  const [postShareId, setPostShareId] = useState<number | null>(null);
  const [isOpenShare, setIsOpenShare] = useState(false);
  const [videoDurations, setVideoDurations] = useState<Record<string, number>>({});
  const [isPinned, setIsPinned] = useState<boolean>(Boolean(item?.is_pin));
  const [isNotificationOn, setIsNotificationOn] = useState<boolean>(
    Boolean((item as any)?.is_notification_on ?? (item as any)?.is_notication_on ?? false)
  );
  const [isVisibleHideAuthor, setIsVisibleHideAuthor] = useState(false);
  const [titleHideAuthor, setTitleHideAuthor] = useState('');
  const [btnHideAuthor, setBtnHideAuthor] = useState('');
  const [isArchived, setIsArchived] = useState(Boolean(item.is_archive));
  const [allowCommentsState, setAllowCommentsState] = useState(Boolean(item.allow_comments));
  const [showMoreTags, setShowMoreTags] = useState(false);
  const [showMoreReactions, setShowMoreReactions] = useState(false);
  const [isVisibleMediaPopup, setIsVisibleMediaPopup] = useState(false);
  const [isVisibleVideoModal, setIsVisibleVideoModal] = useState(false);
  const [videoModalUrl, setVideoModalUrl] = useState<string | null>(null);
  const [isVisibleWhoLikes, setIsVisibleWhoLikes] = useState(false);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [isPopoverVisible, setIsPopoverVisible] = useState(false);
  const [videoMenuVisible, setVideoMenuVisible] = useState(false);
  const [videoQualityVisible, setVideoQualityVisible] = useState(false);
  const [playbackSpeedVisible, setPlaybackSpeedVisible] = useState(false);
  const [selectedVideoQuality, setSelectedVideoQuality] = useState('Auto');
  const [selectedPlaybackSpeed, setSelectedPlaybackSpeed] = useState('Default');
  const [actualVideoQuality, setActualVideoQuality] = useState('Auto');

  // Refs
  const sheetRef = useRef<BottomSheetModal>(null);
  const shareRef = useRef<BottomSheetModal>(null);
  const menuSheetRef = useRef<BottomSheetModal>(null);
  const reportRef = useRef<BottomSheetModal>(null);
  const whoLikesRef = useRef<BottomSheetModal>(null);
  const taggedPeopleRef = useRef<BottomSheetModal>(null);
  const videoRefs = useRef<Map<string, any>>(new Map());
  const isMountedRef = useRef(true);

  // Context & Store
  const { data: dataReactions, refetch: refetchReactions } = useReactionsPost(item.id);
  const user = useUser(state => state.user);
  const { mutate: follow } = useFollow();
  const { mutate: unfollow } = useUnfollow();
  const setUser = useUser(state => state.setUser);
  const toggleIsRefetchFeedStories = useRefetchFeedStories(state => state.toggleIsRefetchFeedStories);

  // Computed values
  const isOwnPost = useMemo(
    () => user?.user_id === item?.profile_data?.user_id,
    [user?.user_id, item?.profile_data?.user_id]
  );

  // Effects
  useEffect(() => {
    setIsNotificationOn(
      Boolean((item as any)?.is_notification_on ?? (item as any)?.is_notication_on ?? false)
    );
  }, [(item as any)?.is_notification_on, (item as any)?.is_notication_on]);

  useEffect(() => {
    setIsArchived(Boolean(item?.is_archive));
  }, [item?.is_archive]);

  useEffect(() => {
    setAllowCommentsState(Boolean(item?.allow_comments));
  }, [item?.allow_comments]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      videoRefs.current.forEach((videoRef) => {
        if (videoRef && typeof videoRef.pause === 'function') {
          try {
            videoRef.pause();
            videoRef.seek(0);
          } catch (error) {
            console.warn('Error cleaning up video:', error);
          }
        }
      });
      videoRefs.current.clear();
    };
  }, []);

  useEffect(() => {
    setIsPinned(Boolean(item?.is_pin));
  }, [item?.is_pin]);

  return {
    // Mutations
    unpinPost,
    pinPost,
    archivePost,
    unArchivePost,
    hideAuthorMutation,
    turnOnPostNotifications,
    turnOffPostNotifications,
    imNotInterested,
    updatePostCommentsMutation,
    deletePostMutation,
    deleteFeedPostMutation,
    toggleSaveMutation,
    addReactionMutation,
    deleteReactionMutation,
    reportPostMutation,
    fetchShareLinkMutation,
    follow,
    unfollow,
    // State
    activeFreeSlide,
    setActiveFreeSlide,
    activeMedia,
    setActiveMedia,
    activeMediaIndex,
    setActiveMediaIndex,
    isVisibleNotice,
    setIsVisibleNotice,
    titleNotice,
    setTitleNotice,
    btnNotice,
    setBtnNotice,
    postShareId,
    setPostShareId,
    isOpenShare,
    setIsOpenShare,
    videoDurations,
    setVideoDurations,
    isPinned,
    setIsPinned,
    isNotificationOn,
    setIsNotificationOn,
    isVisibleHideAuthor,
    setIsVisibleHideAuthor,
    titleHideAuthor,
    setTitleHideAuthor,
    btnHideAuthor,
    setBtnHideAuthor,
    isArchived,
    setIsArchived,
    allowCommentsState,
    setAllowCommentsState,
    showMoreTags,
    setShowMoreTags,
    showMoreReactions,
    setShowMoreReactions,
    isVisibleMediaPopup,
    setIsVisibleMediaPopup,
    isVisibleVideoModal,
    setIsVisibleVideoModal,
    videoModalUrl,
    setVideoModalUrl,
    isVisibleWhoLikes,
    setIsVisibleWhoLikes,
    shareLink,
    setShareLink,
    isPopoverVisible,
    setIsPopoverVisible,
    videoMenuVisible,
    setVideoMenuVisible,
    videoQualityVisible,
    setVideoQualityVisible,
    playbackSpeedVisible,
    setPlaybackSpeedVisible,
    selectedVideoQuality,
    setSelectedVideoQuality,
    selectedPlaybackSpeed,
    setSelectedPlaybackSpeed,
    actualVideoQuality,
    setActualVideoQuality,
    // Refs
    sheetRef,
    shareRef,
    menuSheetRef,
    reportRef,
    whoLikesRef,
    taggedPeopleRef,
    videoRefs,
    isMountedRef,
    // Context & Store
    dataReactions,
    refetchReactions,
    user,
    setUser,

    toggleIsRefetchFeedStories,
    // Computed
    isOwnPost
  };
};

