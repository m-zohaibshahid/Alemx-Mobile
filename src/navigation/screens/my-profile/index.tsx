import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';

import { View, StatusBar, TouchableOpacity, Text, ActivityIndicator, BackHandler, Dimensions, Modal, Pressable, Alert } from 'react-native';
import { launchCamera, launchImageLibrary, ImagePickerResponse } from 'react-native-image-picker';
import { requestCameraPermission } from 'lib/utils/camera';
import { requestStoragePermission } from 'lib/utils/permissions';
import { RESULTS, openSettings } from 'react-native-permissions';
import { editProfile, getProfile } from 'services/user';
import { IS_ANDROID } from 'lib/constants/platform';
import {
  SafeAreaView,
  useSafeAreaInsets
} from 'react-native-safe-area-context';
import { CommonActions } from '@react-navigation/native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { FlashList } from '@shopify/flash-list';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';
import ProfileScreenAvatar from 'components/profile-screen-avatar';
import IconButton from 'components/icon-button';
import Title from 'components/typography/title';
import SuccessModal from 'components/modals/success-modal';
import StyledFastImage from 'components/styled/fast-image';
import ProfilePosts from 'components/profile-posts';
import TextSecondary from 'components/typography/text-secondary';
import NoticeModal from 'components/NoticeModal';
import TextPrimary from 'components/typography/text-primary';
import LoadingModal from 'components/modals/loading';
import type { MyProfileStackScreenProps } from 'types/navigation';
import { performCompleteLogout, resetZustandStores } from 'lib/utils/logout';
import useUser from 'store/user';
import useToggle from 'hooks/useToggle';
import useUserPosts from 'services/posts/get-user-posts';
import useRefetchPhotosPosts from 'services/posts/get-photos-posts';
import useRefetchVideosPosts from 'services/posts/get-videos-posts';
import useRefetchMyReels from 'services/reels/get-my-reels';
import useMyStories from 'services/stories/get-my-stories';
import { useTransformMyStories, type MyStoriesData } from 'hooks/use-transform-my-stories';
import { useGetFinancialData } from 'services/user/get-financial-data';
import useReceivedStarUsers from 'services/user/get-received-star-users';
import { StoryGridItem } from 'components/stories-grid';
import { ReelGridItem } from 'components/reels-grid';
import ProfileQr from '../profile-qr';
import ProfileReferral from '../profile-referral';
import LinkIcon from 'assets/svgs/linkLight.svg';
// import ShareProfileIcon from 'assets/svgs/send.svg';
import ShareProfileIcon from 'assets/svgs/shareProfile.svg';
import ProfileIcon from 'assets/svgs/profileLight.svg';
import CHangeProfileIcon from "assets/svgs/changeCoverIcon.svg";
import BackIcon from 'assets/svgs/backArrowIcon.svg';
import DotsHorizontalIcon from 'assets/svgs/dots-horizontal.svg';
import { PostSkeleton, ProfileSkeleton } from '../home/skeletons';
import PostsIcon from 'assets/svgs/post-notification.svg';
import StoriesIcon from 'assets/svgs/audio-video.svg';
import ReelsIcon from 'assets/svgs/reelsIcon.svg';
import PopoverMenuModal, { type PopoverMenuItem } from 'components/popover-menu-modal';
import EditIcon from 'assets/svgs/reelEditIcon.svg';
import BookmarkIcon from 'assets/svgs/bookmark.svg';
import ArchiveIcon from 'assets/svgs/archive.svg';
import SettingsIcon from 'assets/svgs/settingIcon.svg';
import SupportIcon from 'assets/svgs/supportIcon.svg';
import StarIcon from 'assets/svgs/star.svg';
import DollarIcon from 'assets/svgs/dollarIcon.svg';
import PaidAttensionIcon from 'assets/svgs/paid_attention.svg';
import PaidContentIcon from 'assets/svgs/paidContentIcon.svg';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import Skeleton from 'components/skeleton';
import StarFullIcon from 'assets/svgs/star.svg';
function MyProfileScreen({
  navigation,
  route
}: MyProfileStackScreenProps<'Profile'>) {
  const PROFILE_TAB_BTNS = [
    {
      id: 0,
      text: 'Posts',
      icon: PostsIcon
    },
    {
      id: 2,
      text: 'Stories',
      icon: StoriesIcon
    },
    {
      id: 3,
      text: 'Reels',
      icon: ReelsIcon
    }
  ];
  const { top } = useSafeAreaInsets();
  const user = useUser(state => state.user);
  const [selectedTabId, setSelectedTabId] = useState(PROFILE_TAB_BTNS[0]?.id!);

  // Fetch financial data for user
  const { data: userFinancialData, isLoading: isFinancialDataLoading } = useGetFinancialData(user?.user_id);

  // Fetch received stars data
  const { data: receivedStarData } = useReceivedStarUsers();

  const sheetProfileRef = useRef<BottomSheetModal>(null);
  const sheetReferralRef = useRef<BottomSheetModal>(null);
  const {
    data: userPostData,
    isLoading: isLoadingUserPost,
    fetchNextPage,
    hasNextPage: hasNextPageUserPosts,
    isFetchingNextPage: isFetchingNextPageUserPosts,
    refetchUserPosts
  } = useUserPosts();
  const {
    data: photosPostData,
    isLoading: isLoadingPhotosPost,
    fetchNextPage: fetchNextPagePhotos,
    hasNextPage: hasNextPagePhotos,
    isFetchingNextPage: isFetchingNextPagePhotos,
    refetchPhotosPosts
  } = useRefetchPhotosPosts(selectedTabId, PROFILE_TAB_BTNS);
  const {
    data: videosPostData,
    isLoading: isLoadingVideosPost,
    fetchNextPage: fetchNextPageVideos,
    hasNextPage: hasNextPageVideos,
    isFetchingNextPage: isFetchingNextPageVideos,
    refetchVideosPosts
  } = useRefetchVideosPosts(selectedTabId, PROFILE_TAB_BTNS);
  const {
    data: myReelsData,
    isLoading: isLoadingMyReels,
    fetchNextPage: fetchNextPageMyReels,
    hasNextPage: hasNextPageMyReels,
    isFetchingNextPage: isFetchingNextPageMyReels,
    refetchMyReels
  } = useRefetchMyReels();
  const {
    data: myStoriesData,
    isLoading: isLoadingMyStories,
    fetchNextPage: fetchNextPageMyStories,
    hasNextPage: hasNextPageMyStories,
    isFetchingNextPage: isFetchingNextPageMyStories,
    error: storiesError
  } = useMyStories();
  const [posts, setPosts] = useState<any[]>([]);
  const [photosPosts, setPhotosPosts] = useState<any[]>([]);
  const [photosVideos, setPhotosVideos] = useState<any[]>([]);
  const [myReels, setMyReels] = useState<any[]>([]);
  const [myStories, setMyStories] = useState<MyStoriesData[]>([]);
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const setUser = useUser(state => state.setUser);
  const [sheetType, setSheetType] = useState<'delete' | 'logout' | null>(null);
  const [isPending, toggleIsPending] = useToggle(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const menuButtonRef = useRef<View>(null);
  const [menuButtonLayout, setMenuButtonLayout] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [isShareMenuVisible, setIsShareMenuVisible] = useState(false);
  const shareButtonRef = useRef<View>(null);
  const [shareButtonLayout, setShareButtonLayout] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [showImagePickerModal, setShowImagePickerModal] = useState(false);
  const [tempWallpaper, setTempWallpaper] = useState<any>(null);
  const [isUpdatingWallpaper, setIsUpdatingWallpaper] = useState(false);
  const { showSuccess, showError } = useAppToast();

  const handleSendMenuPress = useCallback(() => {
    // Measure share button position for popover anchor
    shareButtonRef.current?.measure((x, y, width, height, pageX, pageY) => {
      setShareButtonLayout({ x: pageX, y: pageY, width, height });
      setIsShareMenuVisible(true);
    });
  }, []);

  const handleControllersPress = useCallback(() => {
    setIsMenuVisible(true);
  }, []);

  const handleCloseMenu = useCallback(() => {
    setIsMenuVisible(false);
  }, []);

  const handleCloseShareMenu = useCallback(() => {
    setIsShareMenuVisible(false);
  }, []);

  // Menu items configuration - Professional implementation
  const menuItems: PopoverMenuItem[] = useMemo(() => [
    {
      icon: <EditIcon color='rgba(255, 255, 255, 1)' width={20} height={20} />,
      text: 'Edit Profile',
      textColor: '#FFFFFF',
      onPress: () => {
        navigation.navigate('EditProfile');
      }
    },
    {
      icon: <CHangeProfileIcon width={20} height={20} />,
      text: 'Change cover',
      textColor: '#FFFFFF',
      onPress: () => {
        setShowImagePickerModal(true);
      }
    },
    {
      icon: <BookmarkIcon color='rgba(255, 255, 255, 1)' width={20} height={20} />,
      text: 'Bookmarks',
      textColor: '#FFFFFF',
      onPress: () => {
        (navigation as any).navigate('Bookmarks');
      }
    },
    {
      icon: <ArchiveIcon color='rgba(255, 255, 255, 1)' width={20} height={20} />,
      text: 'Archive',
      textColor: '#FFFFFF',
      onPress: () => {
        (navigation as any).navigate('Archive');
      }
    },
    {
      icon: <PaidAttensionIcon color='rgba(255, 255, 255, 1)' width={20} height={20} />,
      text: 'Paid attention',
      textColor: '#FFFFFF',
      // onPress: () => {
      //   navigation.navigate('PaidAttention');
      // }
      onPress: () => {
        showSuccess('Coming soon. We are working on it...');
      }
    },
    {
      icon: <PaidContentIcon color='rgba(255, 255, 255, 1)' width={20} height={20} />,
      text: 'Paid content',
      textColor: '#FFFFFF',
      onPress: () => {
        showSuccess('Coming soon. We are working on it...');
      }
    },
    {
      icon: <DollarIcon color='rgba(255, 255, 255, 1)' width={20} height={20} />,
      text: 'Paid calls',
      textColor: '#FFFFFF',
      onPress: () => {
        showSuccess('Coming soon. We are working on it...');
      }
    },
    {
      icon: <StarIcon color='rgba(255, 255, 255, 1)' width={20} height={20} />,
      text: 'My Stars',
      textColor: '#FFFFFF',
      onPress: () => {
        navigation.navigate('MyStarsScreen', {});
      }
    },
    {
      icon: <SettingsIcon color='rgba(255, 255, 255, 1)' width={20} height={20} />,
      text: 'Settings',
      textColor: '#FFFFFF',
      onPress: () => {
        navigation.navigate('myProfileSettings');
      }
    },
    {
      icon: <SupportIcon color='rgba(255, 255, 255, 1)' width={20} height={20} />,
      text: 'Support',
      textColor: '#FFFFFF',
      onPress: () => {
        navigation.navigate('ContactForm');
      }
    }
  ], [navigation]);

  const handleSendMenuDismiss = useCallback(() => {
    setIsShareMenuVisible(false);
  }, []);

  const loadMoreUsers = useCallback(() => {
    console.log('[MyProfile] loadMoreUsers called - hasNextPage:', hasNextPageUserPosts, 'isFetchingNextPage:', isFetchingNextPageUserPosts);
    if (hasNextPageUserPosts && !isFetchingNextPageUserPosts) {
      console.log('[MyProfile] Fetching next page...');
      fetchNextPage();
    } else {
      console.log('[MyProfile] Cannot load more - hasNextPage:', hasNextPageUserPosts, 'isFetchingNextPage:', isFetchingNextPageUserPosts);
    }
  }, [hasNextPageUserPosts, isFetchingNextPageUserPosts, fetchNextPage]);

  const loadMorePhotos = useCallback(() => {
    if (hasNextPagePhotos && !isFetchingNextPagePhotos) {
      fetchNextPagePhotos();
    }
  }, [hasNextPagePhotos, isFetchingNextPagePhotos, fetchNextPagePhotos]);

  const loadMoreVideos = useCallback(() => {
    if (hasNextPageVideos && !isFetchingNextPageVideos) {
      fetchNextPageVideos();
    }
  }, [hasNextPageVideos, isFetchingNextPageVideos, fetchNextPageVideos]);

  const loadMoreMyReels = useCallback(() => {
    if (hasNextPageMyReels && !isFetchingNextPageMyReels) {
      fetchNextPageMyReels();
    }
  }, [hasNextPageMyReels, isFetchingNextPageMyReels, fetchNextPageMyReels]);

  const loadMoreMyStories = useCallback(() => {
    if (hasNextPageMyStories && !isFetchingNextPageMyStories) {
      fetchNextPageMyStories();
    }
  }, [hasNextPageMyStories, isFetchingNextPageMyStories, fetchNextPageMyStories]);

  const [successModalVisible, toggleSuccessModalVisible] = useToggle(false);

  const referralBtns: MenuSheetButtonProps[] = [
    {
      icon: <LinkIcon />,
      text: 'Send referral link',
      onPress: () => {
        sheetReferralRef.current?.present();
        handleSendMenuDismiss();
      }
    },
    {
      icon: <ProfileIcon />,
      text: 'Send profile link',
      onPress: () => {
        sheetProfileRef.current?.present();
        handleSendMenuDismiss();
      }
    }
  ];

  // Convert referralBtns to PopoverMenuItem format for top menu
  const shareMenuItems: PopoverMenuItem[] = useMemo(() => [

    {
      icon: <ProfileIcon color='rgba(255, 255, 255, 1)' width={20} height={20} />,
      text: 'Share profile',
      textColor: '#FFFFFF',
      onPress: () => {
        setIsShareMenuVisible(false);
        sheetProfileRef.current?.present();
      }
    },
    {
      icon: <LinkIcon color='rgba(255, 255, 255, 1)' width={20} height={20} />,
      text: 'Send referral code',
      textColor: '#FFFFFF',
      onPress: () => {
        setIsShareMenuVisible(false);
        sheetReferralRef.current?.present();
      }
    },
  ], []);


  function handleCloseNotice() {
    return new Promise(resolve => {
      setIsVisibleNotice(false);

      setTimeout(resolve, 300);
    });
  }

  async function handleConfirm() {
    toggleIsPending();

    try {
      await handleCloseNotice();

      // Handle delete account separately
      if (sheetType === 'delete') {
        // TODO: Implement delete account flow
        console.log('Delete account not implemented in profile screen');
        toggleIsPending();
        return;
      }

      // Perform comprehensive logout
      const { success, errors } = await performCompleteLogout();

      if (errors.length > 0) {
        console.log('⚠️ Logout completed with some errors:', errors);
      }

      // Clear user state from Zustand store
      setUser(null);

      // Reset all Zustand stores
      resetZustandStores();

      // Navigate to auth stack
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'AuthStack' }],
        })
      );

      console.log('✅ Logout completed successfully');

    } catch (error) {
      console.error('❌ Logout error:', error);
      showError('Logout failed. Please try again.');
    } finally {
      toggleIsPending();
    }
  }

  function handleNavigatePress(
    route: 'EditProfile' | 'MyFollowings' | 'MyFollowers' | 'Contact'
  ) {
    if (route === 'Contact') {
      navigation.navigate('ContactForm');
    } else {
      navigation.navigate(route);
    }
  }

  function handleSeePhoto() {
    navigation.navigate('ImageGallery', {
      images: [user?.profile_photo!]
    });
  }

  const handleBackToHome = useCallback(() => {
    try {
      console.log('[MyProfile] handleBackToHome - Resetting to BottomTabs');
      // Get parent navigator (RootStack) to navigate properly
      const parent = navigation.getParent();

      if (parent) {
        // Use parent navigator to reset to BottomTabs
        (parent as any).dispatch(
          CommonActions.reset({
            index: 0,
            routes: [
              {
                name: 'BottomTabs',
                state: {
                  index: 0,
                  routes: [
                    {
                      name: 'HomeStack',
                      state: {
                        index: 0,
                        routes: [{ name: 'Home' }]
                      }
                    }
                  ]
                }
              }
            ]
          })
        );
      } else {
        // Fallback: use current navigation to reset
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [
              {
                name: 'BottomTabs' as never,
                state: {
                  index: 0,
                  routes: [
                    {
                      name: 'HomeStack' as never,
                      state: {
                        index: 0,
                        routes: [{ name: 'Home' as never }]
                      }
                    }
                  ]
                }
              }
            ]
          })
        );
      }
    } catch (error) {
      console.error('[MyProfile] Error in handleBackToHome:', error);
      // Last resort: try simple navigation
      try {
        const parent = navigation.getParent();
        if (parent) {
          (parent as any).navigate('BottomTabs');
        } else {
          navigation.navigate('BottomTabs' as never);
        }
      } catch (fallbackError) {
        console.error('[MyProfile] Fallback navigation also failed:', fallbackError);
      }
    }
  }, [navigation]);

  const handleBack = useCallback(() => {
    // Prevent multiple rapid presses
    if (isNavigating) {
      console.log('[MyProfile] Navigation already in progress, ignoring back press');
      return;
    }

    setIsNavigating(true);

    try {
      // Try to go back first - this should work if there's a previous screen
      if (navigation.canGoBack()) {
        console.log('[MyProfile] Can go back, calling goBack()');
        navigation.goBack();
        // Reset flag after navigation
        setTimeout(() => {
          setIsNavigating(false);
        }, 300);
        return;
      }

      console.log('[MyProfile] Cannot go back, navigating to BottomTabs');
      handleBackToHome();
    } catch (error) {
      console.error('[MyProfile] Navigation error in handleBack:', error);
      handleBackToHome();
    } finally {
      // Always reset navigation flag after a delay
      setTimeout(() => {
        setIsNavigating(false);
      }, 500);
    }
  }, [isNavigating, navigation, handleBackToHome]);

  const handleChooseCameraOrGallery = useCallback(async (type: 'camera' | 'gallery') => {
    setShowImagePickerModal(false);

    try {
      if (type === 'camera' && IS_ANDROID) {
        await requestCameraPermission();
      }

      if (type === 'gallery') {
        const permissionResult = await requestStoragePermission();
        if (permissionResult && permissionResult !== RESULTS.GRANTED) {
          if (permissionResult === RESULTS.BLOCKED) {
            Alert.alert(
              'Permission Required',
              'Photo library permission is blocked. Please enable it in Settings to select images.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: () => openSettings() }
              ]
            );
          } else {
            showError('Photo library permission is required to select images');
          }
          return;
        }
      }

      const launchFunc = type === 'camera' ? launchCamera : launchImageLibrary;

      const result = await launchFunc({
        mediaType: 'photo',
        presentationStyle: 'fullScreen',
        quality: 0.8,
        maxWidth: 1024,
        maxHeight: 1024
      });

      const firstFile = result?.assets?.[0];

      if (firstFile) {
        setTempWallpaper(firstFile);
      } else if (!result.didCancel) {
        showError('This file can not be selected');
      }

      if (result.errorCode) {
        showError('Camera can not be used in this device');
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image: ' + (error as Error).message);
    }
  }, []);

  const handleSaveWallpaper = useCallback(async () => {
    if (!tempWallpaper) return;

    setIsUpdatingWallpaper(true);
    try {
      const requestFormData = new FormData();

      const fileWithName = {
        ...tempWallpaper,
        name: tempWallpaper.fileName || 'wallpaper.jpg'
      };

      const dataPayload = {
        nickname: user?.nickname,
        username: user?.username,
      };

      requestFormData.append('wallpaper', fileWithName as any);
      requestFormData.append('data', JSON.stringify(dataPayload));

      console.log('🖼️ [PROFILE_COVER_UPDATE] Payload:', {
        endpoint: 'POST /user/edit-profile (with wallpaper)',
        data: dataPayload,
        file: {
          fileName: tempWallpaper.fileName || 'wallpaper.jpg',
          type: tempWallpaper.type,
          fileSize: tempWallpaper.fileSize,
          width: tempWallpaper.width,
          height: tempWallpaper.height,
          uri: tempWallpaper.uri?.substring?.(0, 60) + (tempWallpaper.uri && tempWallpaper.uri.length > 60 ? '...' : ''),
        },
      });

      const res = await editProfile(requestFormData);

      console.log('🖼️ [PROFILE_COVER_UPDATE] Response:', {
        fullResponse: JSON.stringify(res, null, 2),
        user: res?.user ? { ...res.user, wallpaper: res.user.wallpaper } : undefined,
        wallpaper_in_response: res?.user?.wallpaper,
      });

      if (res.user) {
        setTempWallpaper(null);
        const profileRes = await getProfile();
        if (profileRes?.success && profileRes?.data) {
          setUser(profileRes.data);
        }
        showSuccess('Wallpaper updated successfully');
      } else {
        showError('Failed to update wallpaper');
      }
    } catch (error: any) {
      console.error('🖼️ [PROFILE_COVER_UPDATE] Error:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
      });
      showError(error?.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setIsUpdatingWallpaper(false);
    }
  }, [tempWallpaper, setUser]);

  const handleCancelWallpaper = useCallback(() => {
    setTempWallpaper(null);
  }, []);

  // Handle hardware back button (Android)
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      console.log('[MyProfile] Hardware back button pressed');
      handleBack();
      return true; // Prevent default back behavior
    });

    return () => {
      backHandler.remove();
    };
  }, [handleBack]);

  useEffect(() => {
    if (route.params?.sentContactEmail) {
      toggleSuccessModalVisible();
    }
  }, [route.params]);

  useEffect(() => {
    setPosts(userPostData?.pages.flatMap(page => page.data.posts) || []);
  }, [userPostData]);

  useEffect(() => {
    setPhotosPosts(photosPostData?.pages.flatMap(page => page) || []);
  }, [photosPostData]);

  useEffect(() => {
    setPhotosVideos(videosPostData?.pages.flatMap(page => page) || []);
  }, [videosPostData]);

  useEffect(() => {
    setMyReels(myReelsData?.pages.flatMap(page => page.data) || []);
  }, [myReelsData]);

  // Transform stories data
  const transformedStories = useTransformMyStories({
    pages: myStoriesData?.pages,
    error: storiesError
  });

  useEffect(() => {
    setMyStories(transformedStories);
  }, [transformedStories]);

  const formatNumber = (num: number | null): string => {
    if (num === null) {
      return '0';
    }

    if (num >= 1000) {
      const formatted = (num / 1000).toFixed(1);
      return `${formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted
        }K`;
    }

    return num.toString();
  };

  // Format financial values with k, m symbols (e.g., 15500 -> $15.5k, 3500 -> $3.5k, 870 -> $870)
  const formatFinancialValue = useCallback((value?: string | number | null): string => {
    if (value === null || value === undefined) {
      return '$0';
    }

    const num = Number(value);
    if (!isFinite(num) || num === 0) {
      return '$0';
    }

    if (num >= 1000000) {
      // Millions
      const millions = num / 1000000;
      if (millions >= 10) {
        return `$${millions.toFixed(0)}m`;
      }
      return `$${millions.toFixed(1)}m`;
    } else if (num >= 1000) {
      // Thousands
      const thousands = num / 1000;
      if (thousands >= 10) {
        return `$${thousands.toFixed(0)}k`;
      }
      return `$${thousands.toFixed(1)}k`;
    } else {
      // Less than 1000, show as is (e.g., $870)
      return `$${Math.round(num)}`;
    }
  }, []);

  const allRefetch = () => {
    refetchUserPosts();
    refetchPhotosPosts();
    refetchVideosPosts();
    refetchMyReels();
  };

  const handleStoryPress = useCallback((storyId: string) => {
    console.log('👆 [MY_PROFILE] Story clicked:', { storyId, totalStories: myStories.length });

    // Find the clicked story
    const clickedStory = myStories.find(s => s.story.id === storyId);
    if (!clickedStory || !user?.user_id) {
      console.log('❌ [MY_PROFILE] Story not found or user missing');
      return;
    }

    // Find the index of clicked story within the user's stories
    const clickedStoryIndex = myStories.findIndex(s => s.story.id === storyId);
    if (clickedStoryIndex < 0) {
      console.log('❌ [MY_PROFILE] Story index not found');
      return;
    }

    console.log('✅ [MY_PROFILE] Navigating to PreviewStory:', {
      clickedStoryIndex,
      storyId,
      userId: user.user_id
    });

    // Format stories for PreviewStory screen
    // Each story in myStories becomes a separate story item
    // All stories belong to the same user, so we create one StoryUserGroup
    const storyUserGroup = {
      profile: {
        id: user.id || 0,
        user_id: user.user_id,
        username: user.username || '',
        nickname: user.nickname || '',
        profile_photo: user.profile_photo || null
      },
      stories: myStories.map((item, index) => {
        // Convert StoriesData to StoryItem format expected by PreviewStory
        const story = item.story;
        return {
          id: parseInt(story.id) || index,
          story_id: story.id,
          created: story.date ? story.date.toISOString() : new Date().toISOString(),
          story_images: story.content?.map((contentItem: any) => ({
            story_id: parseInt(story.id) || index,
            image_id: parseInt(contentItem.content?.id || `${index}-${contentItem.content?.id || 0}`) || 0,
            images: {
              id: parseInt(contentItem.content?.id || `${index}-${contentItem.content?.id || 0}`) || 0,
              is_paid: false,
              created: contentItem.created || new Date().toISOString(),
              updated: contentItem.created || new Date().toISOString(),
              image_url: contentItem.content?.uri || contentItem.content?.path || '',
              filters: {},
              payment_data: {},
              image_texts: contentItem.text ? contentItem.text.map((t: any, textIdx: number) => ({
                text_id: textIdx,
                image_id: parseInt(contentItem.content?.id || `${index}-${textIdx}`) || 0,
                id: textIdx,
                texts: {
                  text: t.text || '',
                  x_align: t.x || 0,
                  y_align: t.y || 0,
                  id: textIdx,
                  status: 'active'
                }
              })) : []
            }
          })) || [],
          story_musics: item.music ? (() => {
            // Format music URL with CDN prefix if needed
            let musicUrl = item.music.uri || '';
            if (musicUrl && !musicUrl.startsWith('http') && !musicUrl.startsWith('file://') && !musicUrl.startsWith('ph://') && !musicUrl.startsWith('assets-library://')) {
              const cleanUrl = musicUrl.startsWith('/') ? musicUrl.substring(1) : musicUrl;
              musicUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
            }
            return [{
              id: parseInt(item.music.id) || 0,
              music_url: musicUrl,
              created: new Date().toISOString(),
              status: 'active'
            }];
          })() : [],
          total_likes: story.totalLikes || 0,
          total_comments: story.totalComments || 0,
          is_liked: story.isLiked || false,
          location: story.location || null,
          allow_comments: story.allow_comments ?? true,
          view_count: (story as any).view_count || 0
        };
      })
    };

    // Navigate to PreviewStory screen
    // index is for USER index (always 0 since we only have one user)
    // storyIndex is the index of the clicked story within that user's stories
    (navigation as any).navigate('PreviewStory', {
      userId: user.user_id,
      profileIds: [user.user_id],
      data: [storyUserGroup],
      index: 0, // Always 0 since we only have one user (current user)
      storyIndex: clickedStoryIndex // Pass the clicked story index to start from that story
    });
  }, [myStories, user, navigation]);

  const handleReelPress = useCallback((reelId: string) => {
    (navigation as any).navigate('BottomTabs', {
      screen: 'ReelsStack',
      params: {
        screen: 'ReelView',
        params: {
          reelId,
          returnTo: 'MyProfile' // Pass return screen info
        }
      }
    });
  }, [navigation]);

  function renderHeaderItem() {
    return (
      <View>
        {isPending && <LoadingModal />}
        {tempWallpaper && (
          <View className='absolute top-0 left-0 right-0 z-[60] py-4 px-4 bg-black/60 flex-row items-center justify-between' style={{ paddingTop: top + 10 }}>
            <TouchableOpacity onPress={handleCancelWallpaper} disabled={isUpdatingWallpaper}>
              <Text className='text-white font-int-regular text-[13px]'>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSaveWallpaper} disabled={isUpdatingWallpaper}>
              {isUpdatingWallpaper ? (
                <ActivityIndicator size='small' color='#FFFFFF' />
              ) : (
                <Text className='text-white font-int-semibold text-[13px]'>Save changes</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
        <StyledFastImage
          className='w-full h-[198px] rounded-b-[32px]'
          source={
            tempWallpaper?.uri
              ? { uri: tempWallpaper.uri }
              : user?.wallpaper
                ? { uri: user?.wallpaper }
                : require('assets/images/default-wallpaper.webp')
          }
        />
        {/* Header Buttons - Pixel Perfect Design */}
        <View className='absolute top-12 left-4 z-50'>
          <IconButton
            onPress={handleBack}
            className='w-10 h-10 bg-black/30 backdrop-blur-sm rounded-full'>
            <BackIcon width={20} height={20} color='#FFFFFF' />
          </IconButton>
        </View>

        {/* Right Side Buttons - Horizontal Alignment */}
        <View className='absolute top-12 right-4 z-50 flex-row items-center gap-3'>
          <View ref={shareButtonRef}>
            <IconButton
              onPress={handleSendMenuPress}
              className='w-10 h-10 bg-black/30 backdrop-blur-sm rounded-full'>
              <ShareProfileIcon width={20} height={20} color='#FFFFFF' />
            </IconButton>
          </View>
          <IconButton
            onPress={handleControllersPress}
            className='w-10 h-10 bg-black/30 backdrop-blur-sm rounded-full'>
            <DotsHorizontalIcon width={20} height={20} color='#FFFFFF' />
          </IconButton>
        </View>
        <View className='mt-[-40px]'>
          <ProfileScreenAvatar
            category={user?.category!}
            onPress={handleSeePhoto}
            imageUrl={user?.profile_photo}
          />
          <View className='flex-row items-center justify-center mt-3'>
            <Text className='font-int-medium text-[24px] leading-[34px] text-white text-center'>
              {user?.username}
            </Text>
            {(receivedStarData?.count || 0) > 0 && (
              <TouchableOpacity
                onPress={() => navigation.navigate('MyStarsScreen', { activeTab: 'received', isIntro: false })}
                style={{
                  width: 60,
                  height: 24,
                  borderRadius: 17,
                  borderWidth: 1,
                  borderColor: 'rgba(246, 181, 30, 0.5)',
                  backgroundColor: 'rgba(246, 181, 30, 0.05)',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                  marginLeft: 8,
                }}
              >
                <StarFullIcon
                  color="rgba(246, 181, 30, 1)"
                  width={11.67}
                  height={11.67}
                />
                <Text
                  style={{
                    fontFamily: 'Inter',
                    fontWeight: '500',
                    fontSize: 13,
                    lineHeight: 18.2, // 140% of 13
                    textAlign: 'center',
                    color: 'rgba(246, 181, 30, 1)',
                  }}
                >
                  {formatNumber(receivedStarData?.count || 0)}
                </Text>
              </TouchableOpacity>
            )}
          </View>
          <Text className='font-int-regular text-[15px] leading-[21px] text-[#FFFFFFCC] text-center mb-1'>
            @{user?.nickname}
          </Text>
          {user?.description && (
            <Text className='font-int-regular text-xs text-center text-gray-5 mt-1'>
              {user?.description}
            </Text>
          )}

          {/* Financial Metrics Section ) */}
          <View className='mx-4 flex-row items-center justify-between mt-8 px-2'>
            <View className='flex-1 items-center'>
              <Text className='font-int-regular text-[11px] text-[#FFFFFF99] mb-[4px]'>
                All time profit
              </Text>
              {isFinancialDataLoading ? (
                <Skeleton width={60} height={22} borderRadius={6} />
              ) : (
                <Text className='font-int-bold text-[18px] text-white leading-6'>
                  {formatFinancialValue(userFinancialData?.all_time_profit)}
                </Text>
              )}
            </View>
            <View className='flex-1 items-center'>
              <Text className='font-int-regular text-[11px] text-[#FFFFFF99] mb-[4px]'>
                Balance
              </Text>
              {isFinancialDataLoading ? (
                <Skeleton width={60} height={22} borderRadius={6} />
              ) : (
                <Text className='font-int-bold text-[18px] text-white leading-6'>
                  {formatFinancialValue(userFinancialData?.balance_usd)}
                </Text>
              )}
            </View>
            <View className='flex-1 items-center'>
              <Text className='font-int-regular text-[11px] text-[#FFFFFF99] mb-[4px]'>
                Monthly earnings
              </Text>
              {isFinancialDataLoading ? (
                <Skeleton width={60} height={22} borderRadius={6} />
              ) : (
                <Text className='font-int-bold text-[18px] text-white leading-6'>
                  {formatFinancialValue(userFinancialData?.monthly_earning)}
                </Text>
              )}
            </View>
          </View>

          {/* Social Stats Section - Pixel Perfect Design (Image Based) */}
          <View className='mx-5 px-1 py-4 bg-[#1C1D31] rounded-[25px] flex-row items-center justify-between mt-4 border border-[#FFFFFF0D]'>
            <TouchableOpacity
              className='flex-1 items-center'
              onPress={() => setSelectedTabId(PROFILE_TAB_BTNS[0]?.id!)}
            >
              <Text className='font-int-bold text-[17px] text-white leading-6'>
                {user?.total_posts || 0}
              </Text>
              <Text className='font-int-regular text-[11px] text-[#FFFFFF99] mt-[2px]'>
                Posts
              </Text>
            </TouchableOpacity>
            <View className='h-8 w-[1px] bg-[#FFFFFF1A]' />
            <TouchableOpacity
              className='flex-1 items-center'
              onPress={() => handleNavigatePress('MyFollowers')}>
              <Text className='font-int-bold text-[17px] text-white leading-6'>
                {formatNumber(user?.followers as number)}
              </Text>
              <Text className='font-int-regular text-[11px] text-[#FFFFFF99] mt-[2px]'>
                Followers
              </Text>
            </TouchableOpacity>
            <View className='h-8 w-[1px] bg-[#FFFFFF1A]' />
            <TouchableOpacity
              className='flex-1 items-center'
              onPress={() => handleNavigatePress('MyFollowings')}>
              <Text className='font-int-bold text-[17px] text-white leading-6'>
                {formatNumber(user?.followings as number)}
              </Text>
              <Text className='font-int-regular text-[11px] text-[#FFFFFF99] mt-[2px]'>
                Following
              </Text>
            </TouchableOpacity>
            <View className='h-8 w-[1px] bg-[#FFFFFF1A]' />
            <View className='flex-1 items-center'>
              <Text className='font-int-bold text-[17px] text-white leading-6'>
                {user?.total_likes || 0}
              </Text>
              <Text className='font-int-regular text-[11px] text-[#FFFFFF99] mt-[2px]'>
                Likes
              </Text>
            </View>
          </View>

          {/* Tab Navigation - Pixel Perfect Design (Image Based) */}
          <View className='flex-row items-center gap-3 mx-6 py-2 mt-4 mb-2'>
            {PROFILE_TAB_BTNS.map(tab => {
              const Icon = tab.icon;
              const isActive = tab.id === selectedTabId;
              return (
                <TouchableOpacity
                  key={tab.id}
                  className={`flex flex-row gap-2 px-4 h-10 justify-center items-center rounded-xl ${isActive ? 'bg-[#1C1D31]' : 'bg-transparent'}`}
                  onPress={() => setSelectedTabId(tab.id)}>
                  {Icon ? <Icon width={16} height={16} color={isActive ? '#FFFFFF' : '#FFFFFF4D'} /> : null}
                  <Text
                    className={`text-[15px] font-int-medium ${isActive ? 'text-white' : 'text-[#FFFFFF4D]'}`}>
                    {tab.text}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    );
  }

  const tabData = [
    {
      id: PROFILE_TAB_BTNS[0]?.id, // Posts (id: 0)
      data: posts,
      loadMore: loadMoreUsers,
      refetch: refetchUserPosts,
      isLoading: isLoadingUserPost,
      isFetchingNextPage: isFetchingNextPageUserPosts,
      hasNextPage: hasNextPageUserPosts
    },
    {
      id: PROFILE_TAB_BTNS[1]?.id, // Stories (id: 2) - shows stories grid
      data: [],
      loadMore: () => { },
      refetch: () => { },
      isLoading: false,
      isFetchingNextPage: false,
      hasNextPage: false
    },
    {
      id: PROFILE_TAB_BTNS[2]?.id, // Reels (id: 3)
      data: myReels,
      loadMore: loadMoreMyReels,
      refetch: refetchMyReels,
      isLoading: isLoadingMyReels,
      isFetchingNextPage: isFetchingNextPageMyReels,
      hasNextPage: hasNextPageMyReels
    }
  ];

  const { data, loadMore, refetch, isLoading, isFetchingNextPage, hasNextPage } = tabData.find(
    tab => tab.id === selectedTabId
  ) || {
    data: [],
    loadMore: () => { },
    refetch: () => { },
    isLoading: false,
    isFetchingNextPage: false,
    hasNextPage: false
  };

  async function handleRefetchUser() {
    const res = await getProfile();

    if (res.success && res.data) {
      setUser(res.data);
    }
  }

  const handleLike = useCallback(
    (postId: number) => {
      if (selectedTabId === 0) {
        const updatedPosts = posts.map(post =>
          post.id === postId
            ? {
              ...post,
              is_liked: !post.is_liked,
              total_likes: post.is_liked
                ? post.total_likes - 1
                : post.total_likes + 1
            }
            : post
        );
        setPosts(updatedPosts);
      }
      if (selectedTabId === 2) {
        const updatedPosts = photosPosts.map(post =>
          post.id === postId
            ? {
              ...post,
              is_liked: !post.is_liked,
              total_likes: post.is_liked
                ? post.total_likes - 1
                : post.total_likes + 1
            }
            : post
        );
        setPhotosPosts(updatedPosts);
      }
      if (selectedTabId === 3) {
        const updatedPosts = photosVideos.map(post =>
          post.id === postId
            ? {
              ...post,
              is_liked: !post.is_liked,
              total_likes: post.is_liked
                ? post.total_likes - 1
                : post.total_likes + 1
            }
            : post
        );
        setPhotosVideos(updatedPosts);
      }
    },
    [posts, photosPosts, photosVideos, selectedTabId]
  );

  const handleComents = useCallback(
    (postId: number, delta: number = 1) => {
      if (selectedTabId === 0) {
        setPosts(prevPosts => prevPosts.map(post =>
          post.id === postId
            ? {
              ...post,
              total_comments: Math.max(0, (post.total_comments || 0) + delta)
            }
            : post
        ));
      }
      if (selectedTabId === 2) {
        setPhotosPosts(prevPosts => prevPosts.map(post =>
          post.id === postId
            ? {
              ...post,
              total_comments: Math.max(0, (post.total_comments || 0) + delta)
            }
            : post
        ));
      }
      if (selectedTabId === 3) {
        setPhotosVideos(prevPosts => prevPosts.map(post =>
          post.id === postId
            ? {
              ...post,
              total_comments: Math.max(0, (post.total_comments || 0) + delta)
            }
            : post
        ));
      }
    },
    [selectedTabId]
  );

  const handleRepost = useCallback(
    (postId: number) => {
      if (selectedTabId === 0) {
        const updatedPosts = posts.map(post =>
          post.id === postId
            ? {
              ...post,
              total_reposts: post.total_reposts + 1
            }
            : post
        );
        setPosts(updatedPosts);
      }
      if (selectedTabId === 2) {
        const updatedPosts = photosPosts.map(post =>
          post.id === postId
            ? {
              ...post,
              total_reposts: post.total_reposts + 1
            }
            : post
        );
        setPhotosPosts(updatedPosts);
      }
      if (selectedTabId === 3) {
        const updatedPosts = photosVideos.map(post =>
          post.id === postId
            ? {
              ...post,
              total_reposts: post.total_reposts + 1
            }
            : post
        );
        setPhotosVideos(updatedPosts);
      }
    },
    [posts, photosPosts, photosVideos, selectedTabId]
  );

  // Viewability detection for video pause/play
  const [visiblePostIds, setVisiblePostIds] = useState<Set<number>>(new Set());
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 70, // ✅ Increased to 70% - video only plays when post is mostly visible (middle of screen)
    minimumViewTime: 200, // ✅ Increased minimum view time for better detection
    waitForInteraction: false,
  }).current;

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: Array<{ item: any; key: string }> }) => {
      const newVisibleIds = new Set<number>();
      viewableItems.forEach(({ item }) => {
        if (item && item.id != null && !item.isSkeleton) {
          newVisibleIds.add(item.id);
        }
      });
      setVisiblePostIds(newVisibleIds);
    },
    []
  );

  const viewabilityConfigCallbackPairs = useRef([
    { viewabilityConfig, onViewableItemsChanged }
  ]).current;

  const memoizedFlashList = useMemo(
    () => (
      <FlashList
        data={isLoading && data.length === 0 ? Array.from({ length: 3 }, (_, i) => ({ id: `skeleton-${i}`, isSkeleton: true })) : data}
        keyExtractor={(item, index) => item?.isSkeleton ? `skeleton-${item.id}` : index.toString()}
        renderItem={({ item }) => (
          <View className='px-4'>
            {item?.isSkeleton ? (
              <PostSkeleton />
            ) : (
              <ProfilePosts
                item={item}
                toggleFeedLike={handleLike}
                toggleFeedComents={handleComents}
                toggleFeedRepost={handleRepost}
                refetchPosts={allRefetch}
                isInView={visiblePostIds.has(item?.id)}
              />
            )}
          </View>
        )}
        ListHeaderComponent={
          <View>
            {renderHeaderItem()}
            {!isLoading && data.length === 0 && (
              <TextSecondary className='text-center flex-1 mt-2'>
                No results found
              </TextSecondary>
            )}
          </View>
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <View className='py-4 items-center justify-center'>
              <ActivityIndicator size='small' color='#ffffff' />
            </View>
          ) : (
            <View />
          )
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{
          itemVisiblePercentThreshold: 1,
          minimumViewTime: 1500,
        }}
        viewabilityConfigCallbackPairs={viewabilityConfigCallbackPairs}
        onRefresh={() => {
          refetch();
          handleRefetchUser();
        }}
        refreshing={isLoading && data.length > 0}
        estimatedItemSize={750}
        drawDistance={5000}
        removeClippedSubviews={false}
        windowSize={10}
        showsVerticalScrollIndicator={false}
      />
    ),
    [
      data,
      isLoading,
      isFetchingNextPage,
      handleLike,
      handleComents,
      handleRepost,
      allRefetch,
      loadMore,
      refetch,
      handleRefetchUser,
      renderHeaderItem,
      visiblePostIds,
      onViewableItemsChanged,
      viewabilityConfig,
      viewabilityConfigCallbackPairs
    ]
  );

  // Calculate CARD_WIDTH for grid layout (same for reels and stories)
  const CARD_WIDTH = useMemo(() => (Dimensions.get('window').width - 48) / 2, []);

  // Render Reels Grid when Reels tab is selected - using FlashList like Posts
  const memoizedReelsList = useMemo(() => {
    if (selectedTabId !== PROFILE_TAB_BTNS[2]?.id) return null;

    return (
      <FlashList
        data={isLoadingMyReels && myReels.length === 0 ? Array.from({ length: 4 }, (_, i) => ({ id: `skeleton-${i}`, isSkeleton: true })) : myReels}
        numColumns={2}
        keyExtractor={(item, index) => item?.isSkeleton ? `skeleton-${item.id}` : item.reel_id || `reel-${index}`}
        renderItem={({ item }) => {
          if (item?.isSkeleton) {
            return (
              <View style={{ width: CARD_WIDTH, margin: 8 }}>
                <View className='w-full rounded-xl bg-gray-800' style={{ height: CARD_WIDTH * 1.5 }}>
                  <ActivityIndicator size='small' color='#FFFFFF' style={{ flex: 1 }} />
                </View>
              </View>
            );
          }
          return (
            <ReelGridItem
              item={item}
              onReelPress={handleReelPress}
              showRemoveButton={false}
            />
          );
        }}
        ListHeaderComponent={
          <View>
            {renderHeaderItem()}
            {!isLoadingMyReels && myReels.length === 0 && (
              <TextSecondary className='text-center flex-1 mt-2'>
                No reels found
              </TextSecondary>
            )}
          </View>
        }
        ListFooterComponent={
          isFetchingNextPageMyReels ? (
            <View className='py-4 items-center justify-center'>
              <ActivityIndicator size='small' color='#ffffff' />
            </View>
          ) : (
            <View />
          )
        }
        onEndReached={loadMoreMyReels}
        onEndReachedThreshold={0.3}
        onRefresh={() => {
          refetchMyReels();
          handleRefetchUser();
        }}
        refreshing={isLoadingMyReels && myReels.length > 0}
        showsVerticalScrollIndicator={false}
      />
    );
  }, [
    selectedTabId,
    myReels,
    isLoadingMyReels,
    isFetchingNextPageMyReels,
    handleReelPress,
    loadMoreMyReels,
    refetchMyReels,
    handleRefetchUser,
    renderHeaderItem,
    CARD_WIDTH
  ]);

  // Render Stories Grid when Stories tab is selected - using FlashList like Reels
  const memoizedStoriesList = useMemo(() => {
    if (selectedTabId !== PROFILE_TAB_BTNS[1]?.id) return null;

    // Transform stories to StoriesData format
    const storiesData = myStories.map(item => item.story);

    // Create skeleton data with proper type
    const skeletonData: any[] = isLoadingMyStories && storiesData.length === 0
      ? Array.from({ length: 4 }, (_, i) => ({ id: `skeleton-${i}`, isSkeleton: true }))
      : [];

    const displayData = isLoadingMyStories && storiesData.length === 0 ? skeletonData : storiesData;

    return (
      <FlashList
        data={displayData}
        numColumns={2}
        keyExtractor={(item: any, index) => item?.isSkeleton ? `skeleton-${item.id}` : item.id || `story-${index}`}
        renderItem={({ item }: { item: any }) => {
          if (item?.isSkeleton) {
            return (
              <View style={{ width: CARD_WIDTH, margin: 8 }}>
                <View className='w-full rounded-xl bg-gray-800' style={{ height: CARD_WIDTH * 1.5 }}>
                  <ActivityIndicator size='small' color='#FFFFFF' style={{ flex: 1 }} />
                </View>
              </View>
            );
          }
          return (
            <StoryGridItem
              item={item}
              onStoryPress={handleStoryPress}
              showRemoveButton={false}
            />
          );
        }}
        ListHeaderComponent={
          <View>
            {renderHeaderItem()}
            {!isLoadingMyStories && storiesData.length === 0 && (
              <TextSecondary className='text-center flex-1 mt-2'>
                No stories found
              </TextSecondary>
            )}
          </View>
        }
        ListFooterComponent={
          isFetchingNextPageMyStories ? (
            <View className='py-4 items-center justify-center'>
              <ActivityIndicator size='small' color='#ffffff' />
            </View>
          ) : (
            <View />
          )
        }
        onEndReached={loadMoreMyStories}
        onEndReachedThreshold={0.3}
        onRefresh={() => {
          // Refetch stories
          handleRefetchUser();
        }}
        refreshing={isLoadingMyStories && storiesData.length > 0}
        showsVerticalScrollIndicator={false}
      />
    );
  }, [
    selectedTabId,
    myStories,
    isLoadingMyStories,
    isFetchingNextPageMyStories,
    handleStoryPress,
    loadMoreMyStories,
    handleRefetchUser,
    renderHeaderItem,
    CARD_WIDTH
  ]);

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <StatusBar translucent backgroundColor='transparent' />
      {!user ? (
        <ProfileSkeleton />
      ) : selectedTabId === PROFILE_TAB_BTNS[2]?.id
        ? memoizedReelsList
        : selectedTabId === PROFILE_TAB_BTNS[1]?.id
          ? memoizedStoriesList
          : memoizedFlashList}
      {/* <SuccessModal
        isVisible={successModalVisible}
        onClose={toggleSuccessModalVisible}
        message='Message successfully sent'
      /> */}
      <ProfileQr sheetRef={sheetProfileRef as any} />
      <ProfileReferral sheetRef={sheetReferralRef as any} />

      {/* Share Menu - PopoverMenuModal at top */}
      <PopoverMenuModal
        visible={isShareMenuVisible}
        onClose={handleCloseShareMenu}
        items={shareMenuItems}
        minWidth={240}
        anchor={
          shareButtonLayout
            ? {
              top: shareButtonLayout.y + shareButtonLayout.height + 8, // Position below the button
              right: Dimensions.get('window').width - shareButtonLayout.x - shareButtonLayout.width
            }
            : { top: 60, right: 16 }
        }
        backgroundColor='#2F3142E5'
      />
      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title={
          sheetType === 'delete'
            ? 'You are going to delete your account. Are you sure?'
            : 'You are logging out. Are you sure?'
        }
        btnText={sheetType === 'delete' ? 'DELETE' : 'LOGOUT'}
        handleBtnClick={handleConfirm}
        type='bad'
      />

      {/* Profile Menu - PopoverMenuModal */}
      <PopoverMenuModal
        visible={isMenuVisible}
        onClose={handleCloseMenu}
        items={menuItems}
        minWidth={240}
        anchor={
          menuButtonLayout
            ? {
              top: menuButtonLayout.y,
              right: Dimensions.get('window').width - menuButtonLayout.x - menuButtonLayout.width
            }
            : { top: 60, right: 16 }
        }
        backgroundColor='#2F3142E5'
      />
      {/* Image Picker Modal */}
      <Modal
        visible={showImagePickerModal}
        transparent={true}
        animationType='fade'
        onRequestClose={() => setShowImagePickerModal(false)}
        statusBarTranslucent={IS_ANDROID}>
        <Pressable
          className='flex-1 bg-black/50 items-center justify-center'
          onPress={() => setShowImagePickerModal(false)}
        >
          <View className='bg-gray-800 rounded-xl w-64 overflow-hidden'>
            <TouchableOpacity
              onPress={() => handleChooseCameraOrGallery('camera')}
              className='py-5 px-4 border-b border-gray-600'
            >
              <TextPrimary className='text-white text-center font-int-medium'>Take a photo</TextPrimary>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleChooseCameraOrGallery('gallery')}
              className='py-5 px-4 border-b border-gray-600'
            >
              <TextPrimary className='text-white text-center font-int-medium'>Choose from gallery</TextPrimary>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setShowImagePickerModal(false)}
              className='py-5 px-4'
            >
              <TextPrimary className='text-white text-center font-int-semibold'>Cancel</TextPrimary>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

export default MyProfileScreen;