import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Platform,
  PermissionsAndroid,
  Permission,
  AppState,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { Camera } from 'react-native-vision-camera';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import Sound from 'react-native-sound';
import { getOneReel } from 'services/reels/get-one-reel';
import { likeReel } from 'services/reels/like-reel';
import { unlikeReel } from 'services/reels/unlike-reel';
import { reportReel } from 'services/reels/report-reel';
import { addToBookmarksReel } from 'services/reels/add-to-bookmarks';
import { addToArchiveReel } from 'services/reels/add-to-archive';
import { removeFromArchiveReel } from 'services/reels/remove-from-archive';
import { deleteReel } from 'services/reels/delete-reel';
import { notInterestedReel } from 'services/reels/not-interested-reel';
import useUser from 'store/user';
import useFollow from 'services/user/use-follow';
import useUnfollow from 'services/user/use-unfollow';
import { ReelsStackScreenProps, RootStackScreenProps } from 'types/navigation';
import { ReelsData } from 'types/services/reels';
import { DropDownReelsType } from '../reels/config/sortTypes';
import ReelsTagText from 'components/reels-tag-text';
import BlurButton from 'components/blur-button';
import UserAvatar from 'components/avatar/user';
import IconButton from 'components/icon-button';
import ReelsDropDown from 'components/reels-dropdown';
import ShareReels from 'components/share-reels';
import TaggedPeople from 'components/tagged-people';
import CustomComments from 'components/custom-comments';
import ReportActionSheet from 'components/report-action-sheet';
import CancelPollReel from 'components/cancel-poll-reel';
import LoadingModal from 'components/modals/loading';
import FilteredImageWrapper from 'components/filtered-image-wrapper';
import { IS_IOS } from 'lib/constants/platform';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { useDownloadToDeviceWithProgress } from 'hooks/useDownloadToDeviceWithProgress';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import PlayReelsIcon from 'assets/svgs/search-feed/reels-play.svg';
import PlusIcon from 'assets/svgs/plus.svg';
import PersonReelsIcon from 'assets/svgs/person-reels.svg';
import MarkerReelsIcon from 'assets/svgs/marker-reels.svg';
import HeartFullReelsIcon from 'assets/svgs/heart-full-reels.svg';
import HeartReelsIcon from 'assets/svgs/heart-reels.svg';
import ChatReelsIcon from 'assets/svgs/chat-reels.svg';
import PointsIcon from 'assets/svgs/points.svg';
import RepostReelsIcon from 'assets/svgs/report-reels.svg';
import SaveReelsIcon from 'assets/svgs/save-reels.svg';
import ShareReelsIcon from 'assets/svgs/share-reels.svg';
import DislikeReelsIcon from 'assets/svgs/dislike-reels.svg';
import DownloadReelsIcon from 'assets/svgs/download-reels.svg';
import DownloadProgressModal from 'components/modals/download-progress';
import SettingsReelsIcon from 'assets/svgs/settings-reel.svg';
import ArchiveReelsIcon from 'assets/svgs/archive-reels.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import BackIcon from 'assets/svgs/backArrowIcon.svg';
import StyledVideo from 'components/styled/video';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

