import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  StatusBar,
  BackHandler,
  Dimensions,
} from 'react-native';
import { isVideo } from 'lib/utils/is-video';
import {
  SafeAreaView,
} from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import useUser from 'store/user';
import ShareLinks from 'components/shareLinks';
import NoticeModal from 'components/NoticeModal';
import ProfilePosts from 'components/profile-posts';
import useUserPosts from 'services/posts/get-user-posts';
import MenuSheetButton from 'components/menu-sheet-button';
import MenuSheet from 'components/bottom-sheets/menu-sheet';
import useProfileById from 'services/user/use-profile-by-id';
import useResolveQrShareCode from 'services/user/resolve-qr-share-code';
import TextPrimary from 'components/typography/text-primary';
import useReferralLink from 'services/user/use-referral-link';
import TextSecondary from 'components/typography/text-secondary';
import useRefetchPhotosPosts from 'services/posts/get-photos-posts';
import useRefetchVideosPosts from 'services/posts/get-videos-posts';
import useRefetchPublicUserStories from 'services/stories/get-public-user-stories';
import useRefetchPublicUserReels from 'services/reels/get-public-user-reels';
import { PROFILE_TAB_BUTTONS } from 'lib/constants/profile-tab-buttons';
import type { PublicProfileStackScreenProps } from 'types/navigation';
import { getSettingsMessageByUserId } from 'services/user';
import { useGetFinancialData } from 'services/user/get-financial-data';
import { UserCategory } from 'types/common/UserCategorization';
import PopoverMenuModal from 'components/popover-menu-modal';
import ActionSheetScroll from 'components/bottom-sheets/action-sheet-scroll';
import { PostSkeleton, ProfileSkeleton } from '../home/skeletons';
import { ActivityIndicator } from 'react-native';
import type { StoriesData, StoryMusic } from 'navigation/screens/add-story';
import { StoryGridItem } from 'components/stories-grid';
import { ReelGridItem } from 'components/reels-grid';
import ProfileHeaderContainer from './components/ProfileHeaderContainer';
import { useProfileActions } from './hooks/useProfileActions';
import { useProfileNavigation } from './hooks/useProfileNavigation';
import { useBlockUser } from './hooks/useBlockUser';
import { useMessageText } from './hooks/useMessageText';
import { usePostInteractions } from './hooks/usePostInteractions';
import { BottomModalRef } from 'components/posts-donates/BottomModal';
import DonateModal from 'components/posts-donates/DonateModal';

/** QR share codes are short (e.g. ypg9ZI); user_id is a 32-char UUID */
function isQrShareShortCode(id: string | undefined): boolean {
  if (!id || typeof id !== 'string') return false;
  return id.length < 24 && !/^[0-9a-f-]{32,36}$/i.test(id);
}

function PublicProfileScreen({
  route,
  navigation
}: PublicProfileStackScreenProps<'Profile'>) {
  const id = route.params?.id;
  const save = route.params?.save;
  const user = useUser(state => state.user);

  const isShortCode = isQrShareShortCode(id);
  const {
    data: resolvedUserId,
    isLoading: isResolvingCode,
    error: resolveError,
  } = useResolveQrShareCode(isShortCode ? id ?? null : null, isShortCode);

  const profileId = isShortCode ? (resolvedUserId ?? '') : (id ?? '');
  const isOwner = user?.user_id == profileId;
  const profileFetchEnabled = !isShortCode || !!resolvedUserId;

  const donateRef = useRef<BottomModalRef>(null);
  const sheetRef = useRef<BottomSheetModal>(null);
  const [selectedTabId, setSelectedTabId] = useState(
    PROFILE_TAB_BUTTONS[0]?.id!
  );
  const [hasDonateModalBeenOpened, setHasDonateModalBeenOpened] = useState(false);

  const handleOpenSafetyTip = () => {
    setHasDonateModalBeenOpened(true);

    setTimeout(() => {
      donateRef.current?.present();
    }, 450);
  };

  const {
    data: publicUser,
    isLoading,
    refetch,
    error
  } = useProfileById({ id, save });

  console.log('👤 [PublicProfile] User data:', { publicUser, error });

  useEffect(() => {
    if (error) {
      (navigation as any).replace('NotFound', {});
    }
  }, [error, navigation]);
  const [isVisibleNotice, setIsVisibleNotice] = useState<boolean>(false);
  const { data: referralData } = useReferralLink({
    user_id: publicUser?.user_id
  });
  const referralLink = referralData?.data?.url;
  const { data: userFinancialData, isLoading: isFinancialDataLoading } = useGetFinancialData(publicUser?.user_id);

  // Ensure monetary values render with two decimals and do not blow up layout
  const formatTwoDecimals = useCallback((value?: string | number | null) => {
    if (value === null || value === undefined) return '0.00';
    const num = Number(value);
    if (!isFinite(num)) return '0.00';
    return num.toFixed(2);
  }, []);

  const {
    data: userPostData,
    isLoading: isLoadingUserPost,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetchUserPosts
  } = useUserPosts(publicUser?.user_id);
  const {
    data: photosPostData,
    isLoading: isLoadingPhotosPost,
    fetchNextPage: fetchNextPagePhotos,
    hasNextPage: hasNextPagePhotos,
    isFetchingNextPage: isFetchingNextPagePhotos,
    refetchPhotosPosts
  } = useRefetchPhotosPosts(
    selectedTabId,
    PROFILE_TAB_BUTTONS,
    publicUser?.user_id,
    true
  );
  const {
    data: videosPostData,
    isLoading: isLoadingVideosPost,
    fetchNextPage: fetchNextPageVideos,
    hasNextPage: hasNextPageVideos,
    isFetchingNextPage: isFetchingNextPageVideos,
    refetchVideosPosts
  } = useRefetchVideosPosts(
    selectedTabId,
    PROFILE_TAB_BUTTONS,
    publicUser?.user_id,
    true
  );

  // Extract userDataId (numeric ID) and userId (UUID) from publicUser
  const userDataId = publicUser?.id; // Numeric ID for stories API
  const userId = publicUser?.user_id; // UUID for reels API

  // Fetch public user stories using GET /stories/?user_id={numeric_id}
  const {
    data: storiesData,
    isLoading: isLoadingStories,
    fetchNextPage: fetchNextPageStories,
    hasNextPage: hasNextPageStories,
    isFetchingNextPage: isFetchingNextPageStories,
    refetchPublicUserStories
  } = useRefetchPublicUserStories(userDataId);

  // Fetch public user reels using GET /reels/?user_id={uuid}
  const {
    data: reelsData,
    isLoading: isLoadingReels,
    fetchNextPage: fetchNextPageReels,
    hasNextPage: hasNextPageReels,
    isFetchingNextPage: isFetchingNextPageReels,
    refetchPublicUserReels
  } = useRefetchPublicUserReels(userId);

  // Use message text hook
  const { messageText } = useMessageText({ publicUser });

  const [, setSettingsMessage] = useState<{
    message_price: number | null | undefined;
    reply_price: number | null | undefined;
  }>({
    message_price: undefined,
    reply_price: undefined
  });
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [bellNotification, setBellNotification] = useState<boolean>(false)
  const [isLoadingUserSettings, setIsLoadingUserSettings] = useState(false);
  // Use navigation hook
  const { handleBack } = useProfileNavigation({ navigation });

  // Use block user hook
  const { handleBlockUser } = useBlockUser({
    publicUser,
    refetch,
    setIsVisibleNotice
  });

  const fetchSettingsMessage = async () => {
    try {
      setIsLoadingUserSettings(true);
      const { data } = await getSettingsMessageByUserId(id);
      setSettingsMessage(prev => ({
        ...prev,
        message_price: Math.floor(data.message_price) || null,
        reply_price: Math.floor(data.reply_price) || null
      }));
    } catch (error) {
      setSettingsMessage(prev => ({
        ...prev,
        message_price: null,
        reply_price: null
      }));
      console.log('Error', error);
    } finally {
      setIsLoadingUserSettings(false);
    }
  };
  useEffect(() => {
    fetchSettingsMessage();
  }, [id]);

  const [posts, setPosts] = useState<any[]>([]);
  const [photosPosts, setPhotosPosts] = useState<any[]>([]);
  const [photosVideos, setPhotosVideos] = useState<any[]>([]);
  const [stories, setStories] = useState<any[]>([]);
  const [reels, setReels] = useState<any[]>([]);
  const menuSheetRef = useRef<BottomSheetModal>(null);

  const loadMoreUsers = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const loadMoreReels = useCallback(() => {
    if (hasNextPageReels && !isFetchingNextPageReels) {
      fetchNextPageReels();
    }
  }, [hasNextPageReels, isFetchingNextPageReels, fetchNextPageReels]);

  const loadMoreStories = useCallback(() => {
    if (hasNextPageStories && !isFetchingNextPageStories) {
      fetchNextPageStories();
    }
  }, [hasNextPageStories, isFetchingNextPageStories, fetchNextPageStories]);


  const handleMenuPress = useCallback(() => {
    setModalVisible(true)
    // menuSheetRef.current?.present();
  }, []);
  const handleBellNotification = useCallback(() => {
    setBellNotification(true)
  }, [])

  const handleSheetDismiss = useCallback(() => {
    if (menuSheetRef?.current) {
      menuSheetRef.current.dismiss();
    }
  }, [menuSheetRef]);

  function handleAvatarPress() {
    navigation.navigate('ImageGallery', {
      images: [publicUser?.profile_photo!]
    });
  }


  function handleNavigatePress(route: 'Followings' | 'Followers') {
    navigation.navigate(route, {
      user_id: id
    });
  }



  const handleCloseSheet = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);


  async function handleReportUser() {
    (navigation as any).navigate('ReportProfile', {
      profileId: publicUser?.id,
      userId: publicUser?.user_id,
      username: publicUser?.username,
      profilePhoto: publicUser?.profile_photo,
      category: publicUser?.category as UserCategory
    });
  }

  // Use profile actions hook - must be after all handlers are defined
  const { profileBtns, createNotificationBtns } = useProfileActions({
    publicUser,
    refetch,
    handleSheetDismiss,
    handleReportUser,
    handleBlockUser,
    referralLink,
    navigation: navigation as any
  });

  const notificationBtns = useMemo(() => createNotificationBtns(setBellNotification), [createNotificationBtns, setBellNotification]);

  async function allRefetch() {
    await refetchUserPosts();
    await refetchPhotosPosts();
    await refetchVideosPosts();
    await refetchPublicUserStories();
    await refetchPublicUserReels();
  }

  // Viewability detection for video pause/play - STRICT: Only play when post is in middle of screen
  const [visiblePostIds, setVisiblePostIds] = useState<Set<number>>(new Set());
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 1, // ✅ Match Home Screen: extreme threshold for immediate play
    minimumViewTime: 1500, // ✅ Match Home Screen: prevents Android scrolling lag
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

  // Grid configuration (matching my-stories pattern)
  const CARD_MARGIN = 8;
  const NUM_COLUMNS = 2; // Use 2 columns like my-profile for stories and reels
  const screenWidthForGrid = Dimensions.get('window').width;
  const CARD_WIDTH = useMemo(
    () => (screenWidthForGrid - CARD_MARGIN * 2 * NUM_COLUMNS) / NUM_COLUMNS,
    [screenWidthForGrid]
  );

  // Transform API story data to StoriesData format for PreviewStory
  const formatStoryToStoriesData = useCallback((story: any): StoriesData | null => {
    if (!story) return null;

    const allContentItems: any[] = [];

    // Handle shared_reel
    if (story.shared_reel) {
      const reel = story.shared_reel;
      const reelUrl = reel.content_url || reel.cover_url || '';
      const isVideoContent = isVideo(reelUrl);

      allContentItems.push({
        content: {
          path: reelUrl,
          uri: reelUrl,
          isRawPhoto: !isVideoContent,
          height: 1920,
          width: 1080,
          orientation: 'portrait',
          id: story.id?.toString() || reel.reel_id?.toString() || '',
          story_id: story.story_id,
          fileName: isVideoContent ? 'reel.mp4' : 'reel.jpg',
          fileSize: 0,
          type: isVideoContent ? 'video/mp4' : 'image/jpeg'
        },
        text: null,
        type: 'upload',
        totalLikes: story.total_likes || 0,
        totalComments: story.total_comments || 0,
        isLiked: story.is_liked || false,
        location: story.location,
        allow_comments: story.allow_comments ?? true,
        created: story.created,
        music: null
      });
    }

    // Handle story_images
    if (story.story_images && story.story_images.length > 0) {
      story.story_images.forEach((imageObj: any) => {
        const imageTexts = imageObj.images?.image_texts?.map((t: any) => ({
          text: t.texts?.text || '',
          x: t.texts?.x_align || 0,
          y: t.texts?.y_align || 0
        })) || null;

        const storyMusic = story.story_music?.map((m: any) => ({
          id: m.id,
          music_url: m.music_url,
          created: m.created,
          status: m.status
        })) || [];

        const imageUrl = imageObj.images?.image_url || '';
        const isVideoContent = isVideo(imageUrl);

        allContentItems.push({
          content: {
            path: imageUrl,
            uri: imageUrl,
            isRawPhoto: !isVideoContent,
            height: 1920,
            width: 1080,
            orientation: 'portrait',
            id: story.id?.toString() || '',
            story_id: story.story_id,
            fileName: isVideoContent ? 'video.mp4' : 'image.png',
            fileSize: 0,
            type: isVideoContent ? 'video/mp4' : 'image/jpeg'
          },
          text: imageTexts,
          type: 'upload',
          totalLikes: story.total_likes || 0,
          totalComments: story.total_comments || 0,
          isLiked: story.is_liked || false,
          location: story.location,
          allow_comments: story.allow_comments ?? true,
          created: story.created,
          music: storyMusic.length > 0 ? storyMusic : null
        });
      });
    }

    if (allContentItems.length > 0) {
      // Use story_id or id from the story object for the StoriesData id
      const storyId = story.story_id || story.id;
      return {
        id: storyId ? storyId.toString() : allContentItems[0].content.id,
        content: allContentItems,
        file: null,
        date: story.created ? new Date(story.created) : new Date()
      } as StoriesData;
    }

    return null;
  }, []);



  // Transform API story to StoriesData format for StoryGridItem
  const transformStoryToStoriesData = useCallback((story: any): StoriesData | null => {
    const transformed = formatStoryToStoriesData(story);
    if (transformed) {
      // Ensure the id field matches the story_id from API for proper matching in handleStoryPress
      const storyId = story.story_id || story.id;
      if (storyId) {
        transformed.id = storyId.toString();
      }
    }
    return transformed;
  }, [formatStoryToStoriesData]);

  // Handle story press - navigate to PreviewStory screen (like my-profile)
  const handleStoryPress = useCallback((storyId: string) => {
    console.log('👆 [PUBLIC_PROFILE] Story clicked:', { storyId, totalStories: stories.length });

    // Find the clicked story in raw stories array (from API)
    // StoryGridItem passes item.id which comes from transformedStories
    // We need to match it with raw stories using story_id or id
    const clickedStory = stories.find((s: any) => {
      const rawStoryId = (s.story_id || s.id)?.toString();
      return rawStoryId === storyId;
    });

    if (!clickedStory || !publicUser?.user_id) {
      console.log('❌ [PUBLIC_PROFILE] Story not found or user missing', {
        storyId,
        availableIds: stories.map((s: any) => s.story_id || s.id)
      });
      return;
    }

    // Find the index of clicked story in raw stories array
    const clickedStoryIndex = stories.findIndex((s: any) => {
      const rawStoryId = (s.story_id || s.id)?.toString();
      return rawStoryId === storyId;
    });

    if (clickedStoryIndex < 0) {
      console.log('❌ [PUBLIC_PROFILE] Story index not found');
      return;
    }

    console.log('✅ [PUBLIC_PROFILE] Navigating to PreviewStory:', {
      clickedStoryIndex,
      storyId,
      userId: publicUser.user_id
    });

    // Format all stories for PreviewStory screen (like my-profile)
    // All stories belong to the public user, so we create one StoryUserGroup
    const storyUserGroup = {
      profile: {
        id: publicUser.id || 0,
        user_id: publicUser.user_id,
        username: publicUser.username || '',
        nickname: publicUser.nickname || '',
        profile_photo: publicUser.profile_photo || null
      },
      stories: stories.map((story: any, index: number) => {
        // Convert API story format to StoryItem format expected by PreviewStory
        return {
          id: parseInt(story.story_id || story.id) || index,
          story_id: story.story_id || story.id,
          created: story.created || new Date().toISOString(),
          story_images: story.story_images?.map((imageObj: any, imgIdx: number) => ({
            story_id: parseInt(story.story_id || story.id) || index,
            image_id: parseInt(imageObj.images?.id || `${index}-${imgIdx}`) || 0,
            images: {
              id: parseInt(imageObj.images?.id || `${index}-${imgIdx}`) || 0,
              is_paid: false,
              created: imageObj.images?.created || story.created || new Date().toISOString(),
              updated: imageObj.images?.updated || story.created || new Date().toISOString(),
              image_url: imageObj.images?.image_url || '',
              filters: {},
              payment_data: {},
              image_texts: imageObj.images?.image_texts?.map((t: any, textIdx: number) => ({
                text_id: textIdx,
                image_id: parseInt(imageObj.images?.id || `${index}-${textIdx}`) || 0,
                id: textIdx,
                texts: {
                  text: t.texts?.text || t.text || '',
                  x_align: t.texts?.x_align || t.x || 0,
                  y_align: t.texts?.y_align || t.y || 0,
                  id: textIdx,
                  status: 'active'
                }
              })) || []
            }
          })) || [],
          story_musics: story.story_music?.map((m: any) => ({
            id: parseInt(m.id) || 0,
            music_url: m.music_url || '',
            created: m.created || new Date().toISOString(),
            status: m.status || 'active'
          })) || (story.story_musics || []), // Fallback to story_musics if story_music doesn't exist
          total_likes: story.total_likes || 0,
          total_comments: story.total_comments || 0,
          is_liked: story.is_liked || false,
          location: story.location || null,
          allow_comments: story.allow_comments ?? true,
          view_count: story.view_count || 0,
          shared_reel: story.shared_reel || null
        };
      })
    };

    // Navigate to PreviewStory screen (like my-profile)
    // index is for USER index (always 0 since we only have one user - the public user)
    // storyIndex is the index of the clicked story within that user's stories
    (navigation as any).navigate('PreviewStory', {
      userId: publicUser.user_id,
      profileIds: [publicUser.user_id],
      data: [storyUserGroup],
      index: 0, // Always 0 since we only have one user (public user)
      storyIndex: clickedStoryIndex // Pass the clicked story index to start from that story
    });
  }, [stories, publicUser, navigation]);

  // Handle reel press - navigate to ReelView
  const handleReelPress = useCallback((reelId: string) => {
    (navigation as any).navigate('BottomTabs', {
      screen: 'ReelsStack',
      params: {
        screen: 'ReelView',
        params: {
          reelId,
          returnTo: 'PublicProfile'
        }
      }
    });
  }, [navigation]);

  const renderHeaderItem = useCallback(() => {
    if (!publicUser) {
      return null;
    }

    return (
      <ProfileHeaderContainer
        wallpaper={publicUser?.wallpaper || undefined}
        profilePhoto={publicUser?.profile_photo || undefined}
        username={publicUser?.username || undefined}
        nickname={publicUser?.nickname || undefined}
        description={publicUser?.description}
        category={publicUser?.category}
        // isStar={publicUser?.is_star}
        totalStars={publicUser?.total_stars}
        onBackPress={handleBack}
        onAvatarPress={handleAvatarPress}
        isOwner={isOwner}
        isFollowing={publicUser?.is_following ?? false}
        blockedBy={publicUser?.blocked_by}
        isPrivate={publicUser?.is_private}
        onMenuPress={handleMenuPress}
        onNotificationPress={handleBellNotification}
        userId={id}
        messageText={messageText}
        isPeriorityMessage={!publicUser?.is_mutual_following && publicUser?.messaging_privacy?.can_send_paid_messages}
        isMessageNotAllowed={messageText === 'false'}
        isFinancialDataLoading={isFinancialDataLoading}
        showTotalEarned={publicUser?.show_total_earned}
        showBalance={publicUser?.show_balance}
        showLastMonthProfit={publicUser?.show_last_mounth_profit}
        allTimeProfit={userFinancialData?.all_time_profit}
        balanceUsd={userFinancialData?.balance_usd}
        monthlyEarning={userFinancialData?.monthly_earning}
        formatTwoDecimals={formatTwoDecimals}
        totalPosts={publicUser?.total_posts}
        followers={publicUser?.followers}
        followings={publicUser?.followings}
        totalLikes={publicUser?.total_likes}
        onStatsFollowersPress={() => handleNavigatePress('Followers')}
        onStatsFollowingsPress={() => handleNavigatePress('Followings')}
        onStatsPostsPress={() => setSelectedTabId(PROFILE_TAB_BUTTONS[0]?.id!)}
        selectedTabId={selectedTabId}
        onTabPress={(tabId) => {
          console.log('📖 [PublicProfile] Tab pressed:', tabId);
          setSelectedTabId(tabId);
        }}
        handleOpenSafetyTip={handleOpenSafetyTip}
      />
    );
  }, [
    isLoading,
    publicUser,
    isOwner,
    id,
    messageText,
    isFinancialDataLoading,
    userFinancialData,
    formatTwoDecimals,
    selectedTabId,
    handleBack,
    handleAvatarPress,
    handleMenuPress,
    handleBellNotification,
    handleNavigatePress
  ]);

  const tabData = [
    {
      id: PROFILE_TAB_BUTTONS[0]?.id, // Posts (id: 0)
      data: posts,
      loadMore: loadMoreUsers,
      refetchPosts: refetchUserPosts,
      isLoadingPosts: isLoadingUserPost,
      isFetchingNextPage: isFetchingNextPage
    },
    {
      id: PROFILE_TAB_BUTTONS[1]?.id, // Stories (id: 2)
      data: stories,
      loadMore: loadMoreStories,
      refetchPosts: refetchPublicUserStories,
      isLoadingPosts: isLoadingStories,
      isFetchingNextPage: isFetchingNextPageStories
    },
    {
      id: PROFILE_TAB_BUTTONS[2]?.id, // Reels (id: 3)
      data: reels,
      loadMore: loadMoreReels,
      refetchPosts: refetchPublicUserReels,
      isLoadingPosts: isLoadingReels,
      isFetchingNextPage: isFetchingNextPageReels
    }
  ];

  const { data, loadMore, refetchPosts, isLoadingPosts, isFetchingNextPage: isFetchingNextPageData } = tabData.find(
    tab => tab.id === selectedTabId
  ) || {
    data: [],
    loadMore: () => { },
    refetchPosts: () => { },
    isLoadingPosts: false,
    isFetchingNextPage: false
  };

  // Use post interactions hook
  const { handleLike, handleComents, handleRepost } = usePostInteractions({
    posts,
    photosPosts,
    photosVideos,
    selectedTabId,
    setPosts,
    setPhotosPosts,
    setPhotosVideos
  });

  // Handle hardware back button (Android)
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      console.log('[PublicProfile] Hardware back button pressed');
      handleBack();
      return true; // Prevent default back behavior
    });

    return () => {
      backHandler.remove();
    };
  }, [handleBack]);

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
    setStories(storiesData?.pages.flatMap((page: any) => page.data || []) || []);
  }, [storiesData]);

  useEffect(() => {
    const extractedReels = reelsData?.pages.flatMap((page: any) => page.data || []) || [];
    console.log('[PublicProfile] Reels data extracted:', {
      pagesCount: reelsData?.pages?.length || 0,
      reelsCount: extractedReels.length,
      firstReelId: extractedReels[0]?.reel_id || extractedReels[0]?.id,
      firstReelCover: extractedReels[0]?.cover,
      firstReelHasReelCover: !!extractedReels[0]?.reel_cover,
      firstReelHasReelImages: !!(extractedReels[0]?.reel_images?.length > 0)
    });
    setReels(extractedReels);
  }, [reelsData]);

  // Transform stories from API format to StoriesData format for StoryGridItem
  const transformedStories = useMemo(() => {
    const rawStories = storiesData?.pages.flatMap((page: any) => page.data || []) || [];
    return rawStories.map((story: any) => transformStoryToStoriesData(story)).filter(Boolean) as StoriesData[];
  }, [storiesData, transformStoryToStoriesData]);

  const isResolvingOrLoadingProfile =
    (isShortCode && isResolvingCode) || (profileFetchEnabled && isLoading);
  if (!publicUser && (isResolvingOrLoadingProfile || isLoadingUserSettings)) {
    return <ProfileSkeleton />;
  }

  // Early return if no public user data
  if (!publicUser) {
    return (
      <SafeAreaView className='flex-1 bg-[#131420]' edges={['bottom', 'left', 'right']}>
        <StatusBar translucent backgroundColor='transparent' />
        <View className='flex-1 justify-center items-center'>
          <TextPrimary className='text-white text-center'>Loading profile...</TextPrimary>
        </View>
      </SafeAreaView>
    );
  }

  // For private/blocked profiles - render header only
  if ((publicUser?.blocked_by || publicUser?.is_private) && !isOwner) {
    return (
      <SafeAreaView className='flex-1 bg-[#131420]' edges={['bottom', 'left', 'right']}>
        <StatusBar translucent backgroundColor='transparent' />
        <View className='flex-1'>
          {renderHeaderItem()}
        </View>
      </SafeAreaView>
    );
  }

  // For public profiles with posts - use FlashList
  return (
    <SafeAreaView className='flex-1 bg-[#131420]' edges={['bottom', 'left', 'right']}>
      <StatusBar translucent backgroundColor='transparent' />
      <FlashList
        data={selectedTabId === PROFILE_TAB_BUTTONS[1]?.id
          ? (isLoadingStories && transformedStories.length === 0 ? Array.from({ length: 6 }, (_, i) => ({ id: `skeleton-${i}`, isSkeleton: true })) : transformedStories)
          : selectedTabId === PROFILE_TAB_BUTTONS[2]?.id
            ? (isLoadingReels && reels.length === 0 ? Array.from({ length: 6 }, (_, i) => ({ id: `skeleton-${i}`, isSkeleton: true })) : reels)
            : (isLoadingPosts && data.length === 0 ? Array.from({ length: 3 }, (_, i) => ({ id: `skeleton-${i}`, isSkeleton: true })) : (Array.isArray(data) ? data : []))
        }
        numColumns={selectedTabId === PROFILE_TAB_BUTTONS[1]?.id || selectedTabId === PROFILE_TAB_BUTTONS[2]?.id ? 2 : 1}
        keyExtractor={(item, index) => {
          if (item?.isSkeleton) {
            return `skeleton-${item.id || index}`;
          }
          if (selectedTabId === PROFILE_TAB_BUTTONS[1]?.id) {
            // Stories tab
            return item?.id || `story-${index}`;
          }
          if (selectedTabId === PROFILE_TAB_BUTTONS[2]?.id) {
            // Reels tab
            return item?.reel_id || `reel-${index}`;
          }
          // Posts tab
          const postId = item?.id;
          return postId ? `post-${postId}-${index}` : `post-${index}`;
        }}
        renderItem={({ item }) => {
          if (selectedTabId === PROFILE_TAB_BUTTONS[1]?.id) {
            // Stories tab - use StoryGridItem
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
                item={item as StoriesData}
                onStoryPress={handleStoryPress}
                showRemoveButton={false}
              />
            );
          }
          if (selectedTabId === PROFILE_TAB_BUTTONS[2]?.id) {
            // Reels tab - use ReelGridItem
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
          }
          // Posts tab - render in list format
          return (
            <View className='px-4 mt-2'>
              {item?.isSkeleton ? (
                <PostSkeleton />
              ) : (
                <ProfilePosts
                  item={item}
                  isPublic
                  toggleFeedLike={handleLike}
                  toggleFeedComents={handleComents}
                  toggleFeedRepost={handleRepost}
                  isInView={visiblePostIds.has(item?.id)}
                />
              )}
            </View>
          );
        }}
        ListHeaderComponent={() => (
          <View>
            {renderHeaderItem()}
          </View>
        )}
        ListFooterComponent={() => (
          <View style={{ height: 50 }}>
            {selectedTabId === PROFILE_TAB_BUTTONS[1]?.id ? (
              isFetchingNextPageStories ? (
                <View className='py-4 items-center justify-center'>
                  <ActivityIndicator size='small' color='#ffffff' />
                </View>
              ) : (!transformedStories || transformedStories.length === 0) && !isLoadingStories ? (
                <TextSecondary className='text-center mt-4'>
                  No stories found
                </TextSecondary>
              ) : null
            ) : selectedTabId === PROFILE_TAB_BUTTONS[2]?.id ? (
              isFetchingNextPageReels ? (
                <View className='py-4 items-center justify-center'>
                  <ActivityIndicator size='small' color='#ffffff' />
                </View>
              ) : (!reels || reels.length === 0) && !isLoadingReels ? (
                <TextSecondary className='text-center mt-4'>
                  No reels found
                </TextSecondary>
              ) : null
            ) : (
              isFetchingNextPageData ? (
                <View className='py-4 items-center justify-center'>
                  <ActivityIndicator size='small' color='#ffffff' />
                </View>
              ) : (!data || data.length === 0) && !isLoadingPosts ? (
                <TextSecondary className='text-center mt-4'>
                  No posts found
                </TextSecondary>
              ) : null
            )}
          </View>
        )}
        onEndReached={selectedTabId === PROFILE_TAB_BUTTONS[1]?.id ? loadMoreStories : selectedTabId === PROFILE_TAB_BUTTONS[2]?.id ? loadMoreReels : loadMore}
        onEndReachedThreshold={0.5}
        onViewableItemsChanged={selectedTabId !== PROFILE_TAB_BUTTONS[1]?.id ? onViewableItemsChanged : undefined}
        viewabilityConfig={selectedTabId !== PROFILE_TAB_BUTTONS[1]?.id ? viewabilityConfig : undefined}
        viewabilityConfigCallbackPairs={selectedTabId !== PROFILE_TAB_BUTTONS[1]?.id ? viewabilityConfigCallbackPairs : undefined}
        onRefresh={() => {
          refetch();
          if (selectedTabId === PROFILE_TAB_BUTTONS[1]?.id) {
            refetchPublicUserStories();
          } else if (selectedTabId === PROFILE_TAB_BUTTONS[2]?.id) {
            refetchPublicUserReels();
          } else {
            refetchPosts();
          }
        }}
        refreshing={selectedTabId === PROFILE_TAB_BUTTONS[1]?.id ? (isLoadingStories && transformedStories.length > 0) : selectedTabId === PROFILE_TAB_BUTTONS[2]?.id ? (isLoadingReels && reels.length > 0) : false}
        estimatedItemSize={750}
        drawDistance={5000}
        removeClippedSubviews={false}
        windowSize={10}
        showsVerticalScrollIndicator={false}
      />

      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title={
          publicUser?.is_blocked
            ? 'Are you sure you want to unblock this user?'
            : 'Are you sure you want to block this user?'
        }
        btnText={publicUser?.is_blocked ? 'Yes, unblock' : 'Yes, block'}
        handleBtnClick={handleBlockUser}
        type='bad'
      />
      {/* <ReportActionSheet
        sheetRef={reportRef}
        handleSendReport={handleReportUser}
      /> */}
      <MenuSheet ref={menuSheetRef} height={profileBtns.length * 50}>
        {profileBtns.map(btn => (
          <MenuSheetButton
            key={btn.text}
            icon={btn.icon}
            text={btn.text}
            textColor={btn.textColor}
            onPress={btn.onPress}
          />
        ))}
      </MenuSheet>
      <ActionSheetScroll ref={sheetRef} height={200} isLine>
        <View className='flex-1 max-h-[180px] pt-4 pb-6'>
          <ShareLinks
            referralLink={referralLink}
            title='Share profile'
            handleCloseSheet={handleCloseSheet}
          />
        </View>
      </ActionSheetScroll>

      <PopoverMenuModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        items={profileBtns.map(btn => ({
          icon: btn.icon,
          text: btn.text,
          textColor: btn.textColor,
          onPress: () => {
            setModalVisible(false);
            btn.onPress?.({ nativeEvent: {} } as any);
          }
        }))}
        minWidth={240}
        anchor={{ top: 110, right: 16 }}
      />
      <PopoverMenuModal
        visible={bellNotification}
        onClose={() => setBellNotification(false)}
        items={notificationBtns.map(btn => ({
          icon: btn.icon,
          text: btn.text,
          textColor: btn.textColor,
          onPress: () => {
            setBellNotification(false);
            btn.onPress?.({ nativeEvent: {} } as any);
          }
        }))}
        minWidth={240}
        anchor={{ top: 110, right: 16 }}
      />

      {hasDonateModalBeenOpened && (
        <DonateModal
          ref={donateRef}
          recipientName={publicUser?.nickname || 'Unknown'}
          recipientUserId={publicUser?.user_id?.toString?.() || ''}
          recipientImage={publicUser?.profile_photo}
        />
      )}

    </SafeAreaView>
  );
}

export default PublicProfileScreen;
