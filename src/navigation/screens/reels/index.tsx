import React, { useCallback, useMemo, useRef, useState, useEffect, memo, act } from 'react';
import { View, ActivityIndicator, Dimensions, Text, Modal, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { BackHandler } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { Camera } from 'react-native-vision-camera';
import TrackPlayer, { State } from 'react-native-track-player';
import { FlashList } from '@shopify/flash-list';
import { IS_IOS } from 'lib/constants/platform';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { debounce } from 'lib/utils/debounce';
import { useDownloadToDeviceWithProgress } from 'hooks/useDownloadToDeviceWithProgress';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import useUser from 'store/user';
import { ReelsData } from 'types/services/reels';
import type { ReelsStackScreenProps } from 'types/navigation';

// Components
import ReelsItem from './components/ReelsItem';
import ReelsTopBar from './components/ReelsTopBar';
import ReelsVideoSlider from './components/ReelsVideoSlider';
import ShareReels from 'components/share-reels';
import CustomComments from 'components/custom-comments';
import ReportActionSheet from 'components/report-action-sheet';
import TaggedPeople from 'components/tagged-people';
import PollReels from 'components/poll-reels';
import NoticeTimeHide from 'components/notice-time-hide';
import ReelsDropDown from 'components/reels-dropdown';

// Hooks
import { useReelsState } from './hooks/useReelsState';
import { useReelsActions } from './hooks/useReelsActions';
import { useReelsPlayer } from './hooks/useReelsPlayer';
import { useSortTypes } from './config/sortTypes';
import { useMenuTypes } from './config/menuTypes';

// Icons (for activeSort initial state)
import LikeReelsIcon from 'assets/svgs/like-reels.svg';
import FriendsReelsIcon from 'assets/svgs/friends-reels.svg';
import NearMeReelIcon from 'assets/svgs/nearMeReelIcon.svg';
import DownloadProgressModal from 'components/modals/download-progress';
import DonateModal from 'components/posts-donates/DonateModal';
import { BottomModalRef } from 'components/posts-donates/BottomModal';

// Optimization: Memoize static components
const MemoizedNoticeTimeHide = memo(NoticeTimeHide);
const MemoizedReelsDropDown = memo(ReelsDropDown);
const ITEM_VISIBLE_PERCENT_THRESHOLD = 80;
const MINIMUM_VIEW_TIME = 100;
const MAX_CACHED_VIDEOS = 20;
const END_REACHED_THRESHOLD = 2;
const SCROLL_EVENT_THROTTLE = 16;
const DRAW_DISTANCE = 3;
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

function ReelsScreen({ route }: ReelsStackScreenProps<'Reels'>) {
  const { showSuccess, showError } = useAppToast();
  const navigation = useNavigation();
  const user = useUser(state => state.user);
  const donateRef = useRef<BottomModalRef>(null);

  // Use common download functionality
  const { 
    download, 
    progress, 
    currentFileName, 
    isDownloading, 
    thumbnailUrl: hookThumbnailUrl,
    cancelDownload 
  } = useDownloadToDeviceWithProgress();

  // Guard to prevent double downloads (reset when isDownloading becomes false e.g. after cancel)
  const isDownloadingRef = useRef(false);
  useEffect(() => {
    if (!isDownloading) isDownloadingRef.current = false;
  }, [isDownloading]);

  // Local focus/blur state
  const [isScreenFocused, setIsScreenFocused] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);
  const [hasDonateModalBeenOpened, setHasDonateModalBeenOpened] = useState(false);

  const handleOpenSafetyTip = () => {
    setHasDonateModalBeenOpened(true);

    setTimeout(() => {
      donateRef.current?.present();
    }, 450);
  };

  // State management hook
  const {
    currentIndex,
    storedReels,
    activeItem,
    data,
    setStoredReels,
    setActiveItem,
    setCurrentVisibleIndex,
    height,
    isRefreshing,
    reelsData,
    isLoading,
    isFetchingNextPage,
    feedType,
    isVideo: isActiveVideo, // Only for slider/ui
    setFeedType,
    setHeight,
    loadMoreReels,
    handleRefresh,
    handleScroll,
    onViewableItemsChanged,
    refetch,
  } = useReelsState({ route });

  console.log('activeItem_________________________________', activeItem?.profile)

  // Secondary height stabilization
  useEffect(() => {
    if (height === 0 || !height) {
      setHeight(SCREEN_HEIGHT);
    }
  }, [height, setHeight]);

  // Local UI state - Group related states
  const [uiState, setUiState] = useState({
    isVisibleNotice: false,
    isVisibleSort: false,
    isVisibleMenu: false,
    isOpenShare: false,
    isOpenComments: false,
    isOpenPoll: false,
    isSliderVisible: true,
  });

  // Track an initial reply target if returning from CommentActions
  const [pendingReplyUser, setPendingReplyUser] = useState<{ id: number; name: string } | null>(null);

  // Video player state - Group related states
  const [playerState, setPlayerState] = useState({
    duration: 0,
    currentTime: 0,
    isManuallySeeking: false,
    previewPosition: 0,
    isPreviewVisible: false,
  });

  // Individual pause states per video - use ref to avoid re-renders
  const pauseStateRef = useRef<{ [key: number]: boolean }>({});

  // Actions hook - memoize config
  const actionsConfig = useMemo(() => ({
    activeItem,
    storedReels,
    setStoredReels,
    setActiveItem,
    setIsVisibleNotice: (value: React.SetStateAction<boolean>) =>
      setUiState(prev => ({
        ...prev,
        isVisibleNotice: typeof value === 'function' ? value(prev.isVisibleNotice) : value
      }))
  }), [activeItem, storedReels, setStoredReels, setActiveItem]);

  const {
    handleFollow,
    handleLikeReelToggle,
    handleAddToBookmarksReel,
    handleNotInterestedReel,
    handleSendReport,
    handleFetchShareLinkToStory,
    handleShareReelToggle,
    handleCommentsReelToggle,
    cleanup: cleanupActions
  } = useReelsActions(actionsConfig);

  // Player hook
  const { isKeyboardVisible } = useReelsPlayer({
    activeItem,
    isScreenFocused,
    autoplay,
    hasInitialized
  });

  // Refs - Initialize once
  const videoRefs = useRef(new Map<number, any>());
  const previewRef = useRef<any>(null);
  const flashListRef = useRef<any>(null);
  const isMountedRef = useRef(true);

  // Debounced slider currentTime (like My Reels implementation)
  const currentTimeRef = useRef(0);

  // Sheet refs
  const shareSheetRef = useRef<BottomSheetModal>(null) as React.RefObject<BottomSheetModal>;
  const taggedSheetRef = useRef<BottomSheetModal>(null) as React.RefObject<BottomSheetModal>;
  const commentsSheetRef = useRef<BottomSheetModal>(null) as React.RefObject<BottomSheetModal>;
  const reportSheetRef = useRef<BottomSheetModal>(null) as React.RefObject<BottomSheetModal>;
  const pollSheetRef = useRef<BottomSheetModal>(null) as React.RefObject<BottomSheetModal>;

  // Active sort state - sync with feedType and route params
  const [activeSort, setActiveSort] = useState(() => {
    if (route.params?.initial) {
      return {
        title: route.params.initial.title,
        svg: route.params.initial.svg
      };
    }
    // Check route params type to set initial sort
    if (route.params?.type) {
      if (route.params.type === 'friends') {
        return {
          title: 'People I Follow',
          svg: <FriendsReelsIcon />
        };
      }
      if (route.params.type === 'near_me') {
        return {
          title: 'Near Me',
          svg: <NearMeReelIcon />
        };
      }
    }

    // Default to recommended
    return {
      title: 'RECOMMENDED',
      svg: <LikeReelsIcon />
    };
  });


  useEffect(() => {
    if (feedType === 'friends') {
      setActiveSort({
        title: 'People I Follow',
        svg: <FriendsReelsIcon />
      });
    } else if (feedType === 'recommended') {
      setActiveSort({
        title: 'RECOMMENDED',
        svg: <LikeReelsIcon />
      });
    } else if (feedType === 'near_me') {
      setActiveSort({
        title: 'Near Me',
        svg: <NearMeReelIcon />
      });
    }
  }, [feedType]);


  const viewabilityConfig = useMemo(() => ({
    itemVisiblePercentThreshold: ITEM_VISIBLE_PERCENT_THRESHOLD,
    minimumViewTime: MINIMUM_VIEW_TIME
  }), []);


  useFocusEffect(
    useCallback(() => {
      const onFocus = async () => {
        setIsScreenFocused(true);
        setAutoplay(true);
        setHasInitialized(true);

        if (route.params?.returnFromMyReels) {
          setStoredReels([]);
          setActiveItem(null);
          setCurrentVisibleIndex(0);
          refetch();
          navigation.setParams({} as any);
        }
      };

      const onBlur = async () => {
        setIsScreenFocused(false);
        setAutoplay(false);

   
        try {
          const state = await (TrackPlayer as any).getState();
          if (state === State.Playing) {
            await TrackPlayer.pause();
          }
        } catch { }
      };

      const onHardwareBack = () => {
        setAutoplay(false);

   
        (async () => {
          try {
            const state = await (TrackPlayer as any).getState();
            if (state === State.Playing) {
              await TrackPlayer.pause();
            }
          } catch { }
        })();

        return false;
      };

      const unsubscribeFocus = navigation.addListener('focus', onFocus);
      const unsubscribeBlur = navigation.addListener('blur', onBlur);
      const backHandler = BackHandler.addEventListener('hardwareBackPress', onHardwareBack);

      
      onFocus();

      return () => {
        unsubscribeFocus();
        unsubscribeBlur();
        backHandler.remove();

      
        (async () => {
          try {
            const state = await (TrackPlayer as any).getState();
            if (state === State.Playing) {
              await TrackPlayer.pause();
            }
          } catch { }
        })();
      };
    }, [navigation, route.params?.returnFromMyReels, refetch, setStoredReels, setActiveItem, setCurrentVisibleIndex])
  );

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      videoRefs.current.clear();
      cleanupActions();
    };
  }, [cleanupActions]);

  const cleanupVideoCache = useCallback(
    (currentActiveId?: number) => {
      const currentIds = new Set(reelsData.map(reel => reel.id));

      if (videoRefs.current.size > MAX_CACHED_VIDEOS) {
        const allIds = Array.from(videoRefs.current.keys());
        const idsToKeep = new Set<number>();

        // Always keep active item
        if (currentActiveId) {
          idsToKeep.add(currentActiveId);
        }

        // Keep neighbours around active item (previous 2, next 2)
        if (currentActiveId) {
          const currentIndexInData = reelsData.findIndex(r => r.id === currentActiveId);
          if (currentIndexInData !== -1) {
            for (
              let i = Math.max(0, currentIndexInData - 2);
              i <= Math.min(reelsData.length - 1, currentIndexInData + 2);
              i++
            ) {
              idsToKeep.add(reelsData[i].id);
            }
          }
        }

        // Keep last 5 viewed items (by insertion order)
        const lastViewed = allIds.slice(-5);
        lastViewed.forEach(id => idsToKeep.add(id));

        // Remove old / unused refs
        videoRefs.current.forEach((ref, id) => {
          if (!idsToKeep.has(id) && !currentIds.has(id)) {
            try {
              ref?.destroy?.();
            } catch {
              // ignore destroy errors
            }
            videoRefs.current.delete(id);
          }
        });
      }
    },
    [reelsData]
  );

  // Cleanup cache when active item changes
  useEffect(() => {
    if (activeItem?.id) {
      cleanupVideoCache(activeItem.id);
    }
  }, [activeItem?.id, cleanupVideoCache]);

  // Handle active item change - optimized
  useEffect(() => {
    pauseStateRef.current = {};

    // Batch video operations
    videoRefs.current.forEach((videoRef, id) => {
      if (videoRef && id !== activeItem?.id) {
        try {
          videoRef.pause?.();
        } catch (error) {
          // Silent fail
        }
      }
    });
  }, [activeItem]);

  // Reset state when active item changes
  useEffect(() => {
    setUiState(prev => ({ ...prev, isOpenPoll: false }));
    // Reset player state when changing items
    setPlayerState(prev => ({ 
      ...prev, 
      duration: isActiveVideo ? 0 : 10, // Default 10 for images
      currentTime: 0 
    }));
    currentTimeRef.current = 0;
  }, [activeItem?.id, isActiveVideo]);

  const handleAutoAdvance = useCallback(() => {
    if (storedReels.length === 0) return;
    
    const nextIndex = currentIndex + 1;
    if (nextIndex < storedReels.length) {
      console.log(`[Reels] Auto-advancing from ${currentIndex} to ${nextIndex}`);
      flashListRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true
      });
    } else {
      console.log('[Reels] Reached end of feed, cannot auto-advance');
      // Possibly load more reels if available
      loadMoreReels();
    }
  }, [currentIndex, storedReels, loadMoreReels]);

  // Handle press outside - memoized
  const handlePressOutside = useCallback(() => {
    setUiState(prev => ({
      ...prev,
      isVisibleSort: false,
      isVisibleMenu: false
    }));
  }, []);

  // Stable sort toggle handler so ReelsTopBar doesn't re-render on every parent render
  const handleSortToggle = useCallback(() => {
    setUiState(prev => ({
      ...prev,
      isVisibleSort: !prev.isVisibleSort,
      isVisibleMenu: false
    }));
  }, []);

  // Handle pause toggle - optimized with state update for re-render
  const [pauseUpdateTrigger, setPauseUpdateTrigger] = useState(0);
  const handleClickPause = useCallback((id: number) => {
    const newPauseState = !pauseStateRef.current[id];
    pauseStateRef.current[id] = newPauseState;

    // Force re-render by updating trigger state
    setPauseUpdateTrigger(prev => prev + 1);

    if (newPauseState) {
      TrackPlayer.pause();
    } else {
      TrackPlayer.play();
    }
  }, []);

  // Handle seek - memoized
  const handleSeek = useCallback((value: number) => {
    if (reelsData[currentIndex]) {
      const currentId = reelsData[currentIndex].id;
      const currentVideoRef = videoRefs.current.get(currentId);

      if (currentVideoRef) {
        setPlayerState(prev => ({ ...prev, isManuallySeeking: true }));
        currentVideoRef.seek(value);
        setPlayerState(prev => ({ ...prev, currentTime: value }));

        pauseStateRef.current[currentId] = true;

        setTimeout(() => {
          pauseStateRef.current[currentId] = false;
          setPlayerState(prev => ({ ...prev, isManuallySeeking: false }));
        }, 100);
      }
    }
  }, [reelsData, currentIndex]);

  // Handle slider value change
  const handleSliderValueChange = useCallback((value: number) => {
    handlePressOutside();
    
    const windowWidth = Dimensions.get('window').width;
    const newPosition = Math.min((value / playerState.duration) * windowWidth, windowWidth - 25);

    setPlayerState(prev => ({ 
      ...prev, 
      isPreviewVisible: true,
      previewPosition: newPosition,
      currentTime: value 
    }));

    if (previewRef.current) {
      previewRef.current.seek(value);
    }
  }, [handlePressOutside, playerState.duration]);

  // Handle slider complete
  const handleSliderComplete = useCallback((value: number) => {
    handleSeek(value);
    setTimeout(() => {
      setPlayerState(prev => ({ ...prev, isPreviewVisible: false }));
    }, 300);
  }, [handleSeek]);

  // Sheet handlers - memoized
  const handleOpenSheet = useCallback(async () => {

    await TrackPlayer.pause();
    shareSheetRef.current?.present();
    setUiState(prev => ({ ...prev, isOpenShare: true }));
  }, []);

  const handleOpenTaggedSheet = useCallback(() => {

    taggedSheetRef.current?.present();
  }, []);

  const handleOpenSheetComments = useCallback(async (initialReply?: { id: number; name: string }) => {

    if (activeItem && activeItem.allow_comments === false) {
      showError('Comments are disabled for this reel');
      return;
    }

    await TrackPlayer.pause();
    setAutoplay(false);

    // Pause the active reel video when comment sheet opens
    if (activeItem?.id != null) {
      pauseStateRef.current[activeItem.id] = true;
      setPauseUpdateTrigger(prev => prev + 1);
    }

    if (initialReply) {
      setPendingReplyUser(initialReply);
    }

    setUiState(prev => ({ ...prev, isOpenComments: true }));

    // Use requestAnimationFrame for better timing
    requestAnimationFrame(() => {
      commentsSheetRef.current?.present();
    });
  }, [activeItem]);

  const handleOpenSheetReport = useCallback(async () => {

    await TrackPlayer.pause();
    reportSheetRef.current?.present();
  }, []);

  const handleCloseReportSheet = useCallback(() => {
    reportSheetRef.current?.dismiss();
  }, []);

  const handleSendReportWrapper = useCallback(
    async (reason: string) => {

      const success = await handleSendReport(reason);
      if (success) {
        handleCloseReportSheet();
      }
    },
    [handleSendReport, handleCloseReportSheet]
  );

  // Navigate to add reel (match working implementation from MyReels / backup)
  const handleNavigateToAddReel = useCallback(async () => {
    console.log('[Reels] handleNavigateToAddReel pressed');
    try {
      const cameraPermission = await Camera.requestCameraPermission();
      const microphonePermission = await Camera.requestMicrophonePermission();

      if (cameraPermission === 'denied' || microphonePermission === 'denied') {
        showError('Camera or Microphone permission not granted.');
        return;
      }

      // Defer navigation slightly to avoid conflicts with current animations
      requestAnimationFrame(() => {
        try {
          navigation.navigate('AddReel' as never);
        } catch (e) {
          showError('Failed to open Add Reel screen.');
        }
      });
    } catch (error) {
      showError('Failed to request permissions.');
    }
  }, [navigation]);

  // Redirect handlers
  const handleRedirectToProfileUser = useCallback(
    (user_id: string) => {
      if (user?.user_id === user_id) {
        navigation.navigate('MyProfile', {
          screen: 'Profile',
          params: { sentContactEmail: false }
        });
      } else {
        navigation.navigate('PublicProfile', {
          screen: 'Profile',
          params: { id: user_id }
        });
      }
    },
    [user, navigation]
  );

  const handleRedirectToLocation = useCallback(() => {

    if (activeItem?.location) {
      navigation.navigate('LocationReels', { location: activeItem.location });
    }
  }, [activeItem, navigation]);

  // Poll handlers
  const handlePollUpdate = useCallback(
    (updatedPoll: any) => {

      setActiveItem(prev => {
        if (!prev) return prev;
        if (prev.poll?.id !== updatedPoll.id) return prev;

        const newPoll = {
          ...prev.poll,
          ...updatedPoll,
          user_answers: updatedPoll.user_answers || [],
          is_answered: true,
          total_answers: updatedPoll.total_answers ?? (prev.poll?.total_answers || 0) + 1,
          answers_percents: updatedPoll.answers_percents ?? prev.poll?.answers_percents
        } as any;

        setStoredReels(prevReels => {
          const updatedReels = prevReels.map(reel => {
            if (reel.poll?.id === updatedPoll.id) {
              return { ...reel, poll: newPoll };
            }
            return reel;
          });
          return updatedReels;
        });

        return { ...prev, poll: newPoll };
      });
    },
    [setStoredReels]
  );

  const handlePollToggle = useCallback(
    async (item: ReelsData) => {
      console.log('[Reels] handlePollToggle clicked for reel:', item.reel_id, 'hasPoll:', !!item.poll);

      await TrackPlayer.pause();

      if (pollSheetRef.current && item.poll) {
        const shouldOpen = !uiState.isOpenPoll;
        console.log('[Reels] handlePollToggle: shouldOpen:', shouldOpen, 'current uiState.isOpenPoll:', uiState.isOpenPoll);

        setUiState(prev => ({ ...prev, isOpenPoll: shouldOpen }));

        if (shouldOpen) {
          console.log('[Reels] handlePollToggle: Presenting sheet...');
          setActiveItem(item);
          // Use a small timeout to ensure activeItem state propagates before presenting
          setTimeout(() => {
            console.log('[Reels] handlePollToggle: Calling pollSheetRef.current.present()');
            pollSheetRef.current?.present();
          }, 100);
        } else {
          console.log('[Reels] handlePollToggle: Dismissing sheet...');
          pollSheetRef.current?.dismiss();
        }
      } else {
        console.log('[Reels] handlePollToggle: CANNOT PROCEED.', {
          hasRef: !!pollSheetRef.current,
          hasPoll: !!item.poll
        });
      }
    },
    [uiState.isOpenPoll, setActiveItem]
  );

  // Sort types - using custom hook for better memoization
  const sortTypes = useSortTypes({
    setFeedType,
    setStoredReels,
    handlePressOutside,
    setActiveSort,
    setIsVisibleSort: (value: boolean) =>
      setUiState(prev => ({ ...prev, isVisibleSort: value }))
  });

  // Download handler for reels
  const handleDownloadReel = useCallback(async (url: string) => {
    // Prevent double downloads
    if (isDownloadingRef.current || isDownloading) {
      console.log('Download already in progress, skipping...');
      return;
    }

    try {
      if (!url) {
        showError('Invalid reel URL');
        return;
      }

      // Set download flag
      isDownloadingRef.current = true;

      // Determine file type and extension
      const urlParts = url.split('/');
      const rawFileName = urlParts[urlParts.length - 1] || 'reel';
      const fileName = rawFileName.split('?')[0];
      const extension = fileName.split('.').pop()?.toLowerCase() || '';

      const videoExtensions = ['mov', 'mp4', 'avi', 'mkv', 'flv', 'm4v', 'webm'];
      const photoExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'heif'];

      const isVideo = videoExtensions.includes(extension);
      const finalExtension = isVideo ? 'mp4' : (photoExtensions.includes(extension) ? extension : 'mp4');
      const reelId = activeItem?.reel_id || Date.now();
      const finalFileName = `reel_${reelId}.${finalExtension}`;

      // Download using common functionality with progress
      await download({
        url: url,
        fileName: finalFileName,
        showToast: false,
        onSuccess: async (downloadedPath) => {
          try {
            const mediaType: 'photo' | 'video' = isVideo ? 'video' : 'photo';
            await CameraRoll.save(downloadedPath, {
              type: mediaType,
              album: 'Reels'
            });
          } catch (galleryError) {
            console.error('Error saving to gallery:', galleryError);
            showError('Downloaded but failed to save to gallery');
          } finally {
            // Reset download flag
            isDownloadingRef.current = false;
          }
        },
        onError: (error) => {
          console.error('Error downloading reel:', error);
          showError('Failed to download reel');
          // Reset download flag on error
          isDownloadingRef.current = false;
        },
      });
    } catch (error) {
      console.error('Error in handleDownloadReel:', error);
      showError('Failed to save reel');
      // Reset download flag on error
      isDownloadingRef.current = false;
    }
  }, [activeItem, download, isDownloading]);

  // Menu types - using custom hook for better memoization
  const menuTypes = useMenuTypes({
    activeItem,
    storedReels,
    handlePressOutside,
    handleFetchShareLinkToStory,
    handleAddToBookmarksReel,
    handleNotInterestedReel,
    handleOpenSheetReport,
    handleDownloadReel
  });

  // Helper function for notice text
  const getActiveItemIsSaved = useCallback(() => {
    if (!activeItem) return false;
    const found = storedReels.find(r => r.reel_id === activeItem.reel_id);
    if (typeof found?.is_saved === 'boolean') return found.is_saved;
    return !!activeItem.is_saved;
  }, [activeItem, storedReels]);

  // Stable keyExtractor to prevent unnecessary re-renders
  const keyExtractor = useCallback((item: ReelsData) => `${item.reel_id}`, []);

  // Memoized callbacks for ReelsItem to prevent re-renders on every progress update
  const handleOnLoad = useCallback((duration: number) => {
    setPlayerState(prev => ({ ...prev, duration }));
  }, []);

  const handleOnProgress = useCallback((currentTime: number) => {
    // Store latest raw time in ref and update state directly for slider
    currentTimeRef.current = currentTime;
    setPlayerState(prev => ({ ...prev, currentTime }));
  }, [setPlayerState]);

  // Optimized renderItem with minimal dependencies
  const renderItem = useCallback(({ item }: { item: ReelsData }) => {
    // Determine isVideo for THIS item specifically (vital for performance and correctness)
    const url = item?.reel_images?.[0]?.images?.image_url || '';
    const videoExtensions = ['.mp4', '.mov', '.avi', '.MP4', '.mkv', '.webm', '.m4v'];
    const cleanUrl = url.split('?')[0].toLowerCase();
    const itemIsVideo = videoExtensions.some(ext => cleanUrl.endsWith(ext));

    const isActive = activeItem?.id === item.id;
    const shouldAutoplay = isActive && autoplay;
    // Read pause state from ref (pauseUpdateTrigger ensures re-render when changed)
    const isPaused = pauseStateRef.current[item.id] === true;

    return (
      <ReelsItem
        item={item}
        isActive={isActive}
        isVideo={itemIsVideo}
        autoplay={shouldAutoplay}
        isPaused={isPaused}
        height={height || 800}
        isPreviewVisible={playerState.isPreviewVisible}
        isVisibleMenu={uiState.isVisibleMenu}
        currentUserId={user?.user_id}
        isManuallySeeking={playerState.isManuallySeeking}
        currentTime={playerState.isManuallySeeking ? playerState.currentTime : 0}
        videoRefs={videoRefs}
        onPauseToggle={handleClickPause}
        onPressOutside={handlePressOutside}
        onFollow={() => {
          setActiveItem(item);
          handleFollow();
        }}
        onLike={() => handleLikeReelToggle(item.reel_id)}
        onComment={handleOpenSheetComments}
        onShare={handleOpenSheet}
        onMenuToggle={() => {
          setUiState(prev => ({
            ...prev,
            isVisibleMenu: !prev.isVisibleMenu,
            isVisibleSort: false
          }));
        }}
        onRedirectToProfile={handleRedirectToProfileUser}
        onRedirectToLocation={handleRedirectToLocation}
        onOpenTaggedSheet={handleOpenTaggedSheet}
        onPollToggle={handlePollToggle}
        onLoad={handleOnLoad}
        onProgress={handleOnProgress}
        handleOpenSafetyTip={handleOpenSafetyTip}  
        
      />
    );
  }, [
    activeItem?.id, 
    reelsData,
    currentIndex,
    autoplay,
    height,
    pauseUpdateTrigger,
    playerState.isPreviewVisible,
    playerState.isManuallySeeking,
    uiState.isVisibleMenu,
    user?.user_id,
    handleClickPause,
    handlePressOutside,
    handleFollow,
    handleLikeReelToggle,
    handleOpenSheetComments,
    handleOpenSheet,
    handleRedirectToProfileUser,
    handleRedirectToLocation,
    handleOpenTaggedSheet,
    handlePollToggle,
    handleAutoAdvance,
    handleOnLoad,
    handleOnProgress,
    setActiveItem,
    playerState.isManuallySeeking ? playerState.currentTime : null
  ]);

  // Scroll handler with debouncing
  const handleScrollBeginDrag = useCallback(() => {
    setUiState(prev => ({ ...prev, isSliderVisible: false }));

    // Pause current active video when user starts scrolling
    if (activeItem?.id && videoRefs.current.has(activeItem.id)) {
      const ref = videoRefs.current.get(activeItem.id);
      try {
        ref?.pause?.();
      } catch {
        // ignore pause errors
      }
    }
  }, [activeItem?.id]);

  const handleMomentumScrollEnd = useCallback((event: any) => {
    setUiState(prev => ({ ...prev, isSliderVisible: true }));

    // Ensure index is synced after snapping
    const offsetY = event.nativeEvent.contentOffset.y;
    const layoutHeight = event.nativeEvent.layoutMeasurement.height || height || 800;
    const index = Math.round(offsetY / layoutHeight);
    if (index !== currentIndex) {
      setCurrentVisibleIndex(index);
    }
  }, [currentIndex, height, setCurrentVisibleIndex]);

  // Layout handler
  const handleLayout = useCallback((event: any) => {

    const { height: layoutHeight } = event.nativeEvent.layout;
    if (!IS_IOS && isKeyboardVisible) {
      return;
    }
    setHeight(layoutHeight);
  }, [isKeyboardVisible, setHeight]);

  // Check if we have data
  const hasDataInResponse = data?.pages?.some(page => page.data?.length > 0);
  const showLoading = isLoading || (hasDataInResponse && storedReels.length === 0);

  return (
    <SafeAreaView className="flex-1" edges={[]}>
      {storedReels.length === 0 ? (
        <View className="flex-1 items-center justify-center bg-black">
          {showLoading ? (
            <ActivityIndicator size="large" color="#ffffff" />
          ) : (
            <Text className="text-white text-base">No reels available right now.</Text>
          )}
        </View>
      ) : (
        <FlashList
          ref={flashListRef}
          data={storedReels}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          {...({ estimatedItemSize: height || 800 } as any)}
          pagingEnabled
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll as any}
          onScrollBeginDrag={handleScrollBeginDrag}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          scrollEventThrottle={SCROLL_EVENT_THROTTLE}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          onEndReached={loadMoreReels}
          onEndReachedThreshold={END_REACHED_THRESHOLD}
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          // Optimization props for heavy video lists
          initialNumToRender={1}
          maxToRenderPerBatch={1} // Only 1 per batch to keep JS thread quiet
          windowSize={3} // KEEP SMALL: Active + 1 above + 1 below. Critical for heat/memory.
          decelerationRate="fast"
          snapToInterval={height || 800}
          snapToAlignment="start"
          disableIntervalMomentum={true}
          // Help memory reclaim but might cause small flicker on slow devices
          removeClippedSubviews={IS_IOS ? false : true} 
          drawDistance={1} // Minimal draw distance for videos
          ListFooterComponent={
            isFetchingNextPage ? (
              <View className="py-4 items-center justify-center">
                <ActivityIndicator size="small" color="white" />
              </View>
            ) : null
          }
        />
      )}

      <ReelsVideoSlider
        isVisible={uiState.isSliderVisible}
        isVideo={isActiveVideo}
        isPreviewVisible={playerState.isPreviewVisible}
        duration={playerState.duration}
        currentTime={playerState.currentTime}
        previewPosition={playerState.previewPosition}
        previewRef={previewRef}
        currentReel={activeItem}
        onValueChange={handleSliderValueChange}
        onSlidingComplete={handleSliderComplete}
        onPressOutside={handlePressOutside}
      />

      <ReelsTopBar
        activeSort={activeSort}
        isVisibleSort={uiState.isVisibleSort}
        isPreviewVisible={playerState.isPreviewVisible}
        sortTypes={sortTypes}
        onSortToggle={handleSortToggle}
        onMenuClose={handlePressOutside}
        onAddReel={handleNavigateToAddReel}
      />

      {uiState.isVisibleMenu && (
        <View className="absolute w-[264px] right-[69px] bottom-[24px]">
          <SafeAreaView edges={['left', 'right', 'top']} className="flex-1 z-50">
            <MemoizedReelsDropDown data={menuTypes} />
          </SafeAreaView>
        </View>
      )}

      <View
        className="absolute top-0 left-0 w-full h-full justify-end -z-50"
        onLayout={handleLayout}
      />

      <ShareReels
        sheetRef={shareSheetRef}
        isOpen={uiState.isOpenShare}
        photoLink={activeItem?.reel_images[0]?.images.image_url || ''}
        reelId={activeItem?.reel_id as string}
        toggleShareReel={handleShareReelToggle}
        reel={activeItem}
        handleFetchShareLinkToStory={handleFetchShareLinkToStory}
      />

      <TaggedPeople
        sheetRef={taggedSheetRef}
        data={(activeItem && activeItem.people) || {}}
      />

      {uiState.isOpenComments && activeItem && (
        <CustomComments
          sheetRef={commentsSheetRef}
          contentType="reel"
          contentId={activeItem.reel_id}
          isSheetOpen={uiState.isOpenComments}
          allowComments
          photoReel={activeItem.reel_images[0]?.images.image_url || ''}
          toggleShareReel={handleShareReelToggle}
          toggleCommentsReel={handleCommentsReelToggle}
          onSheetClose={() => {
            setUiState(prev => ({ ...prev, isOpenComments: false }));
            setPendingReplyUser(null);
            setAutoplay(true);
            // Resume active reel video when comment sheet closes
            if (activeItem?.id != null) {
              pauseStateRef.current[activeItem.id] = false;
              setPauseUpdateTrigger(prev => prev + 1);
            }
            TrackPlayer.play().catch(() => { });
          }}
          onOpenComments={handleOpenSheetComments}
          initialReplyUser={pendingReplyUser}
        />
      )}

      <ReportActionSheet
        sheetRef={reportSheetRef}
        handleSendReport={handleSendReportWrapper}
      />

      <PollReels
        sheetRef={pollSheetRef}
        activeItem={activeItem || undefined}
        dataPoll={null}
        onPollUpdate={handlePollUpdate}
        onDismiss={() => setUiState(prev => ({ ...prev, isOpenPoll: false }))}
      />

      {hasDonateModalBeenOpened && (
        <DonateModal
          ref={donateRef}
          recipientName={activeItem?.profile?.nickname || 'Unknown'}
          recipientUserId={activeItem?.profile?.user_id?.toString?.() || ''}
          recipientImage={activeItem?.profile?.profile_photo}
        />
      )}

      {uiState.isVisibleNotice && (
        <MemoizedNoticeTimeHide
          isOpen={uiState.isVisibleNotice}
          setIsOpen={() => setUiState(prev => ({ ...prev, isVisibleNotice: false }))}
          text={
            getActiveItemIsSaved()
              ? 'Added to bookmarks'
              : 'Removed from bookmarks'
          }
        />
      )}

      {hasDonateModalBeenOpened && (
        <DownloadProgressModal
          visible={isDownloading}
          progress={progress}
          fileName={currentFileName}
          thumbnailUrl={activeItem?.reel_images?.[0]?.images?.image_url}
          onCancel={cancelDownload}
        />
      )}
    </SafeAreaView>
  );
}


export default memo(ReelsScreen);