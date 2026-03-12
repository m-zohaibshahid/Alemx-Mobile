import React, { useMemo, useState, useCallback, useRef } from 'react';
import { View, FlatList, TouchableOpacity, Text } from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import {
  MyProfileStackScreenProps,
  RootStackScreenProps
} from 'types/navigation';
import ProfilePosts from 'components/profile-posts';
import ReelsGrid from 'components/reels-grid';
import StoriesGrid from 'components/stories-grid';
import useUser from 'store/user';
import useArchivePosts from 'services/posts/get-archive-posts';
import useArchiveReels from 'services/reels/get-archive-reels';
import useArchiveStories from 'services/stories/get-archive-stories';
import LoadingModal from 'components/modals/loading';
import TextSecondary from 'components/typography/text-secondary';
import PostsIcon from 'assets/svgs/post-notification.svg';
import ReelsIcon from 'assets/svgs/reelsIcon.svg';
import StoriesIcon from 'assets/svgs/audio-video.svg';
import ScreenHeader from 'components/screen-header';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'SavedPosts'>
>;

type TabType = 'stories' | 'posts' | 'reels';

function ArchiveScreen({ navigation }: ScreenProps) {
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('stories');
  const [visiblePostIds, setVisiblePostIds] = useState<Set<number>>(new Set());

  // Posts data
  const {
    data: archivePostsData,
    isLoading: isLoadingPosts,
    fetchNextPage: fetchNextPagePosts,
    hasNextPage: hasNextPagePosts,
    isFetchingNextPage: isFetchingNextPagePosts,
    refetch: refetchPosts
  } = useArchivePosts();

  // Reels data
  const {
    data: archiveReelsData,
    isLoading: isLoadingReels,
    fetchNextPage: fetchNextPageReels,
    hasNextPage: hasNextPageReels,
    isFetchingNextPage: isFetchingNextPageReels
  } = useArchiveReels();

  // Stories data
  const {
    data: archiveStoriesData,
    isLoading: isLoadingStories
  } = useArchiveStories();

  // Filter posts by search
  const posts = useMemo(() => {
    if (!archivePostsData?.pages) {
      console.log('[Archive] No archivePostsData pages');
      return [];
    }

    console.log('[Archive] Processing posts, pages count:', archivePostsData.pages.length);

    const allPosts = archivePostsData.pages.flatMap((page: any) => {
      // Handle different response structures
      if (page.data?.posts && Array.isArray(page.data.posts)) {
        console.log('[Archive] Found posts in page.data.posts, count:', page.data.posts.length);
        // Log first item structure to debug
        if (page.data.posts.length > 0) {
          console.log('[Archive] First post item structure:', {
            hasItem: !!page.data.posts[0],
            hasPost: !!page.data.posts[0]?.post,
            hasPostId: !!page.data.posts[0]?.post?.id,
            itemKeys: Object.keys(page.data.posts[0] || {}),
            postKeys: Object.keys(page.data.posts[0]?.post || {})
          });
        }
        // Filter items - check if item has post property with id, or if item itself is a post
        return page.data.posts.filter((item: any) => {
          if (!item) return false;
          // If item has a post property, check if post has id
          if (item.post) {
            return item.post.id !== undefined && item.post.id !== null;
          }
          // If item itself is a post (has id directly), include it
          if (item.id !== undefined && item.id !== null) {
            return true;
          }
          return false;
        });
      }
      if (page.data?.data?.posts && Array.isArray(page.data.data.posts)) {
        console.log('[Archive] Found posts in page.data.data.posts, count:', page.data.data.posts.length);
        return page.data.data.posts.filter((item: any) => {
          if (!item) return false;
          if (item.post) {
            return item.post.id !== undefined && item.post.id !== null;
          }
          if (item.id !== undefined && item.id !== null) {
            return true;
          }
          return false;
        });
      }
      if (Array.isArray(page.data)) {
        console.log('[Archive] Found posts in page.data array, count:', page.data.length);
        return page.data.filter((item: any) => {
          if (!item) return false;
          if (item.post) {
            return item.post.id !== undefined && item.post.id !== null;
          }
          if (item.id !== undefined && item.id !== null) {
            return true;
          }
          return false;
        });
      }
      console.log('[Archive] No posts found in page, structure:', Object.keys(page.data || {}));
      return [];
    });

    console.log('[Archive] Total posts after flattening:', allPosts.length);

    if (!searchText.trim()) return allPosts;

    const filtered = allPosts.filter((post: any) => {
      const postData = post.post || post;
      return (
        postData?.caption?.toLowerCase().includes(searchText.toLowerCase()) ||
        postData?.profile_data?.username?.toLowerCase().includes(searchText.toLowerCase())
      );
    });

    console.log('[Archive] Posts after search filter:', filtered.length);
    return filtered;
  }, [archivePostsData, searchText]);

  // Filter reels by search - flatten pages and extract data array
  const reels = useMemo(() => {
    const allReels = archiveReelsData?.pages.flatMap((page: any) => {
      // Handle different response structures
      if (Array.isArray(page.data)) {
        return page.data;
      }
      if (page.data?.data && Array.isArray(page.data.data)) {
        return page.data.data;
      }
      if (page.data?.reels && Array.isArray(page.data.reels)) {
        return page.data.reels;
      }
      return [];
    }) || [];
    if (!searchText.trim()) return allReels;
    return allReels.filter((reel: any) => {
      const profile = reel.profile_data || reel.profile;
      return profile?.username?.toLowerCase().includes(searchText.toLowerCase()) ||
        profile?.nickname?.toLowerCase().includes(searchText.toLowerCase());
    });
  }, [archiveReelsData, searchText]);

  // Filter stories by search
  const stories = useMemo(() => {
    const allStories = archiveStoriesData?.data || [];
    if (!searchText.trim()) return allStories;
    return allStories.filter((story: any) => {
      const caption = story.caption || '';
      return caption.toLowerCase().includes(searchText.toLowerCase());
    });
  }, [archiveStoriesData, searchText]);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);


  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50, // Item is considered visible when 50% is on screen
    minimumViewTime: 100, // Minimum time item must be visible (ms)
    waitForInteraction: false,
  }).current;

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: Array<{ item: any; key: string }> }) => {
      const newVisibleIds = new Set<number>();
      viewableItems.forEach(({ item }) => {
        if (item && item.id != null) {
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

  const handleReelPress = useCallback((reelId: string) => {
    (navigation as any).navigate('BottomTabs', {
      screen: 'ReelsStack',
      params: {
        screen: 'ReelView',
        params: {
          reelId,
          returnTo: 'Archive'
        }
      }
    });
  }, [navigation]);

  const user = useUser(state => state.user);

  // Handle story press - navigate to PreviewStory
  const handleStoryPress = useCallback((storyId: string) => {
    const story = stories.find((s: any) => s.id === storyId);
    if (!story) return;

    // Get user_id from story (might be in different fields)
    const userId = (story as any).user_id || (story as any).profile?.user_id || user?.user_id || '';

    // Navigate to story preview
    (navigation as any).navigate('PreviewStory', {
      userId,
      profileIds: [userId],
      data: [{
        user_id: userId,
        stories: [story]
      }],
      index: 0,
      storyIndex: 0
    });
  }, [navigation, stories, user]);

  // Load more handlers
  const loadMorePosts = useCallback(() => {
    if (hasNextPagePosts && !isFetchingNextPagePosts) {
      fetchNextPagePosts();
    }
  }, [hasNextPagePosts, isFetchingNextPagePosts, fetchNextPagePosts]);

  const loadMoreReels = useCallback(() => {
    if (hasNextPageReels && !isFetchingNextPageReels) {
      fetchNextPageReels();
    }
  }, [hasNextPageReels, isFetchingNextPageReels, fetchNextPageReels]);

  // Render Stories Tab
  const renderStoriesTab = () => {
    if (isLoadingStories && stories.length === 0) {
      return <LoadingModal />;
    }

    return (
      <StoriesGrid
        stories={stories}
        isLoading={isLoadingStories}
        onStoryPress={handleStoryPress}
        emptyMessage={searchText ? 'No results found' : 'No archived stories'}
      />
    );
  };

  // Render Posts Tab
  const renderPostsTab = () => {
    // Show loading only on initial load
    if (isLoadingPosts && !archivePostsData) {
      return <LoadingModal />;
    }

    // Extract valid posts - handle both wrapped and direct post structures
    const validPosts = posts
      .map((item: any) => {
        // If item has a post property, use it; otherwise use item itself
        return item?.post || item;
      })
      .filter((post: any) => post && (post.id !== undefined && post.id !== null));

    console.log('[Archive] Valid posts for rendering:', validPosts.length);

    if (validPosts.length === 0) {
      return (
        <TextSecondary className='text-center mt-5'>
          {searchText ? 'No results found' : 'No archived posts'}
        </TextSecondary>
      );
    }

    return (
      <FlatList
        data={validPosts}
        keyExtractor={(item, index) => item?.id?.toString() || `post-${index}`}
        renderItem={({ item }) => (
          <View className='relative'>
            <ProfilePosts
              item={item}
              isSave
              isArchive={true}
              isInView={visiblePostIds.has(item?.id)}
              refetchPosts={refetchPosts}
            />
          </View>
        )}
        ListFooterComponent={isFetchingNextPagePosts ? <LoadingModal /> : null}
        onEndReached={loadMorePosts}
        onEndReachedThreshold={0.1}
        viewabilityConfigCallbackPairs={viewabilityConfigCallbackPairs}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  // Render Reels Tab - using ReelsGrid component
  const renderReelsTab = () => {
    if (isLoadingReels && reels.length === 0) {
      return <LoadingModal />;
    }

    return (
      <ReelsGrid
        reels={reels}
        isLoading={isLoadingReels}
        isFetchingNextPage={isFetchingNextPageReels}
        onReelPress={handleReelPress}
        onLoadMore={loadMoreReels}
        emptyMessage={searchText ? 'No results found' : 'No archived reels'}
      />
    );
  };

  return (

    <View className='flex-1 bg-primary-bg'>
      <ScreenHeader title='Archive' />

      {/* Tabs */}
      <View className='flex-row items-center gap-4 mx-4 mt-2 mb-2 '>
        <TouchableOpacity
          onPress={() => setActiveTab('stories')}
          className={`flex-row items-center px-4 py-2 rounded-lg ${activeTab === 'stories' ? 'bg-white-alpha' : 'bg-transparent'
            }`}>
          <StoriesIcon width={16} height={16} color={activeTab === 'stories' ? '#FFFFFF' : '#717171'} />
          <Text
            className={`ml-2 text-xs font-normal ${activeTab === 'stories' ? 'text-white opacity-100' : 'text-gray-400 '
              }`}>
            Stories
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('posts')}
          className={`flex-row items-center px-4 py-2 rounded-lg ${activeTab === 'posts' ? 'bg-white-alpha' : 'bg-transparent'
            }`}>
          <PostsIcon width={16} height={16} color={activeTab === 'posts' ? '#FFFFFF' : '#717171'} />
          <Text
            className={`ml-2 text-xs font-normal ${activeTab === 'posts' ? 'text-white opacity-100' : 'text-gray-400 '
              }`}>
            Posts
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('reels')}
          className={`flex-row items-center px-4 py-2 rounded-lg ${activeTab === 'reels' ? 'bg-white-alpha' : 'bg-transparent'
            }`}>
          <ReelsIcon width={16} height={16} color={activeTab === 'reels' ? '#FFFFFF' : '#717171'} />
          <Text
            className={`ml-2 text-xs font-normal ${activeTab === 'reels' ? 'text-white opacity-100' : 'text-gray-400 '
              }`}>
            Reels
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View className='flex-1 mt-2'>
        {activeTab === 'stories' && renderStoriesTab()}
        {activeTab === 'posts' && renderPostsTab()}
        {activeTab === 'reels' && renderReelsTab()}
      </View>
    </View>
  );
}

export default ArchiveScreen;
