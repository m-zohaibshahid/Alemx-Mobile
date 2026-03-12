import React, {
  useMemo,
  useState,
  useEffect,
  useCallback,
  useRef
} from 'react';
import { View, ActivityIndicator, Button } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import type { FlashListRef } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';

import HomeWidgets from './widgets';
import HomePageStories from './stories';
import ProfilePosts from 'components/profile-posts';
import StarsNotice from 'components/stars-notice';
import { PostSkeleton, StoriesSkeleton } from './skeletons';

import useFeedPosts from 'services/posts/get-feed-posts';
import AdPost from 'components/ad-post';
import useFeedStories from 'services/stories/get-feed-stories';
import type { StoryItemData, StoryUserGroup } from 'services/stories/get-feed-stories';
import { refetchNewFeed } from 'services/posts/refetch-new-feed';
import useHomeWidgetsData from 'services/home/get-home-widgets-data';
import useUser from 'store/user';
import { usePresence } from 'hooks/usePresence';
import { useFocusEffect } from '@react-navigation/native';
import { useLoadChats } from 'hooks/useLoadChats';
import { requestMicroPhonePermission, requestGalleryWritePermission } from 'lib/utils/permissions';
import { shouldSaveMediaToGallery } from 'lib/storage/chatMediaVisibilityStorage';

