import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
  useEffect
} from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Text,
  View,
  ActivityIndicator,
  Permission,
  AppState,
  Keyboard,
  TouchableOpacity,
  Pressable
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import PlusIcon from 'assets/svgs/addToStoryIcon.svg';
import EditIcon from 'assets/svgs/edit.svg';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { Camera } from 'react-native-vision-camera';
import TrackPlayer, { State } from 'react-native-track-player';
import { FlashList } from '@shopify/flash-list';
import { PermissionsAndroid, Platform } from 'react-native';
import useUser from 'store/user';
import { IS_ANDROID, IS_IOS } from 'lib/constants/platform';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { useDownloadToDeviceWithProgress } from 'hooks/useDownloadToDeviceWithProgress';
import ReelsDropDown from 'components/reels-dropdown';
import ShareReels from 'components/share-reels';
import DownloadProgressModal from 'components/modals/download-progress';
import CustomComments from 'components/custom-comments';
import ReportActionSheet from 'components/report-action-sheet';
import TaggedPeople from 'components/tagged-people';
import NoticeTimeHide from 'components/notice-time-hide';
import CancelPollReel from 'components/cancel-poll-reel';
import ChangeWhoCanSeeReel from 'components/change-who-can-see';
import { ReelsData } from 'types/services/reels';
import useRefetchMyReels from 'services/reels/get-my-reels';
import { MY_REELS_LIMIT } from 'lib/constants/pagination';
import type { DropDownReelsType } from '../reels/config/sortTypes';
import FriendsReelsIcon from 'assets/svgs/friends-reels.svg';
import LikeReelsIcon from 'assets/svgs/like-reels.svg';
import MyReelsIcon from 'assets/svgs/my-reels.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import SaveReelsIcon from 'assets/svgs/save-reels.svg';
import DownloadReelsIcon from 'assets/svgs/download-reels.svg';
import SettingsReelsIcon from 'assets/svgs/settings-reel.svg';
import ArchiveReelsIcon from 'assets/svgs/archive-reels.svg';
import ReelsIcon from 'assets/svgs/reels.svg';
import type { RootStackScreenProps, RootStackParamList } from 'types/navigation';
import PollReels from 'components/poll-reels';
import { MyReelsItem } from './components/MyReelsItem';
import { MyReelsTopBar } from './components/MyReelsTopBar';
import { MyReelsBottomBar } from './components/MyReelsBottomBar';
import { useMyReelsHandlers } from './hooks/useMyReelsHandlers';
import { useReelsLikeToggle } from './hooks/useReelsLikeToggle';
import NearMeReelIcon from 'assets/svgs/nearMeReelIcon.svg';

const viewabilityConfig = {
  itemVisiblePercentThreshold: 50
};

function MyReelsScreen({ route }: RootStackScreenProps<'MyReels'>) {
  const { showSuccess, showError } = useAppToast();
  const isRefetch = route.params?.isRefetch;
  const targetReelId = route.params?.reelId;

  // Track which reel's comments have been opened (to avoid unnecessary rendering)
  const openedCommentsReelsRef = useRef<Set<string>>(new Set());

  // Single state object for UI visibility - reduces re-renders
  const [uiState, setUIState] = useState({
    isVisibleSort: false,
    isVisibleMenu: false,
    isPreviewVisible: false,
    isOpenShare: false,
    isOpenComments: false,
    isVisibleDelete: false,
    isVisibleTimeHide: false,
    isOpenPoll: false,
    isKeyboardVisible: false,
    showInitialLoader: true
  });

  // Track an initial reply target if returning from CommentActions
  const [pendingReplyUser, setPendingReplyUser] = useState<{ id: number; name: string } | null>(null);

  // Single state object for app lifecycle - reduces re-renders
  const [appLifecycle, setAppLifecycle] = useState({
    isScreenFocused: true,
    isAppActive: true,
    isRefreshing: false
  });

  // Single state object for data/reels - reduces re-renders
  const [dataState, setDataState] = useState({
    currentIndex: 0,
    storedReels: [] as ReelsData[],
    activeItem: null as ReelsData | null,
    height: 0,
    dataPoll: null as any
  });

  // Active sort - separate as it's used in multiple places
  const [activeSort, _setActiveSort] = useState({
    title: 'MY_REELS',
    svg: <MyReelsIcon />
  });

  // Refs
  const flashListRef = useRef<any>(null);
  const shareSheetRef = useRef<BottomSheetModal>(null);
  const taggedSheetRef = useRef<BottomSheetModal>(null);
  const commentsSheetRef = useRef<BottomSheetModal>(null);
  const reportSheetRef = useRef<BottomSheetModal>(null);
  const whoCanSeeRef = useRef<BottomSheetModal>(null);
  const pollSheetRef = useRef<BottomSheetModal>(null);
  const lastActiveItemRef = useRef<ReelsData | null>(null);
  const reelToDeleteRef = useRef<string | null>(null);
  const appStateRef = useRef(AppState.currentState);
  const musicPositionRef = useRef(0);
  const shouldResumeMusicRef = useRef(false);
  const trackPlayerReadyRef = useRef(false);
  const hasTriedInitialRefetch = useRef(false);
  const [_musicPosition, setMusicPosition] = useState(0);
  const [_wasPlaying, setWasPlaying] = useState(false);

  const user = useUser(state => state.user);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Use common download functionality (same as Reels screen)
  const { 
    download, 
    progress, 
    currentFileName, 
    isDownloading, 
    thumbnailUrl: hookThumbnailUrl,
    cancelDownload 
  } = useDownloadToDeviceWithProgress();

  // Guard to prevent double downloads
  const isDownloadingRef = useRef(false);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isLoading
  } = useRefetchMyReels();

  const insets = useSafeAreaInsets();

  // Helper function to update UI state
  const updateUIState = useCallback((updates: Partial<typeof uiState>) => {
    setUIState(prev => ({ ...prev, ...updates }));
  }, []);

  // Helper function to update app lifecycle state
  const updateAppLifecycle = useCallback((updates: Partial<typeof appLifecycle>) => {
    setAppLifecycle(prev => ({ ...prev, ...updates }));
  }, []);

  // Helper function to update data state - supports both object and function updates
  const updateDataState = useCallback((
    updates: Partial<typeof dataState> | ((prev: typeof dataState) => Partial<typeof dataState>)
  ) => {
    if (typeof updates === 'function') {
      setDataState(prev => ({ ...prev, ...updates(prev) }));
    } else {
      setDataState(prev => ({ ...prev, ...updates }));
    }
  }, []);

  // Destructure for easier access (with refs for stable access)
  const {
    currentIndex,
    storedReels,
    activeItem,
    height
  } = dataState;

  const {
    isPreviewVisible,
  } = uiState;

  const {
    isRefreshing
  } = appLifecycle;

  const reelsData = useMemo(() => {
    // Return a new array reference to ensure re-renders
    return [...storedReels];
  }, [storedReels]);

  // Store reelsData in ref to avoid renderItem dependencies
  const reelsDataRef = useRef<ReelsData[]>(storedReels);
  const currentIndexRef = useRef<number>(0);
  const heightRef = useRef<number>(0);
  const isPreviewVisibleRef = useRef<boolean>(false);

  // Update reelsDataRef when storedReels changes
  useEffect(() => {
    reelsDataRef.current = dataState.storedReels;
  }, [dataState.storedReels]);

  // Update refs when values change
  useEffect(() => {
    reelsDataRef.current = storedReels;
  }, [storedReels]);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    heightRef.current = height;
  }, [height]);
  useEffect(() => {
    isPreviewVisibleRef.current = isPreviewVisible;
  }, [isPreviewVisible]);

  // Stable callbacks map for each reel to prevent unnecessary re-renders
  // Only social interactions - video controls are in MyReelsVideoOverlay
  const reelCallbacksRef = useRef<Map<number, {
    onPressProfile: () => void;
    onPollToggle: () => void;
    onPressLike: () => void;
  }>>(new Map());

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0 && viewableItems[0].item) {
      const viewableItem = viewableItems[0].item;

      // ✅ Find the complete item from storedReels to ensure it has all transformed data including reel_music
      const storedReelsRef = reelsDataRef.current;
      const completeItem = storedReelsRef.find(
        (reel) => reel.id === viewableItem.id || reel.reel_id === viewableItem.reel_id
      ) || viewableItem;

      console.log('🎬 Viewable item changed:', {
        viewableItemId: viewableItem.id,
        viewableItemReelId: viewableItem.reel_id,
        foundInStoredReels: !!storedReelsRef.find(r => r.id === viewableItem.id),
        hasReelMusic: !!completeItem.reel_music,
        reelMusicLength: completeItem.reel_music?.length || 0,
        musicUrl: completeItem.reel_music?.[0]?.music?.music_url
      });

      updateDataState({ activeItem: completeItem });
    } else {
      console.warn('No viewable items or item is null');
      updateDataState({ activeItem: null });
    }
  }).current;

  const loadMoreReels = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Define handlePressOutside early so it can be used in useMemo
  const handlePressOutside = useCallback(() => {
    const updates: Partial<typeof uiState> = {};
    if (uiState.isVisibleSort) updates.isVisibleSort = false;
    if (uiState.isVisibleMenu) updates.isVisibleMenu = false;
    if (uiState.isOpenPoll) {
      updates.isOpenPoll = false;
      pollSheetRef.current?.dismiss();
    }
    if (Object.keys(updates).length > 0) {
      updateUIState(updates);
    }
  }, [uiState.isVisibleSort, uiState.isVisibleMenu, uiState.isOpenPoll, updateUIState]);

  // Handlers extracted to custom hook - declare early
  const handlers = useMyReelsHandlers(
    dataState.storedReels,
    (updates: ReelsData[] | ((prev: ReelsData[]) => ReelsData[])) => {
      if (typeof updates === 'function') {
        setDataState(prev => ({ ...prev, storedReels: updates(prev.storedReels) }));
      } else {
        setDataState(prev => ({ ...prev, storedReels: updates }));
      }
    },
    dataState.activeItem,
    (updates: ReelsData | null | ((prev: ReelsData | null) => ReelsData | null)) => {
      if (typeof updates === 'function') {
        setDataState(prev => ({ ...prev, activeItem: updates(prev.activeItem) }));
      } else {
        setDataState(prev => ({ ...prev, activeItem: updates }));
      }
    },
    handlePressOutside,
    refetch,
    flashListRef,
    dataState.height
  );

  // Prefetch next page when user reaches the 3rd item of any page (index 2, 7, 12, ...)
  const fetchNextPageRef = useRef(fetchNextPage);
  useEffect(() => {

    fetchNextPageRef.current = fetchNextPage;
  }, [fetchNextPage]);

  // Track if we've already attempted to fetch next page for current position
  const lastPrefetchIndexRef = useRef<number>(-1);

  useEffect(() => {
    const isThirdOfPage =
      MY_REELS_LIMIT > 0 &&
      currentIndex >= 0 &&
      currentIndex % MY_REELS_LIMIT === 2;

    if (
      isThirdOfPage &&
      hasNextPage &&
      !isFetchingNextPage &&
      reelsData.length > 0 &&
      lastPrefetchIndexRef.current !== dataState.currentIndex
    ) {
      lastPrefetchIndexRef.current = dataState.currentIndex;
      fetchNextPageRef.current();
    }
  }, [dataState.currentIndex, hasNextPage, isFetchingNextPage, reelsData.length]);

  // Memoize navigation params for performance
  const recommendedParams = useMemo(() => ({
    screen: 'ReelsStack' as const,
    params: {
      screen: 'Reels' as const,
      params: {
        type: 'recommendation' as const,
        initial: {
          title: 'RECOMMENDED',
          svg: <LikeReelsIcon />
        }
      }
    }
  }), []);

  const friendsParams = useMemo(() => ({
    screen: 'ReelsStack' as const,
    params: {
      screen: 'Reels' as const,
      params: {
        type: 'friends' as const,
        initial: {
          title: 'FRIENDS',
          svg: <FriendsReelsIcon />
        }
      }
    }
  }), []);

  const nearMeParams = useMemo(() => ({
    screen: 'ReelsStack' as const,
    params: {
      screen: 'Reels' as const,
      params: {
        type: 'near_me' as const,
        initial: {
          title: 'Near Me',
          svg: <NearMeReelIcon />
        }
      }
    }
  }), []);

  const sortTypes = useMemo<DropDownReelsType[]>(() => [
    {
      title: 'MY_REELS',
      svg: <MyReelsIcon />,
      onPress: () => {
        handlePressOutside();
        // Already on MY_REELS, just close the dropdown
      }
    },
    {
      title: 'RECOMMENDED',
      svg: <LikeReelsIcon />,
      onPress: () => {
        handlePressOutside();
        navigation.navigate('BottomTabs', recommendedParams);
      }
    },
    {
      title: 'Near Me',
      svg: <NearMeReelIcon />,
      onPress: () => {
        handlePressOutside();
        navigation.navigate('BottomTabs', nearMeParams);
      }
    },
    {
      title: 'People I Follow',
      svg: <FriendsReelsIcon />,
      onPress: () => {
        handlePressOutside();
        navigation.navigate('BottomTabs', friendsParams);
      }
    }
  ], [navigation, handlePressOutside, recommendedParams, friendsParams]);

  async function hasAndroidPermission() {
    const checkPermissions = async () => {
      if ((Platform.Version as number) >= 33) {
        const [hasImages, hasVideo] = await Promise.all([
          PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES as Permission
          ),
          PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO as Permission
          )
        ]);
        return hasImages && hasVideo;
      } else {
        return await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE as Permission
        );
      }
    };

    const hasPermission = await checkPermissions();
    if (hasPermission) return true;

    if ((Platform.Version as number) >= 33) {
      const statuses = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES as Permission,
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO as Permission
      ]);
      return (
        statuses[
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES as Permission
        ] === PermissionsAndroid.RESULTS.GRANTED &&
        statuses[
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO as Permission
        ] === PermissionsAndroid.RESULTS.GRANTED
      );
    } else {
      const status = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE as Permission
      );
      return status === PermissionsAndroid.RESULTS.GRANTED;
    }
  }

  async function saveMediaToGallery(url: string) {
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
      const reelId = dataState.activeItem?.reel_id || Date.now();
      const finalFileName = `reel_${reelId}.${finalExtension}`;

      // Download using common functionality with progress
      await download({
        url: url,
        fileName: finalFileName,
        showToast: false, // We'll show custom toast after saving to gallery
        onSuccess: async (downloadedPath) => {
          try {
            // Determine media type for CameraRoll
            const mediaType: 'photo' | 'video' = isVideo ? 'video' : 'photo';

            // Save to device gallery using CameraRoll
            await CameraRoll.save(downloadedPath, {
              type: mediaType,
              album: 'Reels'
            });

            // Success toast removed as per request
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
      console.error('Error in saveMediaToGallery:', error);
      showError('Failed to save reel');
      // Reset download flag on error
      isDownloadingRef.current = false;
    }
  }

  const handleOpenWhoCanSeeSheet = useCallback(() => {
    whoCanSeeRef.current?.present();
  }, []);

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const index = Math.round(event.nativeEvent.contentOffset.y / dataState.height);
    updateDataState({ currentIndex: index });
    handlePressOutside();
    // Video pause/play is now handled by MyReelsVideoOverlay component
  }

  // Use handlers from custom hook
  const handleRedirectToProfileUser = handlers.handleRedirectToProfileUser;
  const handleRedirectToLocation = handlers.handleRedirectToLocation;

  const handleOpenSheet = useCallback(() => {
    shareSheetRef.current?.present();
    updateUIState({ isOpenShare: true });
  }, [updateUIState]);

  const handleOpenTaggedSheet = useCallback(() => {
    taggedSheetRef.current?.present();
  }, []);

  const handleOpenSheetComments = useCallback(async (initialReply?: { id: number; name: string }) => {
    if (activeItem && activeItem.allow_comments === false) {
      showError('Comments are disabled for this reel');
      return;
    }

    try {
      await TrackPlayer.pause();
    } catch (e) {
      // Ignore TrackPlayer errors
    }

    if (initialReply) {
      setPendingReplyUser(initialReply);
    }

    // Track which reel's comments have been opened
    if (activeItem?.reel_id) {
      openedCommentsReelsRef.current.add(activeItem.reel_id);
    }
    updateUIState({ isOpenComments: true });
    // Use requestAnimationFrame to ensure component is rendered before presenting sheet
    requestAnimationFrame(() => {
      setTimeout(() => {
        commentsSheetRef.current?.present();
      }, 0);
    });
  }, [updateUIState, activeItem]);

  const handleCloseCommentsSheet = useCallback(() => {
    updateUIState({ isOpenComments: false });
    commentsSheetRef.current?.dismiss();

    // Resume audio
    try {
      TrackPlayer.play().catch(() => { });
    } catch (e) {
      // ignore
    }
  }, [updateUIState]);

  const handleCloseReportSheet = useCallback(() => {
    if (reportSheetRef?.current) {
      reportSheetRef.current.dismiss();
    }
  }, []);
  
  const handlePollUpdate = useCallback(
    (updatedPoll: any) => {
      updateDataState({
        storedReels: dataState.storedReels.map(reel => {
          if (reel.poll?.id === updatedPoll.id) {
            return {
              ...reel,
              poll: {
                ...reel.poll,
                ...updatedPoll,
                is_answered: true
              }
            };
          }
          return reel;
        }),
        activeItem: dataState.activeItem?.poll?.id === updatedPoll.id
          ? {
              ...dataState.activeItem,
              poll: {
                ...dataState?.activeItem?.poll,
                ...updatedPoll,
                is_answered: true
              }
            }
          : dataState.activeItem
      });
    },
    [dataState.storedReels, dataState.activeItem, updateDataState]
  );

  // Navigate to add reel - directly in component like working Reels screen
  const handleNavigateToAddReel = useCallback(async () => {
    console.log('[MyReels] handleNavigateToAddReel pressed');
    try {
      const cameraPermission = await Camera.requestCameraPermission();
      const microphonePermission = await Camera.requestMicrophonePermission();

      if (cameraPermission === 'denied' || microphonePermission === 'denied') {
        showError('Camera or Microphone permission not granted.');
        return;
      }

      // Navigate immediately without animation frame to prevent splash
      navigation.navigate('AddReel');
    } catch (error) {
      console.error('[MyReels] Permission error:', error);
      showError('Failed to request permissions.');
    }
  }, [navigation]);

  // Memoized callback for add reel button
  const handleAddReelPress = useCallback(() => {
    console.log('[MyReels] Add Reel button pressed');
    handlePressOutside();
    handleNavigateToAddReel();
  }, [handlePressOutside, handleNavigateToAddReel]);

  const handleSendReport = useCallback(async (reason: string) => {
    const result = await handlers.handleSendReport(reason);
    if (result) {
      handleCloseReportSheet();
    }
  }, [handlers.handleSendReport]);

  const handleRefresh = useCallback(async () => {
    try {
      updateAppLifecycle({ isRefreshing: true });
      updateDataState({ storedReels: [] });
      const result = await refetch();

      if (result.data?.pages?.[0]?.data) {
        updateDataState({ storedReels: result.data.pages[0].data });
      }
    } catch (error) {
      console.error('[ReelsScreen] Error refreshing:', error);
    } finally {
      updateAppLifecycle({ isRefreshing: false });
    }
  }, [refetch, updateAppLifecycle, updateDataState]);

  // Use advanced like toggle hook with debouncing and rapid tap protection
  const { toggleLike: toggleLikeAdvanced } = useReelsLikeToggle(
    dataState.storedReels,
    (updater) => {
      if (typeof updater === 'function') {
        updateDataState((prev) => {
          const updatedReels = updater(prev.storedReels);

          // Also update activeItem if it's the same reel
          const updatedActiveItem = prev.activeItem
            ? updatedReels.find(r => r.reel_id === prev.activeItem?.reel_id) || prev.activeItem
            : null;

          return {
            ...prev,
            storedReels: updatedReels,
            activeItem: updatedActiveItem
          };
        });
      } else {
        updateDataState((prev) => {
          const updatedReels = updater;

          // Also update activeItem if it's the same reel
          const updatedActiveItem = prev.activeItem
            ? updatedReels.find(r => r.reel_id === prev.activeItem?.reel_id) || prev.activeItem
            : null;

          return {
            ...prev,
            storedReels: updatedReels,
            activeItem: updatedActiveItem
          };
        });
      }
    }
  );

  // Create wrapper that matches the old handler signature
  const handleLikeReelToggle = useCallback((reelId: string) => {
    toggleLikeAdvanced(reelId);
  }, [toggleLikeAdvanced]);

  // Update callbacks when handlers change - placed after handlers are defined
  // Use refs for handlers to avoid recreating callbacks unnecessarily
  const handleRedirectToProfileUserRef = useRef(handleRedirectToProfileUser);
  const handleLikeReelToggleRef = useRef(handleLikeReelToggle);
  const handlePressOutsideRef = useRef(handlePressOutside);

  useEffect(() => {
    handleRedirectToProfileUserRef.current = handleRedirectToProfileUser;
    handleLikeReelToggleRef.current = handleLikeReelToggle;
    handlePressOutsideRef.current = handlePressOutside;
  }, [handleRedirectToProfileUser, handleLikeReelToggle, handlePressOutside]);

  useEffect(() => {
    reelsData.forEach(item => {
      if (!reelCallbacksRef.current.has(item.id)) {
        const itemId = item.id;
        const userId = item.profile.user_id;
        const reelId = item.reel_id;
        const poll = item.poll;

        reelCallbacksRef.current.set(itemId, {
          onPressProfile: () => handleRedirectToProfileUserRef.current(userId),
          onPollToggle: () => {
            (TrackPlayer as any).pause();
            if (poll) {
              if (uiState.isOpenPoll) {
                pollSheetRef.current?.dismiss();
                updateUIState({ isOpenPoll: false });
              } else {
                updateDataState((prev) => ({
                  ...prev,
                  activeItem: prev.activeItem ? {
                    ...prev.activeItem,
                    poll: poll
                  } : null,
                  dataPoll: poll
                }));
                setTimeout(() => {
                  pollSheetRef.current?.present();
                  updateUIState({ isOpenPoll: true });
                }, 100);
              }
            }
          },
          onPressLike: () => handleLikeReelToggleRef.current(reelId)
        });
      }
    });
  }, [reelsData, uiState.isOpenPoll, updateUIState, updateDataState]);

  const handleCommentsReelToggle = handlers.handleCommentsReelToggle;
  const handleShareReelToggle = handlers.handleShareReelToggle;
  const handleDeleteReel = handlers.handleDeleteReel;
  const handleAddToArchiveReel = handlers.handleAddToArchiveReel;
  const handleAddToBookmarksReel = handlers.handleAddToBookmarksReel;

  const handleFetchShareLinkToStory = useCallback(
    (reel: ReelsData) => {
      handlePressOutside();
      navigation.navigate('AddStory' as any, {
        reel,
        step: 2
      });
    },
    [handlePressOutside, navigation]
  );

  // Define menuTypes after handlers are declared
  const menuTypes = useMemo<DropDownReelsType[]>(() => {
    if (!dataState.activeItem) return [];

    const activeItem = dataState.activeItem;
    const baseMenu = [
      {
        title: 'Add to story',
        svg: <PlusIcon color='#ff8000' />,
        onPress: () => {
          handlePressOutside();
          if (activeItem) {
            handleFetchShareLinkToStory(activeItem);
          }
        }
      },
      {
        title: activeItem.is_saved
          ? 'Remove from bookmarks'
          : 'Add to bookmarks',
        svg: <SaveReelsIcon />,
        onPress: () => {
          handleAddToBookmarksReel(activeItem.reel_id);
        }
      },
      {
        title: 'Edit',
        svg: <EditIcon color='#ffffff' />,
        onPress: () => {
          handlePressOutside();
          navigation.navigate('EditReel', {
            reelId: activeItem.reel_id,
            refetch: refetch,
            onUpdate: (id, updates) => {
              updateDataState(prev => {
                const updatedReels = prev.storedReels.map(r =>
                  String(r.reel_id) === String(id) ? { ...r, ...updates } : r
                );
                const updatedActive = prev.activeItem && String(prev.activeItem.reel_id) === String(id)
                  ? { ...prev.activeItem, ...updates }
                  : prev.activeItem;

                return {
                  ...prev,
                  storedReels: updatedReels,
                  activeItem: updatedActive
                };
              });
            }
          });
        }
      },
      {
        title: 'Add to archive',
        svg: <ArchiveReelsIcon />,
        onPress: () => handleAddToArchiveReel(activeItem.reel_id)
      },
      {
        title: 'Settings',
        svg: <SettingsReelsIcon />,
        onPress: () => {
          handlePressOutside();
          navigation.navigate('ReelsSettings' as any);
        }
      },
      {
        title: 'Delete reel',
        svg: <TrashIcon color='#ff8000' />,
        color: 'text-[#ff8000]',
        onPress: () => {
          handlePressOutside();
          // Capture the reel_id when opening the delete modal
          reelToDeleteRef.current = activeItem.reel_id;
          updateUIState({ isVisibleDelete: true });
        },
        customColor: 'text-[#ff8000]'
      }
    ];

    if (activeItem.allow_download) {
      return [
        ...baseMenu,
        {
          title: 'Save to device',
          svg: <DownloadReelsIcon />,
          onPress: () => {
            handlePressOutside();
            saveMediaToGallery(
              activeItem.reel_images[0]?.images.image_url as string
            );
          }
        }
      ];
    }

    return baseMenu;
  }, [dataState.activeItem, handlePressOutside, handleFetchShareLinkToStory, handleAddToBookmarksReel, handleAddToArchiveReel, navigation, refetch, saveMediaToGallery, updateUIState]);

  // Create stable renderItem function using refs to avoid re-renders
  const renderItem = useCallback(({ item }: { item: ReelsData }) => {
    // ✅ Check if item is active based on dataState.activeItem AND screen focus
    // This ensures videos pause when navigating away
    const isActive = appLifecycle.isScreenFocused &&
      !uiState.isOpenComments &&
      dataState.activeItem?.id === item.id;

    // Get callbacks for social interactions only
    const callbacks = reelCallbacksRef.current.get(item.id);

    // Fallback if callbacks not created yet - create them on the fly
    if (!callbacks) {
      const itemId = item.id;
      const userId = item.profile.user_id;
      const reelId = item.reel_id;

      reelCallbacksRef.current.set(itemId, {
        onPressProfile: () => handleRedirectToProfileUserRef.current(userId),
        onPollToggle: () => {
          (TrackPlayer as any).pause();
          if (item.poll) {
            // Handle poll toggle - will be handled by parent
          }
        },
        onPressLike: () => handleLikeReelToggleRef.current(reelId)
      });
    }

    const finalCallbacks = reelCallbacksRef.current.get(item.id);

    // Use height from state if ref is 0 (initial render)
    const itemHeight = heightRef.current > 0 ? heightRef.current : dataState.height;

    if (!finalCallbacks) return null;

    return (
      <MyReelsItem
        item={item}
        isActive={isActive}
        height={itemHeight}
        onPressLike={finalCallbacks.onPressLike}
        onPressComments={handleOpenSheetComments}
        onPressShare={handleOpenSheet}
        onPressProfile={finalCallbacks.onPressProfile}
        onPressTaggedPeople={handleOpenTaggedSheet}
        onPressLocation={handleRedirectToLocation}
        onPollToggle={finalCallbacks.onPollToggle}
        onToggleMenu={() => {
          updateUIState({
            isVisibleMenu: !uiState.isVisibleMenu,
            isVisibleSort: uiState.isVisibleSort ? false : uiState.isVisibleSort
          });
        }}
        onPressOutside={handlePressOutsideRef.current}
        flashListRef={flashListRef.current}
        currentIndex={currentIndexRef.current}
        reelsData={reelsDataRef.current}
      />
    );
  }, [
    dataState.height,
    dataState.activeItem,
    appLifecycle.isScreenFocused,
    uiState.isOpenComments,
    handleOpenSheetComments,
    handleOpenSheet,
    handleOpenTaggedSheet,
    handleRedirectToLocation
  ]);

  // Use ref to track previous data to prevent unnecessary updates
  const prevDataPagesRef = useRef<number>(0);
  const prevReelsIdsRef = useRef<string>('');
  const hasProcessedInitialDataRef = useRef(false);

  useEffect(() => {
    // Hide initial loader once we get data response (even if empty)
    if (data?.pages && uiState.showInitialLoader) {
      updateUIState({ showInitialLoader: false });
    }

    // Process data whenever it changes
    if (!data?.pages || data.pages.length === 0) return;

    const currentPagesCount = data.pages.length;
    const newReels = data.pages.flatMap(page => page.data || []).filter(Boolean);

    if (newReels.length === 0) return;

    // Create stable ID string to detect actual data changes
    const currentReelsIds = newReels.map(r => r.id).sort().join(',');
    const isFirstLoad = dataState.storedReels.length === 0;
    const shouldUpdate = isFirstLoad ||
      currentPagesCount !== prevDataPagesRef.current ||
      currentReelsIds !== prevReelsIdsRef.current;

    if (!shouldUpdate) return;

    prevDataPagesRef.current = currentPagesCount;
    prevReelsIdsRef.current = currentReelsIds;
    hasProcessedInitialDataRef.current = true;

    // Always replace on first page or refresh, append on subsequent pages
    if (data.pages.length === 1 || appLifecycle.isRefreshing || isFirstLoad) {
      updateDataState({ storedReels: newReels });
    } else {
      updateDataState((prev) => {
        const uniqueNewReels = newReels.filter(
          (newReel) => !prev.storedReels.some((prevReel) => prevReel.id === newReel.id)
        );
        return {
          ...prev,
          storedReels: uniqueNewReels.length === 0 ? prev.storedReels : [...prev.storedReels, ...uniqueNewReels]
        };
      });
    }
  }, [data, appLifecycle.isRefreshing, uiState.showInitialLoader, dataState.storedReels.length, updateDataState, updateUIState]);

  // Store refetch in ref to avoid dependency issues
  const refetchRef = useRef(refetch);
  useEffect(() => {

    refetchRef.current = refetch;
  }, [refetch]);

  useEffect(() => {
    // Only refetch if:
    // 1. No data loaded
    // 2. Not currently loading
    // 3. Haven't tried refetch yet
    // 4. Data query is not in loading state
    if (
      dataState.storedReels.length === 0 &&
      !isLoading &&
      !isFetchingNextPage &&
      !appLifecycle.isRefreshing &&
      !hasTriedInitialRefetch.current &&
      data?.pages?.length === 0
    ) {
      hasTriedInitialRefetch.current = true;
      refetchRef.current();
    }
  }, [
    dataState.storedReels.length,
    isLoading,
    isFetchingNextPage,
    appLifecycle.isRefreshing,
    data?.pages?.length
  ]);

  useEffect(() => {
    if (dataState.activeItem) {
      lastActiveItemRef.current = dataState.activeItem;
    }
  }, [dataState.activeItem]);

  // Set initial active item when reels data first loads
  useEffect(() => {
    // ✅ Only set initial active item if screen is focused
    // This prevents setting active item when navigating away
    if (
      reelsData.length > 0 &&
      !dataState.activeItem &&
      appLifecycle.isScreenFocused
    ) {
      const firstReel = reelsData[0];
      console.log('🎬 Setting initial active item:', {
        reelId: firstReel.reel_id,
        hasReelMusic: !!firstReel.reel_music,
        reelMusicLength: firstReel.reel_music?.length || 0,
        musicUrl: firstReel.reel_music?.[0]?.music?.music_url
      });
      updateDataState({ activeItem: firstReel });
    }
  }, [reelsData, dataState.activeItem, appLifecycle.isScreenFocused, updateDataState]);

  // Video refs cleanup is now handled by MyReelsVideoOverlay component

  useEffect(() => {
    if (uiState.isOpenPoll) {
      updateUIState({ isOpenPoll: false });
      pollSheetRef.current?.dismiss();
      updateDataState({ dataPoll: null });
    }
  }, [dataState.activeItem?.id, uiState.isOpenPoll, updateUIState, updateDataState]);

  useEffect(() => {
    if (targetReelId && storedReels.length > 0) {
      const index = storedReels.findIndex(
        r => String(r.reel_id) === String(targetReelId) || String(r.id) === String(targetReelId)
      );

      if (index !== -1 && flashListRef.current) {
        console.log('🎯 [MyReels] Scrolling to target reel:', targetReelId, 'at index:', index);

        // Small delay to ensure FlashList has finished layout after refetch
        const timer = setTimeout(() => {
          try {
            flashListRef.current?.scrollToIndex({
              index,
              animated: true
            });

            // Set as active item to trigger playback/focus
            updateDataState({
              activeItem: storedReels[index],
              currentIndex: index
            });

            // Clear the param after use to prevent scrolling on every orientation change/re-render
            navigation.setParams({ reelId: undefined } as any);
          } catch (e) {
            console.warn('⚠️ [MyReels] Scroll to index failed:', e);
          }
        }, 500);

        return () => clearTimeout(timer);
      }
    }
  }, [targetReelId, storedReels, updateDataState, navigation]);

  useEffect(() => {
    if (isRefetch) {
      console.log('========================================');
      console.log('🔄 MY REELS REFETCH TRIGGERED');
      console.log('========================================');
      console.log('isRefetch:', isRefetch);
      console.log('Current storedReels count:', dataState.storedReels.length);
      console.log('Current data pages count:', data?.pages?.length || 0);
      console.log('========================================');

      refetch().then((result) => {
        console.log('========================================');
        console.log('✅ MY REELS REFETCH COMPLETED');
        console.log('========================================');
        console.log('Refetch Status:', result.status);
        console.log('Refetch Data:', JSON.stringify(result.data, null, 2));
        if (result.data?.pages) {
          console.log('Pages count:', result.data.pages.length);
          result.data.pages.forEach((page: any, index: number) => {
            console.log(`Page ${index + 1} - Reels count:`, page.data?.length || 0);
            if (page.data && page.data.length > 0) {
              console.log(`Page ${index + 1} - First reel ID:`, page.data[0]?.reel_id || page.data[0]?.id);
            }
          });
        }
        console.log('New storedReels count:', dataState.storedReels.length);
        console.log('========================================');
      }).catch((error) => {
        console.log('========================================');
        console.log('❌ MY REELS REFETCH FAILED');
        console.log('========================================');
        console.log('Error:', error);
        console.log('========================================');
      });
    }
  }, [isRefetch, refetch]);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      async nextAppState => {
        if (
          appStateRef.current.match(/active/) &&
          nextAppState.match(/inactive|background/)
        ) {
          updateAppLifecycle({ isAppActive: false });
          try {
            const progress = await TrackPlayer.getProgress();
            musicPositionRef.current = progress.position;
            shouldResumeMusicRef.current = true;
            await TrackPlayer.pause();
          } catch (error) {
            console.error('Error handling app state change:', error);
          }
        } else if (
          appStateRef.current.match(/inactive|background/) &&
          nextAppState === 'active'
        ) {
          updateAppLifecycle({ isAppActive: true });
        }
        appStateRef.current = nextAppState as any;
      }
    );

    return () => {
      subscription.remove();
    };
  }, []);

  // ✅ Store previous activeItem ID to detect changes
  const previousActiveItemIdRef = useRef<number | null>(null);

  useEffect(() => {
    const currentItemId = dataState.activeItem?.id;

    // ✅ Stop previous music/video only if activeItem actually changed
    if (previousActiveItemIdRef.current !== null && previousActiveItemIdRef.current !== currentItemId) {
      (async () => {
        try {
          await TrackPlayer.stop();
          await TrackPlayer.reset();
        } catch (e) {
          // ignore
        }
      })();
    }

    // Update ref for next comparison
    previousActiveItemIdRef.current = currentItemId || null;

    // ✅ Check if reel has music from API
    const music = dataState.activeItem?.reel_music?.[0];
    const musicUrl = music?.music?.music_url;

    // ✅ Debug: Log music data for active item
    console.log('🎵 Music playback check for active item:', {
      reelId: dataState.activeItem?.reel_id,
      hasActiveItem: !!dataState.activeItem,
      hasReelMusic: !!dataState.activeItem?.reel_music,
      reelMusicLength: dataState.activeItem?.reel_music?.length || 0,
      firstMusic: dataState.activeItem?.reel_music?.[0],
      apiMusicUrl: musicUrl,
      hasApiMusic: !!musicUrl,
      isScreenFocused: appLifecycle.isScreenFocused,
      isAppActive: appLifecycle.isAppActive,
      note: !musicUrl ? 'No API music - video will play with original audio' : 'Will use TrackPlayer for API music'
    });

    // ✅ If screen not focused or no active item, stop everything
    if (
      !appLifecycle.isScreenFocused ||
      !appLifecycle.isAppActive ||
      !dataState.activeItem
    ) {
      console.log('🎵 Music playback skipped:', {
        reason: !appLifecycle.isScreenFocused ? 'Screen not focused' :
          !appLifecycle.isAppActive ? 'App not active' :
            'No active item'
      });
      return;
    }

    // ✅ If no API music, don't use TrackPlayer - video will play with original audio
    if (!musicUrl) {
      console.log('🎵 No API music - stopping TrackPlayer, video will play with original audio');
      return;
    }

    let interval: ReturnType<typeof setInterval> | undefined;

    (async () => {
      try {
        if (!trackPlayerReadyRef.current) {
          try {
            await TrackPlayer.setupPlayer({});
            trackPlayerReadyRef.current = true;
          } catch (e: any) {
            // If player is already initialized, treat it as success
            if (e?.message?.includes('already been initialized') || e?.message?.includes('already initialized')) {
              trackPlayerReadyRef.current = true;
            } else {
              console.error('TrackPlayer setup failed:', e);
              return;
            }
          }
        }
        // ✅ Check if reel has music from API
        const music = dataState.activeItem?.reel_music?.[0];
        const musicUrl = music?.music?.music_url;

        // ✅ Only use TrackPlayer if there's API music
        // If no API music, video will play with its original audio (unmuted)
        if (!musicUrl || !dataState.activeItem) {
          console.log('🎵 No API music - video will play with original audio:', {
            hasMusic: !!music,
            hasMusicUrl: !!musicUrl,
            hasActiveItem: !!dataState.activeItem,
            reelId: dataState.activeItem?.reel_id
          });
          // Stop any existing TrackPlayer playback
          try {
            await TrackPlayer.stop();
            await TrackPlayer.reset();
          } catch (e) {
            // ignore
          }
          return;
        }

        console.log('🎵 Starting API music playback:', {
          reelId: dataState.activeItem.reel_id,
          musicUrl: musicUrl,
          startTime: music?.start_time,
          endTime: music?.end_time
        });

        await TrackPlayer.reset();
        await TrackPlayer.add({
          id: String(dataState.activeItem.id),
          url: musicUrl,
          title: 'Reel Music',
          artist: ''
        });

        let startPosition = 0;
        if (shouldResumeMusicRef.current && musicPositionRef.current > 0) {
          startPosition = musicPositionRef.current;
          shouldResumeMusicRef.current = false;
        } else if (music.start_time) {
          startPosition =
            typeof music.start_time === 'string'
              ? parseFloat(music.start_time)
              : music.start_time;
        }

        if (startPosition > 0) {
          await TrackPlayer.seekTo(startPosition);
        }

        await TrackPlayer.play();
        setWasPlaying(true);

        interval = setInterval(async () => {
          try {
            const progress = await TrackPlayer.getProgress();
            const current = progress.position;
            const duration = progress.duration;

            if (Math.abs(current - musicPositionRef.current) > 0.1) {
              musicPositionRef.current = current;
              setMusicPosition(current);
            }

            // ✅ Loop if there's an end_time from API music
            if (music.end_time && current >= parseFloat(music.end_time.toString())) {
              const resetPosition = music.start_time
                ? typeof music.start_time === 'string'
                  ? parseFloat(music.start_time)
                  : music.start_time
                : 0;
              await TrackPlayer.seekTo(resetPosition);
              musicPositionRef.current = resetPosition;
              setMusicPosition(resetPosition);
            } else if (!music.end_time && duration && current >= duration - 0.1) {
              // ✅ Loop from beginning if no end_time
              await TrackPlayer.seekTo(0);
              musicPositionRef.current = 0;
              setMusicPosition(0);
            }
          } catch (e) {
            // ignore periodic errors
          }
        }, 200);
      } catch (error) {
        console.error('Error setting up TrackPlayer:', error);
      }
    })();

    return () => {
      if (interval) clearInterval(interval);
      // ✅ Cleanup: Stop music when activeItem changes or component unmounts
      (async () => {
        try {
          await TrackPlayer.stop();
          await TrackPlayer.reset();
        } catch (e) {
          // ignore - player might already be stopped
        }
      })();
    };
  }, [
    dataState.activeItem?.id,
    dataState.activeItem?.reel_id, // ✅ Also depend on reel_id to catch changes
    dataState.activeItem?.reel_music,
    dataState.activeItem?.reel_music?.[0]?.music?.music_url, // ✅ Deep dependency on music URL
    appLifecycle.isScreenFocused,
    appLifecycle.isAppActive
  ]);

  useFocusEffect(
    useCallback(() => {
      const onFocus = () => {
        console.log('✅ MyReels - Screen FOCUS event triggered');
        updateAppLifecycle({ isScreenFocused: true });
      };

      const onBlur = () => {
        console.log('🚫 MyReels - Screen BLUR event triggered');
        console.log('🚫 MyReels - Current activeItem before blur:', {
          hasActiveItem: !!dataState.activeItem,
          activeItemId: dataState.activeItem?.id,
          activeItemReelId: dataState.activeItem?.reel_id,
          hasApiMusic: !!dataState.activeItem?.reel_music?.[0]?.music?.music_url,
          hasVideoUrl: !!dataState.activeItem?.reel_images?.[0]?.images?.image_url
        });

        // ✅ Immediately update state to stop videos (synchronous)
        updateAppLifecycle({ isScreenFocused: false });
        // updateDataState({ activeItem: null });

        console.log('✅ MyReels - State updated: isScreenFocused=false, activeItem=null');

        // ✅ Stop TrackPlayer (async but don't wait)
        (async () => {
          try {
            console.log('🛑 MyReels - Stopping TrackPlayer...');
            // Stop TrackPlayer completely
            try {
              await TrackPlayer.stop();
              await TrackPlayer.reset();
              console.log('✅ MyReels - TrackPlayer stopped and reset');
              // Save position if needed
              try {
                const progress = await TrackPlayer.getProgress();
                musicPositionRef.current = progress.position;
                shouldResumeMusicRef.current = true;
                console.log('💾 MyReels - Music position saved:', progress.position);
              } catch (e) {
                // ignore
              }
            } catch (pauseError) {
              console.warn('⚠️ MyReels - TrackPlayer stop failed, trying reset:', pauseError);
              // Try reset even if stop fails
              try {
                await TrackPlayer.reset();
                console.log('✅ MyReels - TrackPlayer reset successful');
              } catch (e) {
                console.error('❌ MyReels - TrackPlayer reset also failed:', e);
              }
            }
          } catch (error) {
            console.error('❌ MyReels - Error during blur cleanup:', error);
            // Force stop even on error
            try {
              await TrackPlayer.stop();
              await TrackPlayer.reset();
            } catch (e) {
              // ignore
            }
          }
        })();
      };

      const unsubscribe = navigation.addListener('focus', onFocus);
      const unsubscribeBlur = navigation.addListener('blur', onBlur);

      onFocus();

      return () => {
        unsubscribe();
        unsubscribeBlur();
        // ✅ Final cleanup: Stop everything when component unmounts
        (async () => {
          try {
            await TrackPlayer.stop();
            await TrackPlayer.reset();
            updateDataState({ activeItem: null });
          } catch (e) {
            // ignore
          }
        })();
      };
    }, [navigation, updateAppLifecycle, updateDataState])
  );

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        updateUIState({ isKeyboardVisible: true });
      }
    );

    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        updateUIState({ isKeyboardVisible: false });
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, [updateUIState]);

  // Check if we have data in API response (even if not processed yet)
  const hasDataInResponse = data?.pages && data.pages.length > 0 && data.pages.some(page => page.data && page.data.length > 0);

  // Show loading modal initially when loading and no data (only if truly no data)
  if (uiState.showInitialLoader && reelsData.length === 0 && isLoading && !hasDataInResponse) {
    return (
      <SafeAreaView className='flex-1 relative bg-[#0a0a0a]' edges={[]}>
        <View className='flex-1 items-center justify-center'>
          <ActivityIndicator size='large' color='white' />
        </View>
      </SafeAreaView>
    );
  }


  return (
    <>
      <SafeAreaView className='flex-1 relative' edges={[]}>
        <View className='flex-1'>
          {reelsData?.length > 0 ? (
            <FlashList
              ref={flashListRef}
              data={reelsData}
              renderItem={renderItem}
              keyExtractor={item => item.id.toString()}
              pagingEnabled={true}
              showsVerticalScrollIndicator={false}
              onScroll={handleScroll as any}
              onScrollBeginDrag={() => { }}
              onMomentumScrollEnd={() => { }}
              scrollEventThrottle={32}
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              onEndReached={loadMoreReels}
              onEndReachedThreshold={0.8}
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              removeClippedSubviews={true}
              drawDistance={1}
            />
          ) : isLoading || hasDataInResponse ? (
            // Show loader if still loading or data is being processed
            <View className='w-full h-full items-center justify-center'>
              <ActivityIndicator size='large' color='white' />
            </View>
          ) : (
            // Only show "No reels yet" if data is loaded and truly empty
            <View className='w-full h-full items-center justify-center'>
              <ReelsIcon
                color='rgba(255, 255, 255, 0.2)'
                width={60}
                height={60}
              />
              <Text className='font-inter font-normal text-[18px] text-gray-20 mt-4'>
                No reels yet
              </Text>
              <Text className='font-inter font-normal text-[15px] text-gray-20 mt-4 text-center mx-[45px]'>
                Looks like you haven't posted any reels. Ready to share
                something fun?
              </Text>
              <TouchableOpacity
                className='bg-gray-2 mt-4 py-[10px] px-[51px] rounded-xl'
                onPress={handleAddReelPress}>
                <Text className='font-inter font-normal text-[13px] text-lm-primary'>
                  Add reel
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        {reelsData.length > 0 && (
          <MyReelsBottomBar
            activeItem={activeItem}
            onPressWhoCanSee={handleOpenWhoCanSeeSheet}
            onPressStatistics={() => {
              if (!activeItem) {
                console.warn('activeItem is null, cannot navigate to StatsReel');
                return;
              }

              const url = activeItem.reel_images[0]?.images.image_url;
              const reelId = activeItem.reel_id;
              const created = activeItem.created;

              if (!url || !reelId || !created) {
                return;
              }

              navigation.navigate('StatsReel', {
                url,
                reelId,
                created
              });
            }}
          />
        )}

        {(isFetchingNextPage || appLifecycle.isRefreshing) && (
          <View className='absolute top-5 left-0 right-0 items-center justify-center z-50'>
            <ActivityIndicator size='small' color='white' />
          </View>
        )}
        <MyReelsTopBar
          activeSortTitle={activeSort.title}
          isPreviewVisible={uiState.isPreviewVisible}
          onToggleSort={() => {
            updateUIState({
              isVisibleSort: !uiState.isVisibleSort,
              isVisibleMenu: uiState.isVisibleMenu ? false : uiState.isVisibleMenu
            });
          }}
          onAddReel={handleAddReelPress}
        />
        {/* Backdrop to close modals when clicking outside */}
        {(uiState.isVisibleSort || uiState.isVisibleMenu) && (
          <Pressable
            className='absolute top-0 left-0 right-0 bottom-0 bg-transparent'
            style={{ zIndex: 40 }}
            onPress={handlePressOutside}
          />
        )}
        {uiState.isVisibleSort && (
          <View className='absolute w-[264px] left-[26px] top-[44px]' style={{ zIndex: 50 }}>
            <SafeAreaView
              edges={['left', 'right', 'top']}
              className='flex-1'>
              <ReelsDropDown data={sortTypes} activeTab={activeSort.title} />
            </SafeAreaView>
          </View>
        )}
        {uiState.isVisibleMenu && (
          <View className='absolute w-[264px] right-[69px] bottom-[133px]' style={{ zIndex: 50 }}>
            <SafeAreaView
              edges={['left', 'right', 'top']}
              className='flex-1'>
              <ReelsDropDown data={menuTypes} />
            </SafeAreaView>
          </View>
        )}
        <View
          className='absolute top-0 left-0 w-full h-full justify-end -z-50'
          onLayout={event => {
            const { height } = event.nativeEvent.layout;
            if (!IS_ANDROID && uiState.isKeyboardVisible) {
              return;
            }
            // Tab bar height is roughly 60 + bottom inset
            const tabBarHeight = insets.bottom + 60;
            // Subtract both the custom MyReelsBottomBar and the global tab bar
            updateDataState({ height: IS_IOS ? height - 65 : height - 55 });
          }}
        />
        <ShareReels
          sheetRef={shareSheetRef as any}
          isOpen={uiState.isOpenShare}
          photoLink={dataState.activeItem?.reel_images[0]?.images.image_url || ''}
          reelId={dataState.activeItem?.reel_id as string}
          toggleShareReel={handleShareReelToggle}
          reel={dataState.activeItem as any}
          handleFetchShareLinkToStory={() => { }}
        />
        <TaggedPeople
          sheetRef={taggedSheetRef as any}
          data={(dataState.activeItem && dataState.activeItem.people) || {}}
        />
        {/* Only render CustomComments when sheet is actually open to prevent unnecessary rendering */}
        {dataState.activeItem?.reel_id && uiState.isOpenComments && (
          <CustomComments
            sheetRef={commentsSheetRef as any}
            contentType="reel"
            contentId={dataState.activeItem.reel_id}
            isSheetOpen={uiState.isOpenComments}
            allowComments={!!dataState.activeItem.allow_comments}
            photoReel={dataState.activeItem.reel_images[0]?.images.image_url || ''}
            toggleShareReel={handleShareReelToggle}
            toggleCommentsReel={handleCommentsReelToggle}
            onSheetClose={() => {
              handleCloseCommentsSheet();
              setPendingReplyUser(null);
            }}
            onOpenComments={handleOpenSheetComments}
            initialReplyUser={pendingReplyUser}
          />
        )}
        <ReportActionSheet
          sheetRef={reportSheetRef as any}
          handleSendReport={handleSendReport}
        />
        <CancelPollReel
          isOpen={uiState.isVisibleDelete}
          setIsOpen={() => {
            updateUIState({ isVisibleDelete: false });
            reelToDeleteRef.current = null;
          }}
          handleDelete={async () => {
            const reelId = reelToDeleteRef.current;
            if (!reelId) {
              updateUIState({ isVisibleDelete: false });
              return;
            }
            updateUIState({ isVisibleDelete: false });
            reelToDeleteRef.current = null;
            await handleDeleteReel(reelId);
          }}
          title='Do you want to delete this reel?'
          btnText='Delete'
        />
        <NoticeTimeHide
          isOpen={uiState.isVisibleTimeHide}
          setIsOpen={() => updateUIState({ isVisibleTimeHide: false })}
          text='Saved to archive'
        />
        <ChangeWhoCanSeeReel
          sheetRef={whoCanSeeRef as any}
          reelId={dataState.activeItem?.reel_id as string}
          whoCanSee={
            dataState.activeItem?.privacy_status as
            | 'CLOSE_FRIENDS'
            | 'EVERYONE'
            | 'FOLLOWERS'
          }
          blocked_people={dataState.activeItem?.blocked_people}
          onChangeWhoCanSee={newStatus => {
            const reelId = dataState.activeItem?.reel_id;
            updateDataState((prev) => ({
              ...prev,
              activeItem: prev.activeItem ? {
                ...prev.activeItem,
                privacy_status: newStatus
              } : null
            }));
            if (reelId) {
              updateDataState((prev) => ({
                ...prev,
                storedReels: prev.storedReels.map((reel) =>
                  reel.reel_id === reelId
                    ? { ...reel, privacy_status: newStatus }
                    : reel
                )
              }));
            }
          }}
        />
        <PollReels
          sheetRef={pollSheetRef as any}
          activeItem={dataState.activeItem || undefined}
          dataPoll={dataState.dataPoll}
          onPollUpdate={handlePollUpdate}
          onDismiss={() => updateUIState({ isOpenPoll: false })}
          isMyReels={true}
        />
        <DownloadProgressModal
          visible={isDownloading}
          progress={progress}
          fileName={currentFileName}
          thumbnailUrl={hookThumbnailUrl}
          onCancel={cancelDownload}
        />
      </SafeAreaView>
    </>
  );
}

export default MyReelsScreen;

