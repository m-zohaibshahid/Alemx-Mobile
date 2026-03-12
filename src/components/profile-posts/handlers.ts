import React, { useCallback, useMemo, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import Clipboard from '@react-native-clipboard/clipboard';
import { AxiosError } from 'axios';
import { PostData } from 'types/services/posts';
import { getProfile } from 'services/user';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { CustomError } from './types';
import { isVideo } from 'lib/utils/is-video';
import { useDownloadToDeviceWithProgress } from 'hooks/useDownloadToDeviceWithProgress';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';

interface UseHandlersProps {
  item: PostData;
  hooks: ReturnType<typeof import('./hooks').useProfilePostHooks>;
  refetchPosts?: () => void;
  toggleFeedLike?: (value: number) => void;
  toggleFeedSavePost?: (value: number) => void;
  toggleFeedFollow?: (value: number) => void;
  toggleFeedComents?: (value: number) => void;
  onPostDeleted?: (postId: number) => void;
  onAuthorHidden?: (userId: string | number) => void;
  onPostRemoved?: (postId: number) => void;
  freeImages: PostData['post_images'];
  allMediaUrls: string[];
}

export const useProfilePostHandlers = ({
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
}: UseHandlersProps) => {
  const navigation = useNavigation();
  const { showSuccess, showError } = useAppToast();

  // Use common download functionality
  const { 
    download, 
    isDownloading, 
    progress, 
    currentFileName, 
    thumbnailUrl: hookThumbnailUrl,
    cancelDownload 
  } = useDownloadToDeviceWithProgress();

  const isVideoDownloadInProgressRef = useRef(false);

  const {
    follow,
    unfollow,
    setUser,

    toggleIsRefetchFeedStories,
    deletePostMutation,
    deleteFeedPostMutation,
    toggleSaveMutation,
    addReactionMutation,
    deleteReactionMutation,
    reportPostMutation,
    fetchShareLinkMutation,
    unpinPost,
    pinPost,
    archivePost,
    unArchivePost,
    hideAuthorMutation,
    turnOnPostNotifications,
    turnOffPostNotifications,
    imNotInterested,
    updatePostCommentsMutation,
    isPinned,
    setIsPinned,
    isNotificationOn,
    setIsNotificationOn,
    isArchived,
    setIsArchived,
    allowCommentsState,
    setAllowCommentsState,
    isVisibleHideAuthor,
    setIsVisibleHideAuthor,
    setTitleHideAuthor,
    setBtnHideAuthor,
    setTitleNotice,
    setBtnNotice,
    setIsVisibleNotice,
    setShareLink,
    setActiveMedia,
    setActiveMediaIndex,
    setIsVisibleMediaPopup,
    isVisibleVideoModal,
    setIsVisibleVideoModal,
    videoModalUrl,
    setVideoModalUrl,
    isVisibleWhoLikes,
    setIsVisibleWhoLikes,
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
    dataReactions,
    user,
    menuSheetRef,
    reportRef,
    whoLikesRef,
    taggedPeopleRef,
    shareRef,
    setPostShareId,
    setIsOpenShare,
    videoRefs,
    isMountedRef
  } = hooks;

  const handleMenuClose = useCallback(() => {
    menuSheetRef.current?.dismiss();
  }, [menuSheetRef]);

  const handlePopoverMenuClose = useCallback(() => {
    hooks.setIsPopoverVisible(false);
  }, [hooks]);

  const handlePopoverMenuPress = useCallback(() => {
    hooks.setIsPopoverVisible(true);
  }, [hooks]);

  const handleFollow = useCallback(() => {
    handleMenuClose();
    const isFollowed = item?.profile_data?.is_followed;
    const changeFollowFunc = isFollowed ? unfollow : follow;

    changeFollowFunc(item?.profile_data?.user_id, {
      onSuccess: async () => {
        showSuccess(
          isFollowed
            ? `${item?.profile_data?.username} unfollowed`
            : `Now you are following ${item?.profile_data?.username}`
        );
        const res = await getProfile();
        if (res?.success && res?.data) {
          setUser(res.data);
        }
      },
      onError: (error: CustomError) => {
        const errorMessage = error?.response?.data?.error;
        showError(errorMessage || 'An error occurred');
      }
    });
    toggleFeedFollow && toggleFeedFollow(item.id);
  }, [item, follow, unfollow, setUser, toggleFeedFollow, handleMenuClose]);

  const handleClickDeletePost = useCallback(() => {
    handleMenuClose();
    setTitleNotice('Do you want to delete this post?');
    setBtnNotice('DELETE');
    setIsVisibleNotice(true);
  }, [handleMenuClose, setTitleNotice, setBtnNotice, setIsVisibleNotice]);

  const handleFetchShareLink = useCallback(async () => {
    try {
      const res = await fetchShareLinkMutation.mutateAsync(item.post_id);
      if (res) {
        setShareLink(res.data.url);
      }
    } catch (e) {
      console.log('Error fetch share link: ' + e);
    }
  }, [item.post_id, fetchShareLinkMutation, setShareLink]);

  const handleOpenShareSheet = useCallback((id: number) => {
    setPostShareId(id);
    setIsOpenShare(true);
    requestAnimationFrame(() => {
      shareRef.current?.present();
    });
    handleFetchShareLink();
  }, [setPostShareId, setIsOpenShare, shareRef, handleFetchShareLink]);

  const handlePinPostFromPopover = useCallback(async () => {
    try {
      if (isPinned) {
        const res = await unpinPost.mutateAsync(item?.post_id.toString());
        if (res?.success) {
          setIsPinned(false);
            showSuccess('Post unpinned successfully',)      
        }
      } else {
        const res = await pinPost.mutateAsync(item?.post_id.toString());
        if (res?.status_code === 409 && res?.detail === 'ReachedPinLimit') {
     
            showError( 'You have reached the pin limit',)
      
        } else {
          setIsPinned(true);
          showSuccess('Post pinned successfully',)      
        }
      }
      handlePopoverMenuClose();
    } catch (e) {
      console.log(`Error ${isPinned ? 'unpin' : 'pin'} post: ${e}`);
      showError('Failed to update pin status',)      
    }
  }, [isPinned, item?.post_id, unpinPost, pinPost, showSuccess, showError, handlePopoverMenuClose, setIsPinned]);

  const handleArchivePost = useCallback(async () => {
    const previousArchiveState = isArchived;
    try {
      setIsArchived(!isArchived);
      handlePopoverMenuClose();     
      if (!isArchived) {
        await archivePost.mutateAsync(item.post_id);
      } else {
        await unArchivePost.mutateAsync(item.post_id);
      }
      if (refetchPosts) {
        refetchPosts();
      }
    } catch (e) {
      setIsArchived(previousArchiveState);
      const error = e as AxiosError<any>;
      if (error?.response?.status === 409) {
        showError(!previousArchiveState ? 'Failed to archive post' : 'Failed to unarchive post',)      
      }
      console.log('Error handling archive/unarchive:', e);
    }
  }, [isArchived, item.post_id, archivePost, unArchivePost, showSuccess, showError, refetchPosts, handlePopoverMenuClose, setIsArchived]);

  const handleCopyLink = useCallback(async () => {
    try {
      const res = await fetchShareLinkMutation.mutateAsync(item.post_id);
      if (res?.data?.url) {
        Clipboard.setString(res.data.url);
          showSuccess('Link copied to clipboard',)      
      } else {
        showError('Failed to generate link',)      
      }
      handlePopoverMenuClose();
    } catch (e) {
      console.log('Error copying link:', e);
      showError('Failed to copy link',)      
    }
  }, [item.post_id, fetchShareLinkMutation, showSuccess, showError, handlePopoverMenuClose]);

  const handleToggleComments = useCallback(async () => {
    const previousState = allowCommentsState;
    const newCommentsState = !previousState;
    setAllowCommentsState(newCommentsState);
    try {
      await updatePostCommentsMutation.mutateAsync({
        postId: item.id.toString(),
        allowComments: newCommentsState,
        postData: item
      });
      showSuccess(newCommentsState ? 'Comments turned on' : 'Comments turned off',)      
      handlePopoverMenuClose();
      refetchPosts && refetchPosts();
    } catch (e) {
      setAllowCommentsState(previousState);
      console.log('Error toggling comments:', e);
      showError('Failed to update comment settings',)      
    }
  }, [allowCommentsState, item, updatePostCommentsMutation, showSuccess, showError, refetchPosts, handlePopoverMenuClose, setAllowCommentsState]);

  const handleOpenStatistics = useCallback(() => {
    handlePopoverMenuClose();
    navigation.navigate('PostStatistics', {
      postId: item.post_id,
      numericId: item.id.toString(),
      postData: {
        views: item.view_count || 30747,
        likes: item.total_likes || 1510,
        reposts: item.total_reposts || 99,
        posts: 27
      }
    });
  }, [item, navigation, handlePopoverMenuClose]);

  const handleOpenPostSettings = useCallback(() => {
    handlePopoverMenuClose();
    navigation.navigate('PostsPrivacy');
  }, [navigation, handlePopoverMenuClose]);

  const handleDeletePostFromPopover = useCallback(() => {
    handlePopoverMenuClose();
    setTitleNotice('Do you want to delete this post?');
    setBtnNotice('DELETE');
    setIsVisibleNotice(true);
  }, [handlePopoverMenuClose, setTitleNotice, setBtnNotice, setIsVisibleNotice]);

  const handleToggleBookmark = useCallback(() => {
    handlePopoverMenuClose();
    toggleSaveMutation.mutate(item.post_id, item?.is_saved ?? false);
    toggleFeedSavePost && toggleFeedSavePost(item.id);
  }, [item, toggleFeedSavePost, toggleSaveMutation, handlePopoverMenuClose]);

  const handleToggleNotification = useCallback(async () => {
    try {
      const isFollowed = Boolean(item?.profile_data?.is_followed);
      if (!isFollowed) {
          showError('Please follow user to enable notifications',)      
        handlePopoverMenuClose();
        return;
      }
      const authorId = item?.profile_data?.user_id?.toString() || item?.user_id?.toString();
      const currentlyOn = isNotificationOn;
      if (currentlyOn) {
        await turnOffPostNotifications.mutateAsync(authorId);
      } else {
        await turnOnPostNotifications.mutateAsync(authorId);
      }
      setIsNotificationOn(!currentlyOn);
      if (refetchPosts) {
        refetchPosts();
      }
      showSuccess(currentlyOn ? 'Notifications turned off' : 'Notifications turned on',)      
    } catch (error) {
      console.log('Error toggling notifications:', error);
      showError('Failed to toggle notifications',)      
    } finally {
      handlePopoverMenuClose();
    }
  }, [item, isNotificationOn, turnOffPostNotifications, turnOnPostNotifications, showSuccess, showError, refetchPosts, handlePopoverMenuClose, setIsNotificationOn]);

  const handleHideAuthorPosts = useCallback(async () => {
    try {
      const authorUserId = item.user_id ?? item.profile_data?.user_id;
      await hideAuthorMutation.mutateAsync(authorUserId);
      setIsVisibleHideAuthor(false);
      showSuccess("Author's posts hidden successfully",)      
      toggleFeedFollow && toggleFeedFollow(item.id);
      onAuthorHidden?.(authorUserId);
    } catch (error) {
      if ((error as any)?.response?.status === 400) {
        showError('Author already hidden',)      
      }
      console.log("Failed ko Hide Author's post :", error);
    }
  }, [item, hideAuthorMutation, showSuccess, showError, toggleFeedFollow, setIsVisibleHideAuthor, onAuthorHidden]);

  const handleClickHideAuthor = useCallback(() => {
    setTitleHideAuthor("You'll remain subscribed, but their posts will be hidden from view");
    setBtnHideAuthor("Hide author's posts");
    setIsVisibleHideAuthor(true);
  }, [setTitleHideAuthor, setBtnHideAuthor, setIsVisibleHideAuthor]);

  const handleNotInterested = useCallback(async () => {
    try {
      await imNotInterested.mutateAsync(item.post_id);
      showSuccess('Marked as not interested',)      
      handlePopoverMenuClose();
      onPostRemoved?.(item.id);
    } catch (error) {
      showError('Failed to mark as not interested');
    }
  }, [item.post_id, item.id, imNotInterested, showSuccess, showError, handlePopoverMenuClose, onPostRemoved]);

  const handleReportPost = useCallback(() => {
    handlePopoverMenuClose();
    handleOpenReportSheet();
  }, [handlePopoverMenuClose]);

  const handleDeletePost = useCallback(() => {
    setTitleNotice('');
    setBtnNotice('');
    setIsVisibleNotice(false);
    handleMenuClose();
    if (onPostDeleted) {
      onPostDeleted(item.id);
    }
    if (user) {
      setUser({
        ...user,
        total_posts: Math.max(0, (user.total_posts ?? 1) - 1)
      });
    }
    deletePostMutation.mutate(item.id, {
      onError: () => {
        if (user) {
          setUser({
            ...user,
            total_posts: (user.total_posts ?? 0) + 1
          });
        }
      },
      onSuccess: () => {
        toggleIsRefetchFeedStories();
      }
    });
  }, [item.id, user, setUser, toggleIsRefetchFeedStories, deletePostMutation, handleMenuClose, onPostDeleted, setTitleNotice, setBtnNotice, setIsVisibleNotice]);

  const handleDeleteNotMyPost = useCallback(() => {
    setTitleNotice('');
    setBtnNotice('');
    setIsVisibleNotice(false);
    handleMenuClose();
    if (onPostDeleted) {
      const postIdToDelete = item.post_id || item.id;
      onPostDeleted(typeof postIdToDelete === 'string' ? parseInt(postIdToDelete, 10) : postIdToDelete);
    }
    deleteFeedPostMutation.mutate(item.post_id, {
      onError: () => { },
      onSuccess: () => {
        toggleIsRefetchFeedStories();
      }
    });
  }, [item, toggleIsRefetchFeedStories, deleteFeedPostMutation, handleMenuClose, onPostDeleted, setTitleNotice, setBtnNotice, setIsVisibleNotice]);

  const handleSaveOrUnSavePost = useCallback(() => {
    handleMenuClose();
    toggleSaveMutation.mutate(item.post_id, item?.is_saved ?? false);
    toggleFeedSavePost && toggleFeedSavePost(item.id);
  }, [item, toggleFeedSavePost, toggleSaveMutation, handleMenuClose]);

  const handleAddReactionToPost = useCallback((smile: string) => {
    addReactionMutation.mutate({ postId: item.id, reaction: smile });
  }, [item.id, addReactionMutation]);

  const handleDeleteReactionToPost = useCallback(() => {
    deleteReactionMutation.mutate(item.id);
  }, [item.id, deleteReactionMutation]);

  const handleClickReaction = useCallback((clickSmile: string) => {
    if (dataReactions && clickSmile === dataReactions.my_reaction) {
      handleDeleteReactionToPost();
    } else {
      handleAddReactionToPost(clickSmile);
    }
  }, [dataReactions, handleDeleteReactionToPost, handleAddReactionToPost]);

  const handleRedirectToProfile = useCallback(() => {
    // ✅ Pause all videos before navigating to profile
    let pausedCount = 0;
    videoRefs.current.forEach((videoRef, videoUrl) => {
      if (videoRef) {
        try {
          if (typeof videoRef.pause === 'function') {
            videoRef.pause();
            pausedCount++;
          } else {
            console.warn('⚠️ Video ref does not have pause method:', videoUrl, videoRef);
          }
        } catch (error) {
          console.warn('⚠️ Error pausing video:', videoUrl, error);
        }
      }
    });

    if (user?.user_id === item?.profile_data?.user_id) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
        params: { sentContactEmail: false }
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: item?.profile_data?.user_id
        }
      });
    }
  }, [user?.user_id, item?.profile_data?.user_id, navigation, videoRefs]);

  const handleOpenReportSheet = useCallback(() => {
    reportRef.current?.present();
  }, [reportRef]);

  const handleCloseReportSheet = useCallback(() => {
    if (reportRef?.current) {
      reportRef.current.dismiss();
    }
  }, [reportRef]);

  const handleOpenWhoLikesSheet = useCallback(() => {
    whoLikesRef.current?.present();
    setIsVisibleWhoLikes(!isVisibleWhoLikes);
  }, [whoLikesRef, isVisibleWhoLikes, setIsVisibleWhoLikes]);

  const handleOpenTaggedPeople = useCallback(() => {
    taggedPeopleRef.current?.present();
  }, [taggedPeopleRef]);

  const handleSendReport = useCallback((reason: string) => {
    if (reason && item?.id) {
      const data = {
        content_type: 'POST' as const,
        content_id: item?.id,
        report: reason
      };
      reportPostMutation.mutate(data, {
        onSuccess: () => {
          handleMenuClose();
          handleCloseReportSheet();
        }
      });
    }
  }, [item?.id, reportPostMutation, handleMenuClose, handleCloseReportSheet]);

  const handlePinPost = useCallback(async () => {
    handleMenuClose();
    try {
      if (isPinned) {
        showSuccess('The post has been successfully unpinned');
        const res = await unpinPost.mutateAsync(item?.post_id.toString());
        if (!res?.success) {
          showError('Failed to unpin post');
        } else {
          setIsPinned(false);
        }
      } else {
        showSuccess('The post has been successfully pinned');
        const res = await pinPost.mutateAsync(item?.post_id.toString());
        if (res?.status_code === 409 && res?.detail === 'ReachedPinLimit') {
          showError('You have reached the pin limit');
        } else if (!res.success) {
          showError('Failed to pin post');
        } else {
          setIsPinned(true);
        }
      }
      refetchPosts && refetchPosts();
    } catch (e) {
      showError(`Failed to ${isPinned ? 'unpin' : 'pin'} post`);
      console.log(`Error ${isPinned ? 'unpin' : 'pin'} post: ${e}`);
    }
  }, [isPinned, item?.post_id, unpinPost, pinPost, refetchPosts, handleMenuClose, setIsPinned]);

  const handleRedirectToProfileUser = useCallback((user_id: string) => {
    // ✅ Pause all videos before navigating to profile
    let pausedCount = 0;
    videoRefs.current.forEach((videoRef, videoUrl) => {
      if (videoRef) {
        try {
          if (typeof videoRef.pause === 'function') {
            videoRef.pause();
            pausedCount++;

          } else {
            console.warn('⚠️ Video ref does not have pause method:', videoUrl, videoRef);
          }
        } catch (error) {
          console.warn('⚠️ Error pausing video:', videoUrl, error);
        }
      }
    });
    if (user?.user_id === user_id) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
        params: { sentContactEmail: false }
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: user_id
        }
      });
    }
  }, [user?.user_id, navigation, videoRefs]);

  const handleClickHashtag = useCallback((hashtag: string) => {
    navigation.navigate('UsersSearch', { hashtag });
  }, [navigation]);

  const handleOpenLocationMap = useCallback(() => {
    const location = item?.location as any;
    if (!location) {
      return;
    }

    const parseCoordinate = (value: unknown): number | null => {
      if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
      }
      if (typeof value === 'string') {
        const parsed = parseFloat(value);
        if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
          return parsed;
        }
      }
      return null;
    };

    const latitudeCandidates: unknown[] = [
      location?.latitude,
      location?.lat,
      location?.coords?.latitude,
      location?.coordinates?.latitude,
      location?.address?.latitude,
      location?.address?.lat
    ];

    const longitudeCandidates: unknown[] = [
      location?.longitude,
      location?.lon,
      location?.lng,
      location?.coords?.longitude,
      location?.coordinates?.longitude,
      location?.address?.longitude,
      location?.address?.lon
    ];

    const findCoordinate = (candidates: unknown[]): number | null => {
      for (const candidate of candidates) {
        const parsed = parseCoordinate(candidate);
        if (parsed !== null) {
          return parsed;
        }
      }
      return null;
    };

    const latitude = findCoordinate(latitudeCandidates);
    const longitude = findCoordinate(longitudeCandidates);

    if (latitude === undefined || latitude === null || longitude === undefined || longitude === null) {
      showError('Location coordinates not available');
      return;
    }

    const finalLatitude = latitude as number;
    const finalLongitude = longitude as number;

    (navigation as any).navigate('LocationReels', {
      location: {
        latitude: finalLatitude,
        longitude: finalLongitude,
        name: location?.name ?? '',
        city: location?.city ?? location?.address?.city ?? '',
        country: location?.country ?? location?.address?.country ?? ''
      }
    } as never);
  }, [item?.location, navigation]);

  const handleRedirectToViewPost = useCallback(() => {
    if (item?.post_id) {
      navigation.navigate('Post', { postId: item?.post_id as unknown as string });
    }
  }, [item?.post_id, navigation]);

  const handleOpenMediaPopup = useCallback((url: string, index?: number) => {
    if (!url || typeof url !== 'string' || url.trim() === '') {
      console.log('Invalid URL provided:', url);
      return;
    }

    // Pause all videos before opening modal
    console.log('🛑 Pausing all videos before opening modal. Total refs:', videoRefs.current.size);
    let pausedCount = 0;
    videoRefs.current.forEach((videoRef, videoUrl) => {
      if (videoRef) {
        try {
          // Try pause method first
          if (typeof videoRef.pause === 'function') {
            videoRef.pause();
            pausedCount++;
            console.log('✅ Paused video:', videoUrl);
          } else {
            console.warn('⚠️ Video ref does not have pause method:', videoUrl, videoRef);
          }
        } catch (error) {
          console.warn('❌ Error pausing video:', videoUrl, error);
        }
      } else {
        console.warn('⚠️ Null video ref for:', videoUrl);
      }
    });

    let fullUrl = url.trim();
    if (!fullUrl.startsWith('http')) {
      const cleanUrl = fullUrl.startsWith('/') ? fullUrl.substring(1) : fullUrl;
      fullUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
    }

    // ✅ Check if the URL is a video - if yes, open VideoPostModal directly
    const isVideoFile = isVideo(fullUrl);
    console.log('🎬 Media type check:', { url: fullUrl, isVideo: isVideoFile });

    if (isVideoFile) {
      setVideoModalUrl(fullUrl);
      setIsVisibleVideoModal(true);
      return;
    }

    // ✅ For images, use ViewMediaPopup as before
    console.log('🖼️ Opening ViewMediaPopup for image:', fullUrl);

    // ✅ If index is provided (e.g., from carousel activeSlide), validate it first
    let clickedIndex = index;
    if (clickedIndex !== undefined && clickedIndex >= 0 && clickedIndex < allMediaUrls.length) {
      // Validate that the URL at this index matches the clicked URL
      const urlAtIndex = allMediaUrls[clickedIndex];
      const normalizedUrlAtIndex = urlAtIndex?.replace('https://dpgpxxmt6druy.cloudfront.net/', '');
      const normalizedFullUrl = fullUrl.replace('https://dpgpxxmt6druy.cloudfront.net/', '');
      if (normalizedUrlAtIndex !== normalizedFullUrl && urlAtIndex !== fullUrl) {
        // Index doesn't match URL, fall back to URL matching
        clickedIndex = undefined;
      }
    }

    if (clickedIndex === undefined || clickedIndex < 0) {
      clickedIndex = allMediaUrls.findIndex(mediaUrl => {
        const normalizedMediaUrl = mediaUrl.replace('https://dpgpxxmt6druy.cloudfront.net/', '');
        const normalizedFullUrl = fullUrl.replace('https://dpgpxxmt6druy.cloudfront.net/', '');
        return normalizedMediaUrl === normalizedFullUrl || mediaUrl === fullUrl;
      });
    }

    if (allMediaUrls.length > 1 && clickedIndex >= 0 && clickedIndex < allMediaUrls.length) {
      setActiveMedia(allMediaUrls);
      setActiveMediaIndex(clickedIndex);
    } else {
      setActiveMedia(fullUrl);
      setActiveMediaIndex(0);
    }
    setIsVisibleMediaPopup(true);
  }, [allMediaUrls, setActiveMedia, setActiveMediaIndex, setIsVisibleMediaPopup, setVideoModalUrl, setIsVisibleVideoModal, videoRefs]);

  const handleCloseMediaPopup = useCallback(() => {
    setIsVisibleMediaPopup(false);
    setActiveMedia(null);
    setActiveMediaIndex(0);
  }, [setIsVisibleMediaPopup, setActiveMedia, setActiveMediaIndex]);

  const handleCloseVideoModal = useCallback(() => {
    setIsVisibleVideoModal(false);
    setVideoModalUrl(null);
  }, [setIsVisibleVideoModal, setVideoModalUrl]);

  // Video menu handlers
  const handleVideoMenuOpen = useCallback(() => {
    console.log('🎬 handleVideoMenuOpen called');
    console.log('🎬 videoModalUrl:', videoModalUrl);
    console.log('🎬 Setting videoMenuVisible to true');
    setVideoMenuVisible(true);
    console.log('🎬 videoMenuVisible set to true');
  }, [setVideoMenuVisible, videoModalUrl]);

  const handleVideoMenuClose = useCallback(() => {
    setVideoMenuVisible(false);
  }, [setVideoMenuVisible]);

  const handleVideoDownload = useCallback(async () => {
    if (!videoModalUrl) return;
    if (isDownloading || isVideoDownloadInProgressRef.current) return; // prevent multiple downloads on rapid tap
    isVideoDownloadInProgressRef.current = true;
    handleVideoMenuClose();

    try {
      // Determine file type and extension
      const urlParts = videoModalUrl.split('/');
      const rawFileName = urlParts[urlParts.length - 1] || 'video';
      const fileName = rawFileName.split('?')[0];
      const extension = fileName.split('.').pop()?.toLowerCase() || '';

      const videoExtensions = ['mov', 'mp4', 'avi', 'mkv', 'flv', 'm4v', 'webm'];
      const finalExtension = videoExtensions.includes(extension) ? 'mp4' : 'mp4';
      const postId = item.id || Date.now();
      const finalFileName = `post_${postId}.${finalExtension}`;

      // Download using common functionality with progress
      await download({
        url: videoModalUrl,
        fileName: finalFileName,
        thumbnailUrl: item.post_images?.[0]?.images?.image_url,
        showToast: false,
        onSuccess: async (filePath) => {
          try {
            if (filePath) {
              await CameraRoll.save(filePath, { type: 'video', album: 'Posts' });
              showSuccess('Saved to gallery');
            }
            console.log('✅ Post video downloaded successfully to:', filePath);
          } catch (e) {
            console.error('Error saving post video to gallery:', e);
            showError('Downloaded but failed to save to gallery');
          } finally {
            isVideoDownloadInProgressRef.current = false;
          }
        },
        onError: (error) => {
          console.error('❌ Post video download failed:', error);
          showError('Failed to download video');
          isVideoDownloadInProgressRef.current = false;
        },
      });
    } catch (error) {
      console.error('Error in handleVideoDownload:', error);
      showError('Failed to download video');
    } finally {
      isVideoDownloadInProgressRef.current = false;
    }
  }, [videoModalUrl, handleVideoMenuClose, download, item.id, isDownloading]);

  const handleVideoCopy = useCallback(() => {
    if (!videoModalUrl) return;
    handleVideoMenuClose();

    try {
      Clipboard.setString(videoModalUrl);
      showSuccess('Link copied to clipboard');
    } catch (err) {
      console.warn('Failed to copy link', err);
      showError('Copy not available');
    }
  }, [videoModalUrl, handleVideoMenuClose]);

  const handleVideoReport = useCallback(() => {
    handleVideoMenuClose();
    handleOpenReportSheet();
  }, [handleVideoMenuClose, handleOpenReportSheet]);

  const handleOpenVideoQuality = useCallback(() => {
    handleVideoMenuClose();
    setVideoQualityVisible(true);
  }, [handleVideoMenuClose, setVideoQualityVisible]);

  const handleOpenVideoPlaybackSpeed = useCallback(() => {
    handleVideoMenuClose();
    setPlaybackSpeedVisible(true);
  }, [handleVideoMenuClose, setPlaybackSpeedVisible]);


  return {
    handleMenuClose,
    handlePopoverMenuClose,
    handlePopoverMenuPress,
    handleFollow,
    handleClickDeletePost,
    handleFetchShareLink,
    handleOpenShareSheet,
    handlePinPostFromPopover,
    handleArchivePost,
    handleCopyLink,
    handleToggleComments,
    handleOpenStatistics,
    handleOpenPostSettings,
    handleDeletePostFromPopover,
    handleToggleBookmark,
    handleToggleNotification,
    handleHideAuthorPosts,
    handleClickHideAuthor,
    handleNotInterested,
    handleReportPost,
    handleDeletePost,
    handleDeleteNotMyPost,
    handleSaveOrUnSavePost,
    handleAddReactionToPost,
    handleDeleteReactionToPost,
    handleClickReaction,
    handleRedirectToProfile,
    handleOpenReportSheet,
    handleCloseReportSheet,
    handleOpenWhoLikesSheet,
    handleOpenTaggedPeople,
    handleSendReport,
    handlePinPost,
    handleRedirectToProfileUser,
    handleClickHashtag,
    handleOpenLocationMap,
    handleRedirectToViewPost,
    handleOpenMediaPopup,
    handleCloseMediaPopup,
    handleCloseVideoModal,
    handleVideoMenuOpen,
    handleVideoMenuClose,
    handleOpenVideoQuality,
    handleOpenVideoPlaybackSpeed,
    handleVideoDownload,
    handleVideoCopy,
    handleVideoReport,
    hookThumbnailUrl,
    isDownloading,
    progress,
    currentFileName,
    cancelDownload
  };
};