function HomeScreen() {
  const user = useUser(state => state.user);
  const { updatePresence } = usePresence();
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isLoading
  } = useFeedPosts();
  const ref = useRef<FlashListRef<any> | null>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [isOpenStartNotice, setIsOpenStarsNotice] = useState(false);
  const [activeIdAdv, setActiveIdAdv] = useState<number | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const galleryPermissionRequestedRef = useRef(false);
  const [visiblePostIds, setVisiblePostIds] = useState<Set<number>>(new Set());
  const { data: storiesData, refetch: refetchStories, isLoading: isLoadingStories, isFetching: isFetchingStories } =
    useFeedStories();

  // Wallet widgets data via dedicated hook (React Query, cached across navigation)
  const {
    unifiedBalance,
    isLoadingUnifiedBalance,
    unifiedBalanceError,
    transactions,
    isLoadingTransactions,
    transactionsError
  } = useHomeWidgetsData();

  const { loadChats } = useLoadChats();

  useEffect(() => {
    if (user) {
      loadChats();
    }
  }, [user]);

  useEffect(() => {
    requestMicroPhonePermission().catch((err) => {
      console.warn('Microphone permission request on Home:', err);
    });
  }, []);

  // Update presence to 'online' when home screen is focused
  useFocusEffect(
    useCallback(() => {
      if (user) {
        updatePresence('online').catch((error) => {
          console.log('Failed to update presence on home screen focus:', error);
        });
      }
      if (shouldSaveMediaToGallery() && !galleryPermissionRequestedRef.current) {
        galleryPermissionRequestedRef.current = true;
        requestGalleryWritePermission().catch((err) => {
          console.warn('Gallery write permission request on Home:', err);
        });
      }
    }, [user, updatePresence])
  );

  const postsData = useMemo(() => {
    if (data) {
      return data.pages.flatMap(page => page.posts.data).filter(post => post && post.id != null);
    }
    return [];
  }, [data, user?.user_id]);


  useEffect(() => {
    if (postsData.length > 0) {
      setPosts(postsData);
    }
  }, [postsData]);

  // Show skeleton items while the first page is loading so the list
  // has scrollable content instead of being empty
  const listData = useMemo(() => {
    if (isLoading && posts.length === 0) {
      return Array.from({ length: 3 }, (_, i) => ({
        id: `skeleton-${i}`,
        isSkeleton: true
      }));
    }

    return posts.filter(item => item && item.id != null);
  }, [isLoading, posts]);

  const loadMorePosts = useCallback(() => {
    // ✅ Fallback pagination trigger (when scrolling near the end)
    if (hasNextPage && !isFetchingNextPage) {
      const currentPage = data?.pages?.length || 0;
      const nextPage = currentPage + 1;
      console.log(`🔄 Pagination called from loadMorePosts (onEndReached) - Fetching page ${nextPage}`);
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, data?.pages?.length]);

  const handleScrollToIndex = useCallback((idx: number) => {
    ref?.current?.scrollToIndex({
      index: idx,
      animated: true
    });
  }, []);

  const toggleFeedLike = useCallback(
    (postId: number) => {
      setPosts(prevPosts => prevPosts.map(post =>
        post.id === postId
          ? {
            ...post,
            is_liked: !post.is_liked,
            total_likes: post.is_liked
              ? post.total_likes - 1
              : post.total_likes + 1
          }
          : post
      ));
    },
    []
  );

  const toggleFeedRepost = useCallback(
    (postId: number) => {
      setPosts(prevPosts => prevPosts.map(post =>
        post.id === postId
          ? {
            ...post,
            total_reposts: post.total_reposts + 1
          }
          : post
      ));
    },
    []
  );

  const toggleFeedComents = useCallback(
    (postId: number, delta: number = 1) => {
      setPosts(prevPosts => prevPosts.map(post =>
        post.id === postId
          ? {
            ...post,
            total_comments: Math.max(0, (post.total_comments || 0) + delta)
          }
          : post
      ));
    },
    []
  );

  const toggleFeedSavePost = useCallback(
    (postId: number) => {
      setPosts(prevPosts => prevPosts.map(post =>
        post.id === postId
          ? {
            ...post,
            is_saved: !post.is_saved
          }
          : post
      ));
    },
    []
  );

  const toggleFeedFollow = useCallback(
    (postId: number) => {
      setPosts(prevPosts => prevPosts.map(post =>
        post.id === postId
          ? {
            ...post,
            profile_data: {
              ...post.profile_data,
              is_followed: !post.profile_data.is_followed
            }
          }
          : post
      ));
    },
    []
  );

  const removeAuthorPostsFromFeed = useCallback((userId: string | number) => {
    const id = typeof userId === 'number' ? String(userId) : userId;
    setPosts(prev => prev.filter(
      p => String(p?.user_id ?? p?.profile_data?.user_id ?? '') !== id
    ));
  }, []);

  const removePostFromFeed = useCallback((postId: number) => {
    setPosts(prev => prev.filter(p => p?.id !== postId));
  }, []);



  const handleSkipAds = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setActiveIdAdv(null);
  }, []);


  async function handleRefetchNewFeed() {
    try {
      await refetchNewFeed();
      refetch();
      refetchStories();
    } catch (e) {
      console.log('Error refetch new feed: ' + e);
    }
  }

  // Viewability config for video pause/play
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 1, // Start loading/playing immediately when even 1% is visible
    minimumViewTime: 1500, // Android CRITICAL: Extremely high delay stops flickering/lagging during scroll.
  }).current;

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: Array<{ item: any; key: string }> }) => {
      const newVisibleIds = new Set<number>();
      viewableItems.forEach(({ item }) => {
        if (item && item.id != null && !item.isSkeleton && !item.is_ads) {
          newVisibleIds.add(item.id);
        }
      });
      
      setVisiblePostIds(prev => {
        if (prev.size !== newVisibleIds.size) return newVisibleIds;
        for (let id of newVisibleIds) {
          if (!prev.has(id)) return newVisibleIds;
        }
        return prev;
      });
    },
    []
  );

  const viewabilityConfigCallbackPairs = useRef([
    { viewabilityConfig, onViewableItemsChanged }
  ]).current;

  return (
    <SafeAreaView className='flex-1' edges={['left', 'right']}>
      <FlashList
        data={listData}
        nestedScrollEnabled
        removeClippedSubviews={false} // FORCE VISIBILITY: Prevents Android from unmounting views
        drawDistance={5000} // Force extreme pre-rendering of 5+ screens
        // @ts-ignore - estimatedItemSize exists in FlashList but types may be outdated
        estimatedItemSize={750}
        extraData={visiblePostIds}
        ref={ref}
        keyExtractor={(item, index) => {
          if (!item || item.id == null) {
            return `post-${index}`;
          }
          return item.id.toString();
        }}
        renderItem={useCallback(({ item, index }: { item: any; index: number }) => (
          <View className='px-4' style={{ minHeight: item?.isSkeleton ? 250 : 0 }}>
            {item?.isSkeleton ? (
              <PostSkeleton />
            ) : item?.is_ads ? (
              <AdPost
                item={item}
                setActiveIdAdv={setActiveIdAdv}
                handleSkipAds={handleSkipAds}
              />
            ) : (
              <ProfilePosts
                item={item}
                index={index}
                isFeed
                handleScrollToIndex={handleScrollToIndex}
                toggleFeedLike={toggleFeedLike}
                toggleFeedSavePost={toggleFeedSavePost}
                toggleFeedFollow={toggleFeedFollow}
                toggleFeedRepost={toggleFeedRepost}
                toggleFeedComents={toggleFeedComents}
                onAuthorHidden={removeAuthorPostsFromFeed}
                onPostRemoved={removePostFromFeed}
                isInView={visiblePostIds.has(item.id)}
              />
            )}
          </View>
        ), [handleScrollToIndex, toggleFeedLike, toggleFeedSavePost, toggleFeedFollow, toggleFeedRepost, toggleFeedComents, removeAuthorPostsFromFeed, removePostFromFeed, visiblePostIds, handleSkipAds])}
        getItemType={(item) => {
          if (item?.isSkeleton) return 'skeleton';
          if (item?.is_ads) return 'ads';
          // Check if media post or text post for better recycling
          return item?.post_images?.length > 0 ? 'media' : 'text';
        }}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View className='py-4 items-center justify-center'>
              <ActivityIndicator size='small' color='#ffffff' />
            </View>
          ) : (
            <View />
          )
        }
        ListHeaderComponent={
          <View className='mx-3 mb-2'>
            {(isLoadingStories || (isFetchingStories && !storiesData)) ? (
              <StoriesSkeleton />
            ) : (
              <HomePageStories
                data={(storiesData || []) as StoryUserGroup[]}
              />
            )}
            <HomeWidgets
              transactions={transactions}
              isLoadingTransactions={isLoadingTransactions}
              transactionsError={transactionsError}
              unifiedBalance={unifiedBalance}
              isLoadingUnifiedBalance={isLoadingUnifiedBalance}
              unifiedBalanceError={unifiedBalanceError}
            />
            {/* <AttentionButton />    */}
          </View>
        }
        onEndReached={loadMorePosts}
        onEndReachedThreshold={0.5}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        viewabilityConfigCallbackPairs={viewabilityConfigCallbackPairs}
        // drawDistance handled above
        // scrollEnabled={!activeIdAdv}
        onRefresh={handleRefetchNewFeed}
      // refreshing={isLoading}
      />
      <StarsNotice
        isOpen={isOpenStartNotice}
        setIsOpen={setIsOpenStarsNotice}
      />
    </SafeAreaView>
  );
}

export default HomeScreen;