import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import ScreenHeader from 'components/screen-header';
import SearchReels from 'components/search-reels';
import UserAvatar from 'components/avatar/user';
import {
  fetchStoryLikes,
  fetchStoryViewsByCountry,
  fetchStoryViewsByCity,
  fetchStoryShares
} from 'services/stories/analytics';

import ViewIcon from 'assets/svgs/story-stats/view.svg';
import LikeIcon from 'assets/svgs/story-stats/like.svg';
import ShareIcon from 'assets/svgs/story-stats/reports.svg';
import MessageIcon from 'assets/svgs/story-stats/message.svg';
import UserIcon from 'assets/svgs/story-stats/user-plus.svg';
import LikeUserIcon from 'assets/svgs/story-stats/like-user.svg';
import useFollow from 'services/user/use-follow';

interface LikeItem {
  user_id: string;
  username: string;
  nickname: string;
  profile_photo: string;
  is_follower: boolean;
  is_following: boolean;
}

interface ShareItem {
  user_id: string;
  username: string;
  nickname: string;
  profile_photo: string;
  share_type: 'EXTERNAL' | 'STORY_RESHARE';
  shared_at: string;
}

interface ViewByCountry {
  country: string;
  views: number;
}

interface ViewByCity {
  city: string;
  state: string;
  country: string;
  views: number;
}