function ReelViewScreen({ route }: RootStackScreenProps<'ReelViewRoot'> | ReelsStackScreenProps<'ReelView'>) {
  const { showSuccess, showError } = useAppToast();
  const { reelId, returnTo, openComments, commentId, fromDeeplink } = (route.params as any) || {};

  useEffect(() => {
    if (openComments) {
      // Small delay to ensure everything is mounted
      setTimeout(() => {
        handleOpenSheetComments();
      }, 500);
    }
  }, [openComments]);

  // const reelId = 'b476efc8b36f4ba3b0e2888c5139acfa';
  const queryClient = useQueryClient();
  const isFromArchive = returnTo === 'Archive';
  const [isLoading, setIsLoading] = useState(true);
  const [reel, setReel] = useState<ReelsData | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isManuallySeeking, setIsManuallySeeking] = useState(false);
  const videoPlayerRef = useRef<any>(null);
  const [isSliderVisible, setIsSliderVisible] = useState(true);
  const [previewPosition, setPreviewPosition] = useState(0);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const previewRef = useRef<any>(null);
  const user = useUser(state => state.user);
  const navigation = useNavigation();
  const { mutate: followUser, isPending: followPending } = useFollow();
  const { mutate: unfollowUser, isPending: unfollowPending } = useUnfollow();
  const [isVisibleSort, setIsVisibleSort] = useState(false);
  const [isVisibleMenu, setIsVisibleMenu] = useState(false);
  const shareSheetRef = useRef<BottomSheetModal>(null);
  const taggedSheetRef = useRef<BottomSheetModal>(null);
  const commentsSheetRef = useRef<BottomSheetModal>(null);
  const reportSheetRef = useRef<BottomSheetModal>(null);
  const [isOpenShare, setIsOpenShare] = useState(false);
  const [isOpenComments, setIsOpenComments] = useState(false);
  const [hasCommentsBeenOpened, setHasCommentsBeenOpened] = useState(false); // Track if comments sheet has ever been opened
  const [pendingReplyUser, setPendingReplyUser] = useState<{ id: number; name: string } | null>(null);
  const [height, setHeight] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const isVideo = useMemo(() => {
    const url = reel?.reel_images?.[0]?.images?.image_url || '';
    if (!url) return false;
    const videoExtensions = ['.mp4', '.mov', '.avi', '.MP4', '.mkv', '.webm', '.m4v'];
    // Remove query params for extension check
    const cleanUrl = url.split('?')[0].toLowerCase();
    return videoExtensions.some(ext => cleanUrl.endsWith(ext));
  }, [reel]);
  const [isPause, setIsPause] = useState(false);
  const [isVisibleDelete, setIsVisibleDelete] = useState(false);
  const [musicPlayer, setMusicPlayer] = useState<Sound | null>(null);
  const [wasPlaying, setWasPlaying] = useState(false);
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  const lastActiveItemRef = useRef<ReelsData | null>(null);
  const appState = useRef(AppState.currentState);
  const [isAppActive, setIsAppActive] = useState(true);
  const [shouldPlayMusic, setShouldPlayMusic] = useState(false);
  const [musicPosition, setMusicPosition] = useState(0);
  const musicPositionRef = useRef(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  const accumulatedTimeRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!isVideo && reel && !isPause) {
      setDuration(10);
      startTimeRef.current = Date.now();
      const interval = setInterval(() => {
        const elapsed = (Date.now() - startTimeRef.current) / 1000 + accumulatedTimeRef.current;
        if (elapsed >= 10) {
          setCurrentTime(0);
          accumulatedTimeRef.current = 0;
          startTimeRef.current = Date.now();
        } else {
          setCurrentTime(elapsed);
        }
      }, 100);
      return () => {
        clearInterval(interval);
        if (startTimeRef.current > 0) {
          accumulatedTimeRef.current += (Date.now() - startTimeRef.current) / 1000;
          startTimeRef.current = 0;
        }
      };
    }
  }, [isVideo, reel, isPause]);

  useEffect(() => {
    // Reset progress when reel changes
    accumulatedTimeRef.current = 0;
    startTimeRef.current = 0;
    setCurrentTime(0);
  }, [reel?.reel_id]);

  // Use common download functionality
  const { 
    download, 
    isDownloading, 
    progress, 
    currentFileName, 
    thumbnailUrl: hookThumbnailUrl, 
    cancelDownload 
  } = useDownloadToDeviceWithProgress();

  // Guard to prevent double downloads
  const isDownloadingRef = useRef(false);

  const menuTypes: DropDownReelsType[] =
    user?.user_id === reel?.profile?.user_id
      ? isFromArchive
        ? [
          {
            title: 'Save to device',
            svg: <DownloadReelsIcon />,
            onPress: () => {
              handlePressOutside();
              saveMediaToGallery(
                reel?.reel_images[0]?.images.image_url as string
              );
            }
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
            title: 'Delete from archive',
            svg: <TrashIcon color='#ff8000' />,
            onPress: () => {
              handlePressOutside();
              handleRemoveFromArchiveReel(reel?.reel_id as string);
            },
            customColor: 'text-[#ff8000]'
          }
        ]
        : [
          {
            title: 'Add to bookmarks',
            svg: <SaveReelsIcon />,
            onPress: () => {
              handlePressOutside();
              handleAddToBookmarksReel(reel?.reel_id as string);
            }
          },
          {
            title: 'Save to device',
            svg: <DownloadReelsIcon />,
            onPress: () => {
              handlePressOutside();
              saveMediaToGallery(
                reel?.reel_images[0]?.images.image_url as string
              );
            }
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
            title: 'Add to archive',
            svg: <ArchiveReelsIcon />,
            onPress: () => {
              handlePressOutside();
              handleAddToArchiveReel(reel?.reel_id as string);
            }
          },
          {
            title: 'Delete reel',
            svg: <TrashIcon color='#ff8000' />,
            onPress: () => {
              handlePressOutside();
              setIsVisibleDelete(true);
            },
            customColor: 'text-[#ff8000]'
          }
        ]
      : [
        {
          title: 'SAVE',
          svg: <SaveReelsIcon />,
          onPress: () => {
            handlePressOutside();
            handleAddToBookmarksReel(reel?.reel_id as string);
          }
        },
        {
          title: 'NOT_INTERESTED',
          svg: <DislikeReelsIcon />,
          onPress: () => {
            handlePressOutside();
            handleNotInterestedReel(reel?.reel_id as string);
          }
        },
        {
          title: 'REPORT',
          svg: <RepostReelsIcon color='white' />,
          onPress: () => {
            handlePressOutside();
            handleOpenSheetReport();
          }
        }
      ];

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
      const reelId = reel?.reel_id || Date.now();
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

  async function handleAddToArchiveReel(reel_id: string) {
    if (reel_id) {
      try {
        await addToArchiveReel(reel_id);
        showSuccess('Saved to archive');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.archiveReels] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getMyReels] });
      } catch (e) {
        console.error('Error adding to archive: ' + e);
        showError('Failed to add to archive');
      }
    }
  }

  async function handleRemoveFromArchiveReel(reel_id: string) {
    if (reel_id) {
      try {
        await removeFromArchiveReel(reel_id);
        handlePressOutside();
        showSuccess('Reel removed from archive');
        // Invalidate archive queries to refresh archive screen
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.archiveReels] });
        // Navigate back to archive
        if (returnTo === 'Archive') {
          navigation.goBack();
        }
      } catch (e) {
        console.error('Error removing from archive: ' + e);
        showError('Failed to remove reel from archive');
      }
    }
  }

  async function handleAddToBookmarksReel(reel_id: string) {
    if (reel_id) {
      try {
        await addToBookmarksReel(reel_id);
        showSuccess('Added to bookmarks');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.saveReels] });
      } catch (e) {
        console.error('Error adding to bookmarks: ' + e);
        showError('Failed to add to bookmarks');
      }
    }
  }

  async function handleNotInterestedReel(reel_id: string) {
    if (reel_id) {
      try {
        await notInterestedReel(reel_id);
        showSuccess('We will show you fewer reels like this');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getFeedReels] });
        navigation.goBack();
      } catch (e) {
        console.error('Error in not interested: ' + e);
        showError('Failed to update preference');
      }
    }
  }

  const handleOpenSheetReport = useCallback(() => {
    reportSheetRef.current?.present();
  }, []);

  function handlePressOutside() {
    if (isVisibleSort) {
      setIsVisibleSort(false);
    }

    if (isVisibleMenu) {
      setIsVisibleMenu(false);
    }
  }

  const handleBack = () => {
    handleClickPause();
    
    // If we're on the Root level (ReelViewRoot) or came from a deep link reset,
    // there might not be a screen to go back to.
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      // Navigate to BottomTabs if no history exists (deep link case)
      navigation.navigate('BottomTabs', {
        screen: 'HomeStack'
      } as any);
    }
  };

  function handleRedirectToProfileUser(user_id: string) {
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
  }

  const handleOpenTaggedSheet = useCallback(() => {
    taggedSheetRef.current?.present();
  }, []);

  function handleRedirectToLocation() {
    if (reel?.location) {
      navigation.navigate('LocationReels', { location: reel?.location });
    }
  }

  async function handleLikeReelToggle() {
    if (!reel) return;

    try {
      const isLiked = !reel.is_liked;
      const likesCount = isLiked ? reel.total_likes + 1 : reel.total_likes - 1;

      setReel(prev =>
        prev
          ? {
            ...prev,
            is_liked: isLiked,
            total_likes: likesCount
          }
          : null
      );

      if (isLiked) {
        await likeReel(reel.reel_id);
      } else {
        await unlikeReel(reel.reel_id);
      }
    } catch (e) {
      console.error('Error toggling like: ' + e);
    }
  }

  const handleOpenSheetComments = useCallback((initialReply?: { id: number; name: string }) => {
    setHasCommentsBeenOpened(true); // Mark as opened so component can render

    if (initialReply) {
      setPendingReplyUser(initialReply);
    }

    commentsSheetRef.current?.present();
    setIsOpenComments(true);
  }, []);

  const handleOpenSheet = useCallback(() => {
    shareSheetRef.current?.present();
    setIsOpenShare(true);
  }, []);

  function handleSeek(value: number) {
    if (reel) {
      const currentId = reel?.id;
      const currentVideoRef = videoPlayerRef.current;

      if (currentVideoRef) {
        setIsManuallySeeking(true);
        currentVideoRef.seek(value);
        setCurrentTime(value);

        handleClickPause();

        setTimeout(() => {
          handleClickPause();
          setIsManuallySeeking(false);
        }, 100);
      }
    }
  }

  async function handleDeleteReel(reel_id: string) {
    if (reel_id) {
      try {
        await deleteReel(reel_id);
        setIsVisibleDelete(false);
        showSuccess('Reel deleted successfully');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getMyReels] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.archiveReels] });
        if (navigation.canGoBack()) {
          navigation.goBack();
        } else {
          navigation.navigate('BottomTabs', { screen: 'ReelsStack' } as any);
        }
      } catch (e) {
        console.error('Error deleting reel: ' + e);
        showError('Failed to delete reel');
      }
    }
  }

  function handleFollowToggle() {
    const userId = reel?.profile?.user_id;
    if (!userId) return;
    handlePressOutside();
    const isFollowing = reel?.profile?.followed ?? false;
    if (isFollowing) {
      unfollowUser(userId, {
        onSuccess: () => {
          setReel(prev =>
            prev && prev.profile ? { ...prev, profile: { ...prev.profile, followed: false } } : prev
          );
          showSuccess('Unfollowed');
        },
        onError: () => showError('Failed to unfollow')
      });
    } else {
      followUser(userId, {
        onSuccess: () => {
          setReel(prev =>
            prev && prev.profile ? { ...prev, profile: { ...prev.profile, followed: true } } : prev
          );
          showSuccess('Following');
        },
        onError: () => showError('Failed to follow')
      });
    }
  }

  async function handleNavigateToAddReel() {
    const cameraPermission = await Camera.requestCameraPermission();
    const microphonePermission = await Camera.requestMicrophonePermission();

    if (cameraPermission === 'denied' || microphonePermission === 'denied') {
      showError('Camera or Microphone permission not granted.');
    } else {
      navigation.navigate('AddReel');
    }
  }

  function handleShareReelToggle() {
    if (!reel) return;

    const shareCount = reel.total_shares + 1;

    setReel(prev =>
      prev
        ? {
          ...prev,
          total_shares: shareCount
        }
        : null
    );
  }

  function handleCommentsReelToggle() {
    if (!reel) return;

    const commentsCount = reel.total_comments + 1;

    setReel(prev =>
      prev
        ? {
          ...prev,
          total_comments: commentsCount
        }
        : null
    );
  }

  const handleCloseReportSheet = useCallback(() => {
    if (reportSheetRef?.current) {
      reportSheetRef.current.dismiss();
    }
  }, []);

  async function handleSendReport(reason: string) {
    if (reason && reel?.id) {
      try {
        const data = {
          content_type: 'REEL',
          content_id: reel?.id,
          report: reason
        };

        await reportReel(data);
        showSuccess('Report successfully sent');
        handleCloseReportSheet();
      } catch (e) {
        console.log('Error send report: ' + e);
        showError('Failed to send report');
      }
    }
  }

  function handleClickPause() {
    setIsPause(prev => {
      const newPauseState = !prev;

      if (musicPlayer) {
        if (newPauseState) {
          musicPlayer.pause();
        } else {
          musicPlayer.play(success => {
            if (!success) {
              console.error('Error resuming music');
            }
          });
        }
      }

      return newPauseState;
    });
  }

  function renderItem() {
    if (!reel) {
      if (!isLoading) {
        return renderError();
      }
      // While loading we already show a full-screen LoadingModal (red spinner).
      // Avoid rendering a second white ActivityIndicator on top.
      return null;
    }
    const uri = reel?.reel_images?.[0]?.images?.image_url?.startsWith('/')
      ? `file://${reel?.reel_images?.[0]?.images?.image_url}`
      : reel?.reel_images?.[0]?.images?.image_url;
    const rawFilters = reel?.reel_images?.[0]?.images?.filters;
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
          console.warn(
            `Failed to parse filters for reel ${reel?.id}:`,
            rawFilters
          );
          return null;
        }
      }
      return null;
    })();

    return (
      <View style={{ height: height, width: '100%' }}>
        <TouchableOpacity
          onPress={() => {
            handleClickPause();
            handlePressOutside();
          }}
          activeOpacity={1}>
          {isVideo ? (
            <StyledVideo
              ref={videoPlayerRef}
              source={{ uri }}
              resizeMode='cover'
              repeat={false}
              paused={isPause}
              style={{ height: '100%', width: '100%' }}
              volume={reel?.reel_music?.[0]?.music?.music_url ? 0 : 1}
              muted={!!reel?.reel_music?.[0]?.music?.music_url}
              onLoad={meta => setDuration(meta.duration)}
              onProgress={progress => {
                if (!isManuallySeeking) {
                  setCurrentTime(progress.currentTime);
                }
              }}
              onEnd={() => {
                setCurrentTime(0);
                videoPlayerRef.current?.seek(0);
              }}
            />
          ) : (
            <FilteredImageWrapper
              uri={uri as string}
              filter={parsedFilters?.filter}
              intensity={parsedFilters?.intensity}
              style={{ width: '100%', height: '100%' }}
            />
          )}
        </TouchableOpacity>
        {isPause && (
          <View
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: [{ translateX: -40 }, { translateY: -40 }],
              zIndex: 50
            }}>
            <BlurButton
              icon={<PlayReelsIcon />}
              handleClick={() => {
                handleClickPause();
                handlePressOutside();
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
                <View className='flex-row items-center'>
                  <TouchableOpacity
                    className='flex-row items-center mr-[10px]'
                    onPress={() => {
                      handleRedirectToProfileUser(reel?.profile?.user_id || '');
                      handlePressOutside();
                    }}>
                    <UserAvatar
                      category={'GRAY'}
                      className='w-10 h-10'
                      source={{ uri: reel?.profile?.profile_photo }}
                    />
                    <Text className='font-normal text-[14px] text-center text-lm-primary ml-[10px]'>
                      {reel?.profile?.nickname}
                    </Text>
                  </TouchableOpacity>
                  {user?.user_id !== reel?.profile?.user_id && (
                    <TouchableOpacity
                      className='px-2 py-[5px] border border-gray-10 rounded-lg'
                      onPress={handleFollowToggle}
                      disabled={followPending || unfollowPending}>
                      <Text className='font-normal text-[14px] text-center text-lm-primary'>
                        {followPending || unfollowPending
                          ? '...'
                          : reel?.profile?.followed
                            ? 'Unfollow'
                            : 'Follow'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
                {reel?.caption && (
                  <ReelsTagText
                    caption={reel?.caption}
                    mentioned_users={{}}
                    customHandle={handlePressOutside}
                  />
                )}
                {(reel?.people || reel?.location) && (
                  <ScrollView
                    horizontal
                    className='mt-[10px] mr-[75px]'
                    showsHorizontalScrollIndicator={false}>
                    {reel?.people && Object.keys(reel?.people).length > 0 && (
                      <TouchableOpacity
                        className='flex-row items-center py-2 px-3 rounded-3xl border border-gray-2 bg-[#3d3b3a]'
                        onPress={handleOpenTaggedSheet}>
                        <PersonReelsIcon />
                        <Text className='font-inter font-normal text-[12px] text-lm-primary ml-[6px]'>
                          {Object.keys(reel.people).length} people
                        </Text>
                      </TouchableOpacity>
                    )}
                    {reel.location && (
                      <TouchableOpacity
                        className={`${reel.people && Object.keys(reel.people).length > 0
                          ? 'ml-[10px]'
                          : ''
                          } flex-row items-center py-2 px-3 rounded-3xl border border-gray-2 bg-[#3d3b3a]`}
                        onPress={handleRedirectToLocation}>
                        <MarkerReelsIcon />
                        <Text className='font-inter font-normal text-[12px] text-lm-primary ml-[6px]'>
                          {reel.location.name}, {reel.location.city}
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
                  handlePressOutside();
                  handleLikeReelToggle();
                }}>
                {reel?.is_liked ? <HeartFullReelsIcon /> : <HeartReelsIcon />}
                <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
                  {reel?.total_likes}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className='flex-col items-center my-[20px]'
                onPress={() => {
                  handlePressOutside();
                  handleOpenSheetComments();
                }}>
                <ChatReelsIcon />
                <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
                  {reel?.total_comments}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className='flex-col items-center'
                onPress={() => {
                  handlePressOutside();
                  handleOpenSheet();
                }}>
                <ShareReelsIcon />
                <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
                  {reel?.total_shares}
                </Text>
              </TouchableOpacity>
              <IconButton
                className='mt-[40px]'
                onPress={() => {
                  setIsVisibleMenu(!isVisibleMenu);
                  isVisibleSort && setIsVisibleSort(false);
                }}>
                <PointsIcon color='white' />
              </IconButton>
            </View>
          </View>
        )}
      </View>
    );
  }

  async function fetchReelData() {
    try {
      setIsLoading(true);
      console.log('Fetching reel data for ID:', reelId);
      const res: any = await getOneReel(reelId);
      console.log('Reel data response:', JSON.stringify(res));

      if (res && res.success && res.data) {
        setReel(res.data);
      } else {
        console.warn('Reel fetch failed or no data:', res);
        showError('Failed to load reel.');
      }
    } catch (e) {
      console.log('Error fetch reel: ' + e);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (reelId) {
      console.log('ReelViewScreen: reelId changed, fetching data:', reelId);
      fetchReelData();
    } else {
      console.warn('ReelViewScreen: No reelId in params');
      setIsLoading(false);
    }
  }, [reelId]);

  function renderError() {
    return (
      <View style={{ flex: 1, backgroundColor: 'black', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <Text style={{ color: 'white', fontSize: 16, textAlign: 'center', marginBottom: 20 }}>
          Oops! This reel couldn't be loaded.
        </Text>
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          style={{ backgroundColor: '#ff8000', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 }}
        >
          <Text style={{ color: 'white', fontWeight: 'bold' }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  useEffect(() => {
    if (reel) {
      lastActiveItemRef.current = reel;
      // Auto-open menu if reel is from archive
      if (isFromArchive && !isLoading) {
        // Small delay to ensure UI is ready
        setTimeout(() => {
          setIsVisibleMenu(true);
        }, 300);
      }
    }
  }, [reel, isFromArchive, isLoading]);

  // #556 Added stopping music when the application is minimized
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        appState.current.match(/active/) &&
        nextAppState.match(/inactive|background/)
      ) {
        setIsAppActive(false);
        if (musicPlayer) {
          try {
            musicPlayer.getCurrentTime(currentTime => {
              musicPositionRef.current = currentTime;
              setMusicPosition(currentTime);

              musicPlayer.stop();
              musicPlayer.release();
              setMusicPlayer(null);
              setShouldPlayMusic(true);
            });
          } catch (error) {
            console.error('Error during app state change:', error);
            setMusicPlayer(null);
            setShouldPlayMusic(true);
          }
        }
      } else if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        setIsAppActive(true);
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
      if (musicPlayer) {
        try {
          musicPlayer.stop();
          musicPlayer.release();
        } catch (error) {
          console.error('Error during cleanup:', error);
        }
        setMusicPlayer(null);
      }
    };
  }, [musicPlayer]);

  useFocusEffect(
    useCallback(() => {
      let currentMusic: Sound | null = null;
      let playbackInterval: NodeJS.Timeout | null = null;

      const setupMusic = () => {
        if (!reel?.reel_music?.[0]?.music?.music_url) {
          console.log('🎵 [REEL_MUSIC] No music URL found, video will play with original audio');
          return;
        }
        if (!isAppActive && !shouldPlayMusic) return;

        const music = reel.reel_music[0];

        // Format music URL - add CDN prefix if needed (for pre-attached music from API)
        let musicUrl = music.music.music_url;
        if (musicUrl && !musicUrl.startsWith('http') && !musicUrl.startsWith('file://') && !musicUrl.startsWith('ph://') && !musicUrl.startsWith('assets-library://')) {
          const cleanUrl = musicUrl.startsWith('/') ? musicUrl.substring(1) : musicUrl;
          musicUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
          console.log('🎵 [REEL_MUSIC] Fixed incomplete music URL:', {
            original: music.music.music_url?.substring(0, 50),
            fixed: musicUrl.substring(0, 50)
          });
        }

        console.log('🎵 [REEL_MUSIC] Setting up music:', {
          originalUrl: music.music.music_url?.substring(0, 50),
          formattedUrl: musicUrl.substring(0, 50),
          hasStartTime: !!music.start_time,
          hasEndTime: !!music.end_time,
          volume: music.volume
        });

        currentMusic = new Sound(musicUrl, '', error => {
          if (error) {
            console.error('Error loading music:', error);
            return;
          }

          if (!currentMusic) return;

          if (music.volume) {
            currentMusic.setVolume(music.volume);
          }

          let startPosition = 0;

          if (shouldPlayMusic && musicPositionRef.current > 0) {
            startPosition = musicPositionRef.current;
          } else if (music.start_time) {
            startPosition =
              typeof music.start_time === 'string'
                ? parseFloat(music.start_time)
                : music.start_time;
          }

          currentMusic.setCurrentTime(startPosition);
          currentMusic.setNumberOfLoops(-1);

          setTimeout(() => {
            if (!currentMusic) return;

            if (currentMusic) {
              currentMusic.getCurrentTime(actualPosition => {
                if (currentMusic) {
                  currentMusic.play(success => {
                    if (!success) {
                      console.error('Error playing music');
                    } else {
                      setWasPlaying(true);
                      setShouldPlayMusic(false);
                    }
                  });
                }
              });
            }
          }, 200);

          const checkPlayback = () => {
            if (!currentMusic) return;

            currentMusic.getCurrentTime(currentTime => {
              if (!currentMusic) return;

              const duration = currentMusic?.getDuration?.() || 0;
              setMusicPosition(currentTime);

              if (
                music.end_time &&
                currentTime >= parseFloat(music.end_time.toString())
              ) {
                const resetPosition = music.start_time
                  ? typeof music.start_time === 'string'
                    ? parseFloat(music.start_time)
                    : music.start_time
                  : 0;
                if (currentMusic) {
                  currentMusic.setCurrentTime(resetPosition);
                  setMusicPosition(resetPosition);
                }
              } else if (currentTime >= duration - 0.1) {
                const resetPosition = music.start_time
                  ? typeof music.start_time === 'string'
                    ? parseFloat(music.start_time)
                    : music.start_time
                  : 0;
                if (currentMusic) {
                  currentMusic.setCurrentTime(resetPosition);
                  setMusicPosition(resetPosition);
                }
              }
            });
          };

          playbackInterval = setInterval(checkPlayback, 100);
          setMusicPlayer(currentMusic);

          return () => {
            if (playbackInterval) {
              clearInterval(playbackInterval);
              playbackInterval = null;
            }
          };
        });
      };

      const cleanupMusic = () => {
        if (currentMusic) {
          try {
            if (currentMusic.isPlaying()) {
              currentMusic.getCurrentTime(currentTime => {
                musicPositionRef.current = currentTime;
                setMusicPosition(currentTime);
                setWasPlaying(true);
              });
            } else {
              setWasPlaying(false);
            }

            currentMusic.stop();
            currentMusic.release();
          } catch (error) {
            console.error('Error during music cleanup:', error);
          } finally {
            currentMusic = null;
            setMusicPlayer(null);
          }
        }
      };

      setupMusic();

      return () => {
        if (playbackInterval) {
          clearInterval(playbackInterval);
          playbackInterval = null;
        }
        cleanupMusic();
      };
    }, [reel, isAppActive, shouldPlayMusic])
  );

  // ✅ Pause video and music when screen loses focus (like my-reels)
  useEffect(() => {
    const onBlur = () => {
      console.log('🛑 [REEL_VIEW] Screen blurred - pausing video and music');

      // Pause video immediately
      if (videoPlayerRef.current) {
        try {
          videoPlayerRef.current.pause();
          setIsPause(true);
          console.log('✅ [REEL_VIEW] Video paused on blur');
        } catch (e) {
          console.error('❌ [REEL_VIEW] Error pausing video on blur:', e);
        }
      }

      // Stop music immediately
      if (musicPlayer) {
        try {
          if (musicPlayer.isPlaying()) {
            musicPlayer.getCurrentTime(currentTime => {
              musicPositionRef.current = currentTime;
              setMusicPosition(currentTime);
              setWasPlaying(true);
            });
          }
          musicPlayer.stop();
          musicPlayer.release();
          setMusicPlayer(null);
          console.log('✅ [REEL_VIEW] Music stopped and released on blur');
        } catch (e) {
          console.error('❌ [REEL_VIEW] Error stopping music on blur:', e);
          setMusicPlayer(null);
        }
      }
    };

    const unsubscribeBlur = navigation.addListener('blur', onBlur);

    return () => {
      unsubscribeBlur();
    };
  }, [navigation, musicPlayer]);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        setIsKeyboardVisible(true);
      }
    );

    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setIsKeyboardVisible(false);
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  return (
    <SafeAreaView className='flex-1' edges={[]}>
      {isLoading && <LoadingModal />}
      {renderItem()}
      {isSliderVisible && (
        <View className='absolute bottom-[-18px] left-5 right-5 z-50 h-[35px] justify-end mx-[-24px]'>
          <Slider
            minimumValue={0}
            maximumValue={duration}
            value={currentTime}
            onValueChange={value => {
              handlePressOutside();
              setIsPreviewVisible(true);
              setPreviewPosition(
                Math.min((value / duration) * SCREEN_WIDTH, SCREEN_WIDTH - 25)
              );
              if (previewRef.current) {
                previewRef.current.seek(value);
              }
            }}
            onSlidingComplete={value => {
              handleSeek(value);
              setTimeout(() => setIsPreviewVisible(false), 300);
            }}
            minimumTrackTintColor='white'
            maximumTrackTintColor='#21222e'
            thumbTintColor='transparent'
          />
        </View>
      )}
      {isPreviewVisible && isVideo && (
        <View
          style={{
            left: previewPosition - 42.5
          }}
          className='absolute bottom-3 w-[78px] h-[150px] z-50 rounded-lg overflow-hidden border border-blue-2'>
          <StyledVideo
            ref={previewRef}
            source={{
              uri: reel?.reel_images?.[0]?.images?.image_url
            }}
            resizeMode='cover'
            muted
            paused={!isPreviewVisible}
            className='w-full h-full'
          />
        </View>
      )}
      {!isPreviewVisible && (
        <View
          className={`z-50 absolute ${IS_IOS ? 'top-0' : 'top-1'
            } left-0 w-full bg-transparent`}>
          <SafeAreaView
            edges={['left', 'right', 'top']}
            className='flex-1 z-50 mx-[26px] mt-2'>
            <View className='flex-row items-center justify-between'>
              <IconButton
                onPress={handleBack}
                className='w-10 h-10 bg-black/30 backdrop-blur-sm rounded-full items-center justify-center'>
                <BackIcon width={20} height={20} color='#FFFFFF' />
              </IconButton>
              <IconButton
                onPress={() => {
                  handlePressOutside();
                  handleNavigateToAddReel();
                }}>
                <PlusIcon width={16} height={16} />
              </IconButton>
            </View>
          </SafeAreaView>
        </View>
      )}
      {isVisibleMenu && (
        <View className='absolute w-[264px] right-[69px] bottom-[24px]'>
          <SafeAreaView
            edges={['left', 'right', 'top']}
            className='flex-1 z-50'>
            <ReelsDropDown data={menuTypes} />
          </SafeAreaView>
        </View>
      )}
      <View
        className='absolute top-0 left-0 w-full h-full justify-end -z-50'
        onLayout={event => {
          const { height } = event.nativeEvent.layout;
          if (!IS_IOS && isKeyboardVisible) {
            return;
          }
          setHeight(height);
        }}
      />
      <ShareReels
        sheetRef={shareSheetRef as any}
        isOpen={isOpenShare}
        photoLink={reel?.reel_images[0]?.images.image_url || ''}
        reelId={reel?.reel_id as string}
        toggleShareReel={handleShareReelToggle}
      />
      <TaggedPeople
        sheetRef={taggedSheetRef as any}
        data={(reel && reel.people) || {}}
      />
      {/* Only render CustomComments when comments sheet has been opened at least once */}
      {hasCommentsBeenOpened && (
        <CustomComments
          sheetRef={commentsSheetRef as any}
          contentType="reel"
          contentId={reel?.reel_id as string}
          isSheetOpen={isOpenComments}
          highlightCommentId={commentId}
          allowComments
          photoReel={reel?.reel_images[0]?.images.image_url || ''}
          toggleShareReel={handleShareReelToggle}
          onSheetClose={() => {
            setIsOpenComments(false);
            setPendingReplyUser(null);
          }}
          onOpenComments={handleOpenSheetComments}
          initialReplyUser={pendingReplyUser}
          toggleCommentsReel={handleCommentsReelToggle}
        />
      )}
      <ReportActionSheet
        sheetRef={reportSheetRef as any}
        handleSendReport={handleSendReport}
      />
      {isVisibleDelete && (
        <CancelPollReel
          isOpen={isVisibleDelete}
          setIsOpen={() => setIsVisibleDelete(false)}
          handleDelete={() => handleDeleteReel(reel?.reel_id as string)}
          title='Do you want to delete this reel?'
          btnText='Delete'
        />
      )}
      <DownloadProgressModal 
        visible={isDownloading}
        progress={progress}
        fileName={currentFileName}
        thumbnailUrl={hookThumbnailUrl}
        onCancel={cancelDownload}
      />
    </SafeAreaView>
  );
}

export default ReelViewScreen;
