import React, { useMemo, useState, useCallback, useRef } from 'react';
import { View, FlatList, TouchableOpacity, Text, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps } from '@react-navigation/native';
import {
  MyProfileStackScreenProps,
  RootStackScreenProps
} from 'types/navigation';
import SearchBar from 'components/ui/search-bar';
import ProfilePosts from 'components/profile-posts';
import ReelsGrid from 'components/reels-grid';
import useUser from 'store/user';
import useSavePosts from 'services/posts/save-posts';
import useSavedReels from 'services/reels/get-saved-reels';
import useBookmarkedUsers from 'services/user/get-bookmarked-users';
import LoadingModal from 'components/modals/loading';
import TextSecondary from 'components/typography/text-secondary';
import UserAvatar from 'components/avatar/user';
import { removeFromBookmarksReel } from 'services/reels/add-to-bookmarks';
import { removeFromBookmarkUser } from 'services/user/bookmark-user';
import { removebookmarksPost } from 'services/posts/bookmarks-post';
import { showSuccessToast } from 'lib/utils/toast';
import PostsIcon from 'assets/svgs/post-notification.svg';
import ReelsIcon from 'assets/svgs/reelsIcon.svg';
import UsersIcon from 'assets/svgs/group-people-2.svg';
import CloseIcon from 'assets/svgs/close.svg';
import GeneralModal from 'components/GeneralModal';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import ScreenHeader from 'components/screen-header';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'SavedPosts'>
>;

type TabType = 'posts' | 'reels' | 'people';

const { width } = Dimensions.get('window');
const REEL_CARD_WIDTH = (width - 48) / 2; // 2 columns with padding

