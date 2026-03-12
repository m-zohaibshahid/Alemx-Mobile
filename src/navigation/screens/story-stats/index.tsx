import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, FlatList, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import ScreenHeader from 'components/screen-header';
import SearchReels from 'components/search-reels';
import UserAvatar from 'components/avatar/user';
import {
  fetchStoryLikes,
  fetchStoryViewsByCountry,
  fetchStoryViewsByCity,
  fetchStoryShares,
  useStoryAnalytics
} from 'services/stories/analytics';

// icon
import ViewIcon from 'assets/svgs/story-stats/view.svg';
import LikeIcon from 'assets/svgs/story-stats/like.svg';
import ShareIcon from 'assets/svgs/story-stats/reports.svg';
import MessageIcon from 'assets/svgs/story-stats/message.svg';
import UserIcon from 'assets/svgs/story-stats/user-plus.svg';
import LikeUserIcon from 'assets/svgs/story-stats/like-user.svg';
import useFollow from 'services/user/use-follow';

type FilterType = 'ALL_TIME' | 'THIS_MONTH' | 'THIS_WEEK' | 'TODAY';

function StoryStatsScreen({ navigation, route }: any) {
  const storyId: string | undefined = route?.params?.storyId;
  const { mutateAsync: follow } = useFollow();
  const [activeTab, setActiveTab] = useState<'views' | 'likes' | 'reports'>(
    'views'
  );
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('THIS_WEEK');
  const [searchValue, setSearchValue] = useState('');

  // Fetch story analytics with filter
  const { data: analyticsData, isLoading: analyticsLoading } = useStoryAnalytics(
    storyId || '',
    selectedFilter
  );
  const [likes, setLikes] = useState<
    {
      user_id: string;
      username: string;
      nickname: string;
      profile_photo: string;
      is_follower: boolean;
      is_following: boolean;
    }[]
  >([]);
  const [viewsByCountry, setViewsByCountry] = useState<
    {
      country: string;
      views: number;
    }[]
  >([]);
  const [viewsByCity, setViewsByCity] = useState<
    {
      city: string;
      state: string;
      country: string;
      views: number;
    }[]
  >([]);
  const [shares, setShares] = useState<
    {
      user_id: string;
      username: string;
      nickname: string;
      profile_photo: string;
      share_type: 'EXTERNAL' | 'STORY_RESHARE';
      shared_at: string;
    }[]
  >([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const tabs = [
    {
      title: 'Views',
      query: 'views',
      icon: <ViewIcon />,
      onPress: () => {
        setActiveTab('views');
      }
    },
    {
      title: 'Likes',
      query: 'likes',
      icon: <LikeIcon />,
      onPress: () => {
        setActiveTab('likes');
      }
    },
    {
      title: 'Reposts',
      query: 'reports',
      icon: <ShareIcon />,
      onPress: () => {
        setActiveTab('reports');
      }
    }
  ];

  const loadLikes = useCallback(
    async (pageNum = 1, search = '') => {
      if (!storyId) return;

      setLoading(true);
      try {
        const res = await fetchStoryLikes(storyId, pageNum, 20, search);
        if (res?.success) {
          if (pageNum === 1) {
            setLikes(res.data || []);
          } else {
            setLikes(prev => [...prev, ...(res.data || [])]);
          }

          setHasMore((res.data || []).length === 20);
        }
      } catch (error) {
        console.error('Error loading likes:', error);
      } finally {
        setLoading(false);
      }
    },
    [storyId]
  );

  const loadViewsByCountry = useCallback(async () => {
    if (!storyId) return;

    setLoading(true);
    try {
      const res = await fetchStoryViewsByCountry(String(storyId));
      if (res?.success) {
        setViewsByCountry(res.data || []);
      }
    } catch (error: any) {
      console.error('Error loading views by country:', error.response.data);
      setViewsByCountry([]);
    } finally {
      setLoading(false);
    }
  }, [storyId]);

  const loadViewsByCity = useCallback(async () => {
    if (!storyId) return;

    setLoading(true);
    try {
      const res = await fetchStoryViewsByCity(String(storyId));
      if (res?.success) {
        setViewsByCity(res.data || []);
      }
    } catch (error: any) {
      console.error('Error loading views by city:', error.response.data);
      setViewsByCity([]);
    } finally {
      setLoading(false);
    }
  }, [storyId]);

  const loadShares = useCallback(
    async (pageNum = 1) => {
      if (!storyId) return;

      setLoading(true);
      try {
        const res = await fetchStoryShares(storyId, pageNum, 20, '');
        if (res?.success) {
          if (pageNum === 1) {
            setShares(res.data || []);
          } else {
            setShares(prev => [...prev, ...(res.data || [])]);
          }
          setHasMore((res.data || []).length === 20);
        }
      } catch (error) {
        console.error('Error loading shares:', error);
        setShares([]);
      } finally {
        setLoading(false);
      }
    },
    [storyId]
  );

  const handleSearch = useCallback(
    (value: string) => {
      setSearchValue(value);
      setPage(1);
      setLikes([]);
      loadLikes(1, value);
    },
    [loadLikes]
  );

  useEffect(() => {
    if (!storyId) return;

    if (activeTab === 'likes') {
      loadLikes(1, searchValue);
    } else if (activeTab === 'views') {
      loadViewsByCountry();
      loadViewsByCity();
    } else if (activeTab === 'reports') {
      loadShares(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, storyId]);

  const handleLoadMore = useCallback(() => {
    if (hasMore && !loading) {
      const nextPage = page + 1;
      setPage(nextPage);

      if (activeTab === 'likes') {
        loadLikes(nextPage, searchValue);
      } else if (activeTab === 'reports') {
        loadShares(nextPage);
      }
    }
  }, [hasMore, loading, page, searchValue, loadLikes, loadShares, activeTab]);

  // Оновлюємо дані при поверненні на екран
  useFocusEffect(
    useCallback(() => {
      if (!storyId) return;

      if (activeTab === 'likes') {
        loadLikes(1, searchValue);
      } else if (activeTab === 'views') {
        loadViewsByCountry();
        loadViewsByCity();
      } else if (activeTab === 'reports') {
        loadShares(1);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [storyId, activeTab])
  );

  const handleNavigateToUser = useCallback((userId: string) => {
    navigation.navigate('PublicProfile', {
      screen: 'Profile',
      params: {
        id: userId,
        save: true
      }
    });
  }, [navigation]);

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
        console.log('error', error);
      }
    },
    [follow, loadLikes, searchValue]
  );

  const renderLikeItem = useCallback(
    ({ item }: { item: any }) => (
      <View className='flex-row items-center justify-between my-[10px]'>
        <TouchableOpacity
          className='flex-row items-center'
          onPress={() => {
            handleNavigateToUser(item.user_id);
          }}>
          <View className='relative'>
            <UserAvatar
              category={'GRAY'}
              className='w-10 h-10'
              source={{ uri: item.profile_photo }}
            />
            {/* <LikeUserIcon className='absolute bottom-[-4px] right-[-4px]' /> */}
          </View>
          <View className='ml-4'>
            <Text className='font-inter font-normal text-[15px] text-lm-primary'>
              {item.username}
            </Text>
          </View>
        </TouchableOpacity>
        <View>
          {(item.is_follower && item.is_following) || item.is_following ? (
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('BottomTabs', {
                  screen: 'ChatsStack',
                  params: {
                    screen: 'Messages',
                    params: {
                      chatUser: '',
                      userId: item.user_id || ''
                    }
                  }
                });
              }}>
              <MessageIcon />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => {
                fetchFollowers(item.user_id);
              }}>
              <UserIcon />
            </TouchableOpacity>
          )}
        </View>
      </View>
    ),
    [fetchFollowers, handleNavigateToUser, navigation]
  );

  const renderShareItem = useCallback(
    ({ item }: { item: any }) => (
      <View className='flex-row items-center justify-between my-[10px]'>
        <TouchableOpacity
          className='flex-row items-center'
          onPress={() => {
            handleNavigateToUser(item.user_id);
          }}>
          <View className='relative'>
            <UserAvatar
              category={'GRAY'}
              className='w-10 h-10'
              source={{ uri: item.profile_photo }}
            />
            <ShareIcon className='absolute bottom-[-4px] right-[-4px]' />
          </View>
          <View className='ml-4 flex-1'>
            <Text className='font-inter font-normal text-[15px] text-lm-primary'>
              {item.username}
            </Text>
            <Text className='font-inter text-xs text-gray-20 mt-1'>
              {item.share_type === 'EXTERNAL'
                ? 'Shared externally'
                : 'Reshared story'}
            </Text>
            <Text className='font-inter text-xs text-gray-20'>
              {new Date(item.shared_at).toLocaleDateString()}
            </Text>
          </View>
        </TouchableOpacity>
        <View>
          {(item.is_follower && item.is_following) || item.is_following ? (
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('BottomTabs', {
                  screen: 'ChatsStack',
                  params: {
                    screen: 'Messages',
                    params: {
                      chatUser: '',
                      userId: item.user_id || ''
                    }
                  }
                });
              }}>
              <MessageIcon />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => {
                fetchFollowers(item.user_id);
              }}>
              <UserIcon />
            </TouchableOpacity>
          )}
        </View>
      </View>
    ),
    [fetchFollowers, handleNavigateToUser, navigation]
  );

  const filters: { label: string; value: FilterType }[] = [
    { label: 'ALL TIME', value: 'ALL_TIME' },
    { label: 'THIS MONTH', value: 'THIS_MONTH' },
    { label: 'THIS WEEK', value: 'THIS_WEEK' },
    { label: 'TODAY', value: 'TODAY' },
  ];

  const overviewStats = [
    {
      icon: <ViewIcon width={20} height={20} />,
      label: 'Views',
      value: analyticsData?.data?.total_views ?? 0,
      periodValue: analyticsData?.data?.period_views ?? 0
    },
    {
      icon: <LikeIcon width={20} height={20} />,
      label: 'Likes',
      value: analyticsData?.data?.total_likes ?? 0,
      periodValue: analyticsData?.data?.period_likes ?? 0
    },
    {
      icon: <MessageIcon width={20} height={20} />,
      label: 'Replies',
      value: analyticsData?.data?.total_comments ?? 0,
      periodValue: analyticsData?.data?.period_comments ?? 0
    },
    {
      icon: <ShareIcon width={20} height={20} />,
      label: 'Reposts',
      value: analyticsData?.data?.total_shares ?? 0,
      periodValue: analyticsData?.data?.period_shares ?? 0
    },
  ];

  return (
    <SafeAreaView className='flex-1' edges={['left', 'right', 'bottom']}>
      <ScreenHeader
        title='Story stats'
        customHandle={() => navigation.goBack()}
        rightElement={null}
        st='flex-row justify-between'
        textStyles='text-center'
      />

      <ScrollView className='flex-1' showsVerticalScrollIndicator={false}>
        <View className='px-4 flex-1'>
          {/* Filter Buttons */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="flex-row mb-4"
            contentContainerStyle={{ gap: 8 }}
          >
            {filters.map((filter) => (
              <TouchableOpacity
                key={filter.value}
                onPress={() => setSelectedFilter(filter.value)}
                className={`px-3 py-2 rounded-lg ${selectedFilter === filter.value
                  ? 'bg-blue-600'
                  : 'bg-gray-800'
                  }`}
              >
                <Text
                  className={`text-xs font-medium ${selectedFilter === filter.value
                    ? 'text-white'
                    : 'text-gray-400'
                    }`}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Overview Stats */}
          <View className='mb-4'>
            <Text className='font-inter text-lg font-semibold text-lm-primary mb-3'>
              Overview
            </Text>
            <View className='flex-row flex-wrap justify-between'>
              {overviewStats.map((stat, index) => (
                <View
                  key={index}
                  className='w-[48%] bg-gray-800 rounded-xl p-4 mb-3'
                >
                  <View className='mb-3'>
                    {stat.icon}
                  </View>
                  <Text className='text-gray-400 text-xs mb-1'>{stat.label}</Text>
                  <Text className='text-white text-xl font-bold mb-1'>
                    {analyticsLoading ? '...' : stat.value.toLocaleString()}
                  </Text>
                  <Text className='text-gray-500 text-xs'>
                    {selectedFilter !== 'ALL_TIME' && `+${stat.periodValue.toLocaleString()} this period`}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Tabs */}
          <View className='flex-row items-center gap-2 mb-4'>
            {tabs.map((tab, index) => (
              <TouchableOpacity
                key={index}
                className={`flex-row items-center py-3 px-[7px] rounded-xl ${activeTab === tab.query && 'bg-blue-2'
                  }`}
                onPress={tab.onPress}>
                <View className='flex-row items-center gap-2'>
                  {React.cloneElement(tab.icon, {
                    stroke: activeTab === tab.query ? 'white' : '#8E8E93'
                  })}
                  <Text
                    className={`font-inter text-[15px] ${activeTab === tab.query ? 'text-lm-primary' : 'text-gray-20'
                      }`}>
                    {tab.title}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {activeTab === 'likes' && (
            <>
              <View className='mb-4'>
                <SearchReels
                  value={searchValue}
                  handleChange={handleSearch}
                  placeholder='Search by username or nickname'
                />
              </View>
              <FlatList
                data={likes}
                renderItem={renderLikeItem}
                keyExtractor={item => item.user_id.toString()}
                showsVerticalScrollIndicator={false}
                onEndReached={handleLoadMore}
                windowSize={5}
                onEndReachedThreshold={0.5}
                ListFooterComponent={
                  loading ? (
                    <View className='py-4'>
                      <Text className='text-center text-gray-20'>Loading...</Text>
                    </View>
                  ) : null
                }
                ListEmptyComponent={
                  !loading ? (
                    <View className='py-8'>
                      <Text className='text-center text-gray-20'>
                        No likes found
                      </Text>
                    </View>
                  ) : null
                }
              />
            </>
          )}

          {activeTab === 'views' && (
            <>
              <View className='mb-4'>
                <Text className='font-inter text-lg font-semibold text-lm-primary mb-2'>
                  Viewers by country
                </Text>
                {loading ? (
                  <View className='py-4'>
                    <Text className='text-center text-gray-20'>Loading...</Text>
                  </View>
                ) : viewsByCountry.length > 0 ? (
                  <View>
                    {viewsByCountry.map((item, index) => (
                      <View
                        key={index}
                        className='flex-row items-center justify-between bg-gray-8 rounded-lg p-3 mb-2'>
                        <Text className='font-inter text-sm font-medium text-lm-primary'>
                          {item.country}
                        </Text>
                        <Text className='font-inter text-sm font-medium text-gray-20'>
                          {item.views} views
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text className='text-center text-gray-20 py-4'>
                    No country data available
                  </Text>
                )}
              </View>

              <View className='mb-4'>
                <Text className='font-inter text-lg font-semibold text-lm-primary mb-2'>
                  Viewers by cities
                </Text>
                {loading ? (
                  <View className='py-4'>
                    <Text className='text-center text-gray-20'>Loading...</Text>
                  </View>
                ) : viewsByCity.length > 0 ? (
                  <View>
                    {viewsByCity.map((item, index) => (
                      <View
                        key={index}
                        className='flex-row items-center justify-between bg-gray-8 rounded-lg p-3 mb-2'>
                        <View className='flex-1'>
                          <Text className='font-inter text-sm font-medium text-lm-primary'>
                            {item.city}, {item.state}
                          </Text>
                          <Text className='font-inter text-xs text-gray-20'>
                            {item.country}
                          </Text>
                        </View>
                        <Text className='font-inter text-sm font-medium text-gray-20'>
                          {item.views} views
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text className='text-center text-gray-20 py-4'>
                    No city data available
                  </Text>
                )}
              </View>
            </>
          )}

          {activeTab === 'reports' && (
            <>
              <View className='mb-4'>
                <Text className='font-inter text-lg font-semibold text-lm-primary mb-2'>
                  Users who shared this story
                </Text>
              </View>
              <FlatList
                data={shares}
                renderItem={renderShareItem}
                keyExtractor={item => item.user_id}
                showsVerticalScrollIndicator={false}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                windowSize={5}
                ListFooterComponent={
                  loading ? (
                    <View className='py-4'>
                      <Text className='text-center text-gray-20'>Loading...</Text>
                    </View>
                  ) : null
                }
                ListEmptyComponent={
                  !loading ? (
                    <View className='py-8'>
                      <Text className='text-center text-gray-20'>
                        No shares found
                      </Text>
                    </View>
                  ) : null
                }
              />
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default StoryStatsScreen;