function StoryStatsScreen({ navigation, route }: any) {
  const storyId: string | undefined = route?.params?.storyId;
  const { mutateAsync: follow } = useFollow();

  const [activeTab, setActiveTab] = useState<'views' | 'likes' | 'reports'>('views');
  const [searchValue, setSearchValue] = useState('');
  const [searchReportsValue, setSearchReportsValue] = useState('');

  const [likes, setLikes] = useState<LikeItem[]>([]);
  const [viewsByCountry, setViewsByCountry] = useState<ViewByCountry[]>([]);
  const [viewsByCity, setViewsByCity] = useState<ViewByCity[]>([]);
  const [shares, setShares] = useState<ShareItem[]>([]);

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [likesLoading, setLikesLoading] = useState(false);
  const [viewsLoading, setViewsLoading] = useState(false);
  const [sharesLoading, setSharesLoading] = useState(false);

  // ===========================
  // Load functions
  // ===========================
  const loadLikes = useCallback(
    async (pageNum = 1, search = '') => {
      if (!storyId || likesLoading) return;
      setLikesLoading(true);
      try {
        const res = await fetchStoryLikes(Number(storyId), pageNum, 20, search);
        if (res?.success) {
          setLikes(prev => (pageNum === 1 ? res.data || [] : [...prev, ...(res.data || [])]));
          setHasMore((res.data || []).length === 20);
        }
      } catch (error) {
        console.error('Error loading likes:', error);
      } finally {
        setLikesLoading(false);
      }
    },
    [storyId]
  );

  const loadShares = useCallback(
    async (pageNum = 1, search = '') => {
      if (!storyId || sharesLoading) return;
      setSharesLoading(true);
      try {
        const res = await fetchStoryShares(storyId, pageNum, 20, search);
        if (res?.success) {
          setShares(prev => (pageNum === 1 ? res.data || [] : [...prev, ...(res.data || [])]));
          setHasMore((res.data || []).length === 20);
        }
      } catch (error) {
        console.error('Error loading shares:', error);
      } finally {
        setSharesLoading(false);
      }
    },
    [storyId]
  );

  const loadViewsByCountry = useCallback(async () => {
    if (!storyId || viewsLoading) return;
    setViewsLoading(true);
    try {
      const res = await fetchStoryViewsByCountry(storyId);
      if (res?.success) setViewsByCountry(res.data || []);
    } catch (error) {
      console.error('Error loading views by country:', error);
      setViewsByCountry([]);
    } finally {
      setViewsLoading(false);
    }
  }, [storyId]);

  const loadViewsByCity = useCallback(async () => {
    if (!storyId || viewsLoading) return;
    setViewsLoading(true);
    try {
      const res = await fetchStoryViewsByCity(storyId);
      if (res?.success) setViewsByCity(res.data || []);
    } catch (error) {
      console.error('Error loading views by city:', error);
      setViewsByCity([]);
    } finally {
      setViewsLoading(false);
    }
  }, [storyId]);

  // ===========================
  // Search handlers
  // ===========================
  const handleSearch = useCallback(
    (value: string) => {
      setSearchValue(value);
      setPage(1);
      setLikes([]);
      loadLikes(1, value);
    },
    [loadLikes]
  );

  const handleSearchReports = useCallback(
    (value: string) => {
      setSearchReportsValue(value);
      setPage(1);
      setShares([]);
      loadShares(1, value);
    },
    [loadShares]
  );

  // ===========================
  // Pagination handler
  // ===========================
  const handleLoadMore = useCallback(() => {
    if (!hasMore) return;
    const nextPage = page + 1;
    setPage(nextPage);


    if (activeTab === 'likes') loadLikes(nextPage, searchValue);
    if (activeTab === 'reports') loadShares(nextPage, searchReportsValue);


  }, [activeTab, hasMore, loadLikes, loadShares, page, searchReportsValue, searchValue]);

  // ===========================
  // Tab data loading
  // ===========================
  const loadTabData = useCallback(() => {
    if (!storyId) return;
    if (activeTab === 'likes') loadLikes(1, searchValue);
    if (activeTab === 'views') {
      loadViewsByCountry();
      loadViewsByCity();
    }
    if (activeTab === 'reports') loadShares(1, searchReportsValue);
  }, [activeTab, storyId, loadLikes, loadShares, loadViewsByCountry, loadViewsByCity, searchValue, searchReportsValue]);

  useFocusEffect(
    useCallback(() => {
      loadTabData();
    }, [loadTabData])
  );

  // ===========================
  // Followers handler
  // ===========================
  const fetchFollowers = useCallback(
    async (userId: string) => {
      try {
        const res = await follow(userId);
        if (res?.success) {
          setLikes(prev =>
            prev.map(item =>
              item.user_id === userId ? { ...item, is_following: true } : item
            )
          );
          await loadLikes(1, searchValue);
        }
      } catch (error) {
        console.error(error);
      }
    },
    [follow, loadLikes, searchValue]
  );

  // ===========================
  // Navigation to user
  // ===========================
  const handleNavigateToUser = useCallback(
    (userId: string) => {
      navigation.navigate('PublicProfile', { screen: 'Profile', params: { id: userId, save: true } });
    },
    [navigation]
  );

  // ===========================
  // Tabs config
  // ===========================
  const tabs = [
    {
      title: 'Views',
      query: 'views',
      icon: <ViewIcon />,
      onPress: () => setActiveTab('views')
    },
    {
      title: 'Likes',
      query: 'likes',
      icon: <LikeIcon />,
      onPress: () => setActiveTab('likes')
    },
    {
      title: 'Reposts',
      query: 'reports',
      icon: <ShareIcon />,
      onPress: () => setActiveTab('reports')
    }
  ];

  // ===========================
  // Render functions
  // ===========================
  const renderLikeItem = useCallback(
    ({ item }: { item: LikeItem }) => (<View className='flex-row items-center justify-between my-[10px]'>
      <TouchableOpacity className='flex-row items-center' onPress={() => handleNavigateToUser(item.user_id)}> <View className='relative'>
        <UserAvatar category='GRAY' className='w-10 h-10' source={{ uri: item.profile_photo }} /> <View className='absolute w-[18px] h-[18px] justify-center items-center bg-[#E63855] rounded-40 bottom-[-4px] right-[0px]'> <LikeUserIcon /> </View> </View> <View className='ml-4'> <Text className='font-inter font-normal text-[15px] text-lm-primary'>{item.username}</Text> </View> </TouchableOpacity> <View>
        {(item.is_follower && item.is_following) || item.is_following ? (
          <TouchableOpacity
            onPress={() => {
              navigation.navigate('BottomTabs', {
                screen: 'ChatsStack',
                params: { screen: 'Messages', params: { chatUser: '', userId: item.user_id || '' } }
              });
            }}> <MessageIcon /> </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => fetchFollowers(item.user_id)}> <UserIcon /> </TouchableOpacity>
        )} </View> </View>
    ),
    [fetchFollowers, handleNavigateToUser, navigation]
  );

  const renderShareItem = useCallback(
    ({ item }: { item: ShareItem }) => (<View className='flex-row items-center justify-between my-[10px]'>
      <TouchableOpacity className='flex-row items-center' onPress={() => handleNavigateToUser(item.user_id)}> <View className='relative'>
        <UserAvatar category='GRAY' className='w-10 h-10' source={{ uri: item.profile_photo }} /> <View className='absolute w-[18px] h-[18px] justify-center items-center bg-[#4E8B37] rounded-40 bottom-[-4px] right-[0px]'> <ShareIcon /> </View> </View> <View className='ml-4 flex-1'> <Text className='font-inter font-normal text-[15px] text-lm-primary'>{item.username}</Text> </View> </TouchableOpacity> <View>
        {(item?.is_follower && item?.is_following) || item?.is_following ? (
          <TouchableOpacity
            onPress={() => {
              navigation.navigate('BottomTabs', {
                screen: 'ChatsStack',
                params: { screen: 'Messages', params: { chatUser: '', userId: item.user_id || '' } }
              });
            }}> <MessageIcon /> </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => fetchFollowers(item.user_id)}> <UserIcon /> </TouchableOpacity>
        )} </View> </View>
    ),
    [fetchFollowers, handleNavigateToUser, navigation]
  );

  // ===========================
  // Render UI
  // ===========================
  return (
    <SafeAreaView className='flex-1' edges={['left', 'right', 'bottom']}>
      <ScreenHeader title='Story stats' customHandle={() => navigation.goBack()} rightElement={null} st='flex-row justify-between' textStyles='text-center' /> <View className='px-4 flex-1'> <View className='flex-row items-center gap-2 mb-4'>
        {tabs.map((tab, index) => (
          <TouchableOpacity
            key={index}
            className={`flex-row items-center py-3 px-[7px] rounded-xl ${activeTab === tab.query ? 'bg-blue-2' : ''}`}
            onPress={tab.onPress}
          > <View className='flex-row items-center gap-2'>
              {React.cloneElement(tab.icon, { stroke: activeTab === tab.query ? 'white' : '#8E8E93' })}
              <Text className={`font-inter text-[15px] ${activeTab === tab.query ? 'text-lm-primary' : 'text-gray-20'}`}>{tab.title}</Text> </View> </TouchableOpacity>
        ))} </View>
        {activeTab === 'likes' && (
          <>
            <View className='mb-4'>
              <SearchReels placeholder='Search by username or nickname' value={searchValue} handleChange={handleSearch} />
            </View>
            <FlatList
              data={likes}
              renderItem={renderLikeItem}
              keyExtractor={item => item.user_id.toString()}
              showsVerticalScrollIndicator={false}
              onEndReached={handleLoadMore}
              windowSize={5}
              onEndReachedThreshold={0.5}
              ListFooterComponent={likesLoading ? <Text className='text-center py-4 text-gray-20'>Loading...</Text> : null}
              ListEmptyComponent={!likesLoading ? <Text className='text-center py-8 text-gray-20'>No likes found</Text> : null}
            />
          </>
        )}

        {activeTab === 'views' && (
          <>
            <View className='mb-4'>
              <Text className='font-inter text-lg font-semibold text-lm-primary mb-2'>Viewers by country</Text>
              {viewsLoading ? <Text className='text-center py-4 text-gray-20'>Loading...</Text> : viewsByCountry.length > 0 ? (
                viewsByCountry.map((item, idx) => (
                  <View key={idx} className='flex-row items-center justify-between bg-gray-8 rounded-lg p-3'>
                    <Text className='font-inter text-sm font-medium text-lm-primary'>{item.country}</Text>
                    <Text className='font-inter text-sm font-medium text-gray-20'>{item.views} views</Text>
                  </View>
                ))
              ) : <Text className='text-center py-4 text-gray-20'>No country data available</Text>}
            </View>

            <View className='mb-4'>
              <Text className='font-inter text-lg font-semibold text-lm-primary mb-2'>Viewers by cities</Text>
              {viewsLoading ? <Text className='text-center py-4 text-gray-20'>Loading...</Text> : viewsByCity.length > 0 ? (
                viewsByCity.map((item, idx) => (
                  <View key={idx} className='flex-row items-center justify-between bg-gray-8 rounded-lg p-3'>
                    <View className='flex-1'>
                      <Text className='font-inter text-sm font-medium text-lm-primary'>{item.city}, {item.state}</Text>
                      <Text className='font-inter text-xs text-gray-20'>{item.country}</Text>
                    </View>
                    <Text className='font-inter text-sm font-medium text-gray-20'>{item.views} views</Text>
                  </View>
                ))
              ) : <Text className='text-center py-4 text-gray-20'>No city data available</Text>}
            </View>
          </>
        )}

        {activeTab === 'reports' && (
          <>
            <View className='mb-4'>
              <SearchReels placeholder='Search by username or nickname' value={searchReportsValue} handleChange={handleSearchReports} />
            </View>
            <FlatList
              data={shares}
              renderItem={renderShareItem}
              keyExtractor={item => item.user_id}
              showsVerticalScrollIndicator={false}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.5}
              windowSize={5}
              ListFooterComponent={sharesLoading ? <Text className='text-center py-4 text-gray-20'>Loading...</Text> : null}
              ListEmptyComponent={!sharesLoading ? <Text className='text-center py-8 text-gray-20'>No shares found</Text> : null}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

export default StoryStatsScreen;