function BookmarksScreen({ navigation }: ScreenProps) {
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('posts');
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [visiblePostIds, setVisiblePostIds] = useState<Set<number>>(new Set());
  const [itemToRemove, setItemToRemove] = useState<{
    type: 'post' | 'reel' | 'user';
    id: string;
  } | null>(null);
  const queryClient = useQueryClient();
  const user = useUser(state => state.user);

  // Posts data
  const {
    data: userPostData,
    isLoading: isLoadingUserPost,
    fetchNextPage: fetchNextPagePosts,
    hasNextPage: hasNextPagePosts,
    isFetchingNextPage: isFetchingNextPagePosts
  } = useSavePosts();

  // Reels data
  const {
    data: savedReelsData,
    isLoading: isLoadingReels,
    fetchNextPage: fetchNextPageReels,
    hasNextPage: hasNextPageReels,
    isFetchingNextPage: isFetchingNextPageReels
  } = useSavedReels();

  // People data
  const {
    data: bookmarkedUsersData,
    isLoading: isLoadingPeople,
    fetchNextPage: fetchNextPagePeople,
    hasNextPage: hasNextPagePeople,
    isFetchingNextPage: isFetchingNextPagePeople
  } = useBookmarkedUsers();

  // Filter posts by search
  const posts = useMemo(() => {
    const allPosts = userPostData?.pages.flatMap(page => page.data.posts) || [];
    if (!searchText.trim()) return allPosts;
    return allPosts.filter(post =>
      post.post.caption?.toLowerCase().includes(searchText.toLowerCase()) ||
      post.post.profile_data?.username?.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [userPostData, searchText]);

  // Filter reels by search - flatten pages and extract data array
  const reels = useMemo(() => {
    const allReels = savedReelsData?.pages.flatMap((page: any) => {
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
  }, [savedReelsData, searchText]);

  // Filter people by search
  const people = useMemo(() => {
    const allPeople = bookmarkedUsersData?.pages.flatMap(page => page.data.users) || [];
    if (!searchText.trim()) return allPeople;
    return allPeople.filter(person =>
      person.username?.toLowerCase().includes(searchText.toLowerCase()) ||
      person.nickname?.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [bookmarkedUsersData, searchText]);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  // Show confirmation modal before removing
  const handleShowRemoveConfirmation = useCallback((type: 'post' | 'reel' | 'user', id: string) => {
    setItemToRemove({ type, id });
    setConfirmModalVisible(true);
  }, []);

  // Handle confirmed removal
  const handleConfirmRemove = useCallback(async () => {
    if (!itemToRemove) return;

    try {
      if (itemToRemove.type === 'post') {
        await removebookmarksPost(itemToRemove.id);
        showSuccessToast('Post removed from bookmarks');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.savePosts] });
      } else if (itemToRemove.type === 'reel') {
        await removeFromBookmarksReel(itemToRemove.id);
        showSuccessToast('Reel removed from bookmarks');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.saveReels] });
      } else if (itemToRemove.type === 'user') {
        await removeFromBookmarkUser(itemToRemove.id);
        showSuccessToast('User removed from bookmarks');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.bookmarkedUsers] });
      }
      setConfirmModalVisible(false);
      setItemToRemove(null);
    } catch (error) {
      console.error('Error removing from bookmarks:', error);
      setConfirmModalVisible(false);
      setItemToRemove(null);
    }
  }, [itemToRemove, queryClient]);

  const handleCancelRemove = useCallback(() => {
    setConfirmModalVisible(false);
    setItemToRemove(null);
  }, []);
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
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50, // Item is considered visible when 50% is on screen
    minimumViewTime: 100, // Minimum time item must be visible (ms)
    waitForInteraction: false,
  }).current;
  const viewabilityConfigCallbackPairs = useRef([
    { viewabilityConfig, onViewableItemsChanged }
  ]).current;
  // Get confirmation modal title based on item type
  const getConfirmTitle = useCallback(() => {
    if (!itemToRemove) return 'Remove from bookmarks?';
    if (itemToRemove.type === 'post') return `Remove post from \n bookmarks?`;
    if (itemToRemove.type === 'reel') return `Remove reel from \n bookmarks?`;
    if (itemToRemove.type === 'user') return `Remove user from \n bookmarks?`;
    return 'Remove from bookmarks?';
  }, [itemToRemove]);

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

  const loadMorePeople = useCallback(() => {
    if (hasNextPagePeople && !isFetchingNextPagePeople) {
      fetchNextPagePeople();
    }
  }, [hasNextPagePeople, isFetchingNextPagePeople, fetchNextPagePeople]);

  // Render Posts Tab
  const renderPostsTab = () => {
    if (isLoadingUserPost && posts.length === 0) {
      return <LoadingModal />;
    }

    if (posts.length === 0) {
      return (
        <TextSecondary className='text-center mt-5'>
          {searchText ? 'No results found' : 'No bookmarked posts'}
        </TextSecondary>
      );
    }

    return (
      <FlatList
        data={posts.map(item => item.post)}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <ProfilePosts
            item={item}
            isSave
            onRemove={() => handleShowRemoveConfirmation('post', item.post_id)}
            isInView={visiblePostIds.has(item?.id)}
          />
        )}
        ListFooterComponent={isFetchingNextPagePosts ? <LoadingModal /> : null}
        onEndReached={loadMorePosts}
        onEndReachedThreshold={0.1}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}
        viewabilityConfigCallbackPairs={viewabilityConfigCallbackPairs}

      />
    );
  };

  // Handle reel press - navigate to ReelView
  const handleReelPress = useCallback((reelId: string) => {
    (navigation as any).navigate('BottomTabs', {
      screen: 'ReelsStack',
      params: {
        screen: 'ReelView',
        params: {
          reelId,
          returnTo: 'Bookmarks'
        }
      }
    });
  }, [navigation]);

  // Handle remove reel
  const handleRemoveReel = useCallback((reelId: string) => {
    handleShowRemoveConfirmation('reel', reelId);
  }, [handleShowRemoveConfirmation]);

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
        onRemoveReel={handleRemoveReel}
        showRemoveButton={true}
        emptyMessage={searchText ? 'No results found' : 'No bookmarked reels'}
      />
    );
  };

  // Render People Tab
  const renderPeopleTab = () => {
    if (isLoadingPeople && people.length === 0) {
      return <LoadingModal />;
    }

    if (people.length === 0) {
      return (
        <TextSecondary className='text-center mt-5'>
          {searchText ? 'No results found' : 'No bookmarked people'}
        </TextSecondary>
      );
    }

    return (
      <FlatList
        data={people}
        keyExtractor={(item) => item.user_id || item.id.toString()}
        renderItem={({ item }) => (
          <View className='flex-row items-center px-4 py-3 border-b border-gray-800 relative'>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('PublicProfile', {
                  screen: 'Profile',
                  params: { id: item.user_id }
                });
              }}
              className='flex-row items-center flex-1'>
              <UserAvatar
                source={{ uri: item.profile_photo }}
                className='w-12 h-12 mr-3'
                category='GRAY'
              />
              <View className='flex-1'>
                <Text className='text-white text-base font-medium'>
                  {item.username}
                </Text>
                {item.nickname && (
                  <Text className='text-gray-400 text-sm'>
                    @{item.nickname}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleShowRemoveConfirmation('user', item.user_id)}
              className='w-8 h-8 bg-black/50 rounded-full items-center justify-center'>
              <CloseIcon width={16} height={16} color='#FFFFFF' />
            </TouchableOpacity>
          </View>
        )}
        ListFooterComponent={isFetchingNextPagePeople ? <LoadingModal /> : null}
        onEndReached={loadMorePeople}
        onEndReachedThreshold={0.1}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  return (
    <SafeAreaView className='flex-1 bg-dm-primary' edges={['bottom']}>

      <ScreenHeader title='Bookmarks' />

      {/* Search Bar */}
      <View className='mt-4 mx-4'>
        <SearchBar
          value={searchText}
          handleValueChange={handleSearchValueChange}
        />
      </View>

      {/* Tabs */}
      <View className='flex-row items-center justify-between mx-4 mt-4 mb-2'>
        <TouchableOpacity
          onPress={() => setActiveTab('posts')}
          className={`flex-row items-center px-4 py-2 rounded-lg ${activeTab === 'posts' ? 'bg-white-alpha' : 'bg-transparent'
            }`}>
          <PostsIcon width={16} height={16} color={activeTab === 'posts' ? '#FFFFFF' : '#717171'} />
          <Text
            className={`ml-2 text-xs font-normal ${activeTab === 'posts' ? 'text-white opacity-100' : 'text-gray-400 opacity-30'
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
            className={`ml-2 text-xs font-normal ${activeTab === 'reels' ? 'text-white opacity-100' : 'text-gray-400 opacity-30'
              }`}>
            Reels
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('people')}
          className={`flex-row items-center px-4 py-2 rounded-lg ${activeTab === 'people' ? 'bg-white-alpha' : 'bg-transparent'
            }`}>
          <UsersIcon width={16} height={16} color={activeTab === 'people' ? '#FFFFFF' : '#717171'} />
          <Text
            className={`ml-2 text-xs font-normal ${activeTab === 'people' ? 'text-white opacity-100' : 'text-gray-400 opacity-30'
              }`}>
            People
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View className='flex-1 mt-2'>
        {activeTab === 'posts' && renderPostsTab()}
        {activeTab === 'reels' && renderReelsTab()}
        {activeTab === 'people' && renderPeopleTab()}
      </View>

      {/* Confirmation Modal */}
      <GeneralModal
        isOpen={confirmModalVisible}
        setIsOpen={setConfirmModalVisible}
        title={getConfirmTitle()}
        cancelText='Cancel'
        confirmText='Remove'
        onCancel={handleCancelRemove}
        onConfirm={handleConfirmRemove}
        confirmButtonColor='#FF8000'
      />
    </SafeAreaView>
  );
}

export default BookmarksScreen;

