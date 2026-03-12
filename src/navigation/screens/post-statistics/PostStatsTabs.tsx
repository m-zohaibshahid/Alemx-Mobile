import React, { useState, memo, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Image,
  TextInput,
  FlatList,
  ActivityIndicator,
  ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { RootStackScreenProps } from 'types/navigation';
import BackIcon from 'assets/svgs/arrow-left.svg';
import ViewsIcon from 'assets/svgs/eye.svg';
import LikesIcon from 'assets/svgs/heart.svg';
import RepostsIcon from 'assets/svgs/postIcon.svg';
import IconButton from 'components/icon-button';
import UserAvatar from 'components/avatar/user';
import LocationIcon from 'assets/svgs/location.svg';
import SearchIcon from 'assets/svgs/search-feed/search.svg';
import PersonIcon from 'assets/svgs/person.svg';
import { useViewsByCountry, useViewsByCity, useRepostUsers, useComprehensiveStatistics, usePostData } from 'services/posts/post-statistics';
import useWhoLikesPost from 'services/posts/who-likes-post';
import MessageIcon from 'assets/svgs/message.svg';
import useFollow from 'services/user/use-follow';
import useUser from 'store/user';
import { useAppToast } from 'wallet/common/components/AppToast/useAppToast';


const StatUserItem = memo(({ item }: { item: any }) => {
  const {showSuccess, showError} = useAppToast()
  const [isFollowing, setIsFollowing] = useState(item.is_following);
  const { mutate: followUser } = useFollow();
  const navigation = useNavigation<any>();
  const currentUser = useUser(state => state.user);

  const isMe = currentUser?.id === item.user_id || currentUser?.user_id === item.user_id;

  const handleMessage = () => {
    navigation.navigate('BottomTabs', {
      screen: 'ChatsStack',
      params: {
        screen: 'Messages',
        params: {
          userId: item.user_id,
        },
      },
    });
  };

  const handleFollow = () => {
    followUser(item.user_id, {
      onSuccess: () => {
        showSuccess('User followed successfully');
        setIsFollowing(true);
      },
      onError: () => {
        showError('Failed to follow user');
      }
    });
  };

  return (
    <View className="flex-row items-center justify-between py-3 px-4 border-b border-brdr-primary-dm">
      <TouchableOpacity 
        className="flex-row items-center flex-1"
        onPress={() => navigation.navigate('PublicProfile', { screen: 'Profile', params: { id: item.user_id } })}
      >
        <UserAvatar
          category="GRAY"
          className="w-10 h-10"
          source={{ uri: item.profile_photo }}
        />
        <View className="ml-3 flex-1">
          <Text className="font-inter text-sm font-semibold text-txt-dm-primary">
            {item.nickname}
          </Text>
          <Text className="font-inter text-xs text-gray-6">
            @{item.username}
          </Text>
        </View>
      </TouchableOpacity>

      {!isMe && (
        <TouchableOpacity 
          className="p-2" 
          onPress={isFollowing ? handleMessage : handleFollow}
        >
          {isFollowing ? (
            <MessageIcon color="#717171" width={20} height={20} />
          ) : (
            <PersonIcon color="#717171" width={20} height={20} />
          )}
        </TouchableOpacity>
      )}
    </View>
  );
});
StatUserItem.displayName = 'StatUserItem';
const { width } = Dimensions.get('window');

type TabType = 'views' | 'likes' | 'reposts';

interface PostStatisticsRouteParams {
  postId: string;
  numericId?: string;
  postData?: {
    views: number;
    likes: number;
    reposts: number;
    replies: number;
  };
}

function PostStatsTabs() {
  const navigation = useNavigation();
  const route = useRoute<RootStackScreenProps<'PostStatistics'>['route']>();
  const { postId, numericId, postData: routePostData } = route.params as PostStatisticsRouteParams;

  const [activeTab, setActiveTab] = useState<TabType>('views');
  const [searchText, setSearchText] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'year' | 'month' | 'week'>('year');

  // API hooks - fetch all data from API
  const { data: viewsByCountryData, isLoading: countryLoading, error: countryError } = useViewsByCountry(postId);
  const { data: viewsByCityData, isLoading: cityLoading, error: cityError } = useViewsByCity(postId);
  const { data: likedUsersData, isLoading: likesLoading, error: likesError } = useWhoLikesPost(postId, true);
  const { data: repostedUsersData, isLoading: repostsLoading, error: repostsError } = useRepostUsers(postId, searchText);

  // Get comprehensive statistics from API
  const { data: apiStatistics, isLoading: statisticsLoading } = useComprehensiveStatistics(postId);

  // Get post data for user info
  const { data: postData, isLoading: postLoading } = usePostData(numericId || postId);

  // Extract data from API responses
  const viewsByCountry = viewsByCountryData?.data || [];
  const viewsByCity = viewsByCityData?.data || [];
  const likedUsers = likedUsersData?.data || [];
  const repostedUsers = repostedUsersData?.data || [];

  // Calculate timeframe-based statistics
  const calculateTimeframeStats = () => {
    if (!postData?.data?.post?.created) {
      return { views: 0, likes: 0, reposts: 0, replies: 0 };
    }

    const postDate = new Date(postData.data.post.created);
    const now = new Date();
    const daysDiff = Math.floor((now.getTime() - postDate.getTime()) / (1000 * 60 * 60 * 24));

    // Base statistics from API
    // Sum views from detailed data as it's often more accurate than the summary count
    const totalDetailedViews = viewsByCountry.reduce((acc, curr: any) => acc + (curr.views || 0), 0);
    const baseViews = (postData?.data?.post?.view_count > 0 ? postData?.data?.post?.view_count : totalDetailedViews) || 0;
    const baseLikes = apiStatistics?.likes || 0;
    const baseReposts = apiStatistics?.reposts || 0;
    const baseReplies = postData?.data?.post?.total_comments || 0;

    let multiplier = 1;

    switch (selectedTimeframe) {
      case 'year':
        multiplier = 1;
        break;
      case 'month':
        multiplier = Math.min(1, 30 / Math.max(1, daysDiff));
        break;
      case 'week':
        multiplier = Math.min(1, 7 / Math.max(1, daysDiff));
        break;
    }

    return {
      views: Math.floor(baseViews * multiplier),
      likes: Math.floor(baseLikes * multiplier),
      reposts: Math.floor(baseReposts * multiplier),
      replies: Math.floor(baseReplies * multiplier)
    };
  };

  // Use calculated statistics based on timeframe
  const statistics = calculateTimeframeStats();

  const handleBack = () => {
    navigation.goBack();
  };

  const renderTabButton = (tab: TabType, label: string, icon: React.ReactNode, count: number) => (
    <TouchableOpacity
      key={tab}
      className={`flex-1 flex-row justify-start gap-0 items-center py-3 bg-[#1A1B23]${activeTab === tab ? 'border-b-2 border-blue-4' : 'border-b border-gray-6'
        }`}
      onPress={() => setActiveTab(tab)}
    >
      {icon}
      <Text className={`ml-2 font-inter text-sm font-medium ${activeTab === tab ? 'text-white' : 'text-gray-6'
        }`}>
        {label} ({count.toLocaleString()})
      </Text>
    </TouchableOpacity>
  );

  const renderViewsTab = () => {
    if (countryLoading || cityLoading) {
      return (
        <View className="flex-1 bg-[#1A1B23] justify-center items-center">
          <ActivityIndicator size="large" color="#2869C3" />
          <Text className="font-inter text-sm text-gray-6 mt-2">Loading analytics...</Text>
        </View>
      );
    }

    if (countryError || cityError) {
      return (
        <View className="flex-1 bg-[#1A1B23] justify-center items-center px-4">
          <Text className="font-inter text-base text-red-500 text-center mb-2">
            {countryError?.message || cityError?.message || 'Failed to load analytics'}
          </Text>
          <Text className="font-inter text-sm text-gray-6 text-center">
            {countryError?.message?.includes('403') || cityError?.message?.includes('403')
              ? 'Only post owners can view analytics'
              : 'Failed to load analytics data'
            }
          </Text>
        </View>
      );
    }

    return (
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Viewers by Country Section */}
        <View className="px-4 py-4">
          <Text className="font-inter text-lg font-semibold text-txt-dm-primary mb-4">
            Viewers by country
          </Text>

          <View className=" rounded-2xl overflow-hidden">
            {viewsByCountry && viewsByCountry.length > 0 ? (
              viewsByCountry.map((item: any, index: number) => (
                <View
                  key={index}
                  className="flex-row items-center justify-between py-3 px-4 border-b border-brdr-primary-dm"
                >
                  <View className="flex-row items-center flex-1">
                    <LocationIcon color="#717171" width={16} height={16} />
                    <Text className="font-inter text-sm font-normal text-txt-dm-primary ml-3">
                      {item.country || 'Unknown'}
                    </Text>
                  </View>
                  <Text className="font-inter text-sm font-semibold text-txt-dm-primary">
                    {item.views.toLocaleString()}
                  </Text>
                </View>
              ))
            ) : (
              <View className="py-8 items-center">
                <Text className="font-inter text-sm text-gray-6">No country data available</Text>
              </View>
            )}
          </View>
        </View>

        {/* Viewers by Cities Section */}
        <View className="px-4 pb-4">
          <Text className="font-inter text-lg font-semibold text-txt-dm-primary mb-4">
            Viewers by cities
          </Text>

          <View className="rounded-2xl overflow-hidden">
            {viewsByCity && viewsByCity.length > 0 ? (
              viewsByCity.map((item: any, index: number) => (
                <View
                  key={index}
                  className="flex-row items-center justify-between py-3 px-4 border-b border-brdr-primary-dm"
                >
                  <View className="flex-row items-center flex-1">
                    <LocationIcon color="#717171" width={16} height={16} />
                    <View className="ml-3">
                      <Text className="font-inter text-sm font-normal text-txt-dm-primary">
                        {item.city === 'Unknown' ? 'Unknown' : `${item.city}, ${item.country}`}
                      </Text>
                    </View>
                  </View>
                  <Text className="font-inter text-sm font-semibold text-txt-dm-primary">
                    {item.views.toLocaleString()}
                  </Text>
                </View>
              ))
            ) : (
              <View className="py-8 items-center">
                <Text className="font-inter text-sm text-gray-6">No city data available</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderLikesTab = () => {
    const renderUserItem = ({ item }: { item: any }) => <StatUserItem item={item} />;


    if (likesLoading) {
      return (
        <View className="flex-1 bg-[#1A1B23] justify-center items-center">
          <ActivityIndicator size="large" color="#2869C3" />
          <Text className="font-inter text-sm text-gray-6 mt-2">Loading users...</Text>
        </View>
      );
    }

    if (likesError) {
      return (
        <View className="flex-1 bg-[#1A1B23] justify-center items-center px-4">
          <Text className="font-inter text-base text-red-500 text-center mb-2">
            Failed to load users
          </Text>
          <Text className="font-inter text-sm text-gray-6 text-center">
            {likesError?.message || 'Unknown error'}
          </Text>
        </View>
      );
    }

    return (
      <View className="flex-1">
        {/* Search Bar */}
        <View className="px-4 py-3 border-b border-brdr-primary-dm">
          <View className={`flex-row items-center bg-dm-secondary border rounded-full px-3 py-2 ${isSearchFocused ? 'border-blue-4' : 'border-brdr-primary-dm'
            }`}>
            <SearchIcon color="#717171" width={20} height={20} />
            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              placeholder="Search"
              placeholderTextColor="#717171"
              className="flex-1 font-inter text-sm font-normal text-txt-dm-primary ml-2"
              autoCapitalize="none"
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={() => setSearchText('')}>
                <Text className="font-inter text-sm font-medium text-blue-4">
                  Cancel
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Users List */}
        <View className="flex-1">
          {likedUsers && likedUsers.length > 0 ? (
            <FlatList
              data={likedUsers}
              keyExtractor={(item, index) => item.user_id?.toString() ?? `user-${index}`}
              renderItem={renderUserItem}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
              removeClippedSubviews
              initialNumToRender={8}
              maxToRenderPerBatch={8}
              windowSize={10}
            />
          ) : (
            <View className="flex-1 justify-center items-center px-4">
              <Text className="font-inter text-base font-normal text-gray-6 text-center">
                {searchText.trim()
                  ? 'No users found matching your search'
                  : 'No users have liked this post yet'
                }
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderRepostsTab = () => {
    const renderUserItem = ({ item }: { item: any }) => <StatUserItem item={item} />;

    if (repostsLoading) {
      return (
        <View className="flex-1 bg-[#1A1B23] justify-center items-center">
          <ActivityIndicator size="large" color="#2869C3" />
          <Text className="font-inter text-sm text-gray-6 mt-2">Loading users...</Text>
        </View>
      );
    }

    if (repostsError) {
      return (
        <View className="flex-1 bg-[#1A1B23] justify-center items-center px-4">
          <Text className="font-inter text-base text-red-500 text-center mb-2">
            Failed to load users
          </Text>
          <Text className="font-inter text-sm text-gray-6 text-center">
            {repostsError?.message || 'Unknown error'}
          </Text>
        </View>
      );
    }

    return (
      <View className="flex-1 bg-[#1A1B23]">
        {/* Search Bar */}
        <View className="px-4 py-3 border-b border-brdr-primary-dm">
          <View className={`flex-row items-center bg-dm-secondary border rounded-full px-3 py-2 ${isSearchFocused ? 'border-blue-4' : 'border-brdr-primary-dm'
            }`}>
            <SearchIcon color="#717171" width={20} height={20} />
            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              placeholder="Search"
              placeholderTextColor="#717171"
              className="flex-1 font-inter text-sm font-normal text-txt-dm-primary ml-2"
              autoCapitalize="none"
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={() => setSearchText('')}>
                <Text className="font-inter text-sm font-medium text-blue-4">
                  Cancel
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Users List */}
        <View className="flex-1">
          {repostedUsers && repostedUsers.length > 0 ? (
            <FlatList
              data={repostedUsers}
              keyExtractor={(item, index) => item.user_id?.toString() ?? `user-${index}`}
              renderItem={renderUserItem}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
              removeClippedSubviews
              initialNumToRender={8}
              maxToRenderPerBatch={8}
              windowSize={10}
            />

          ) : (
            <View className="flex-1 justify-center items-center px-4">
              <Text className="font-inter text-base font-normal text-gray-6 text-center">
                {searchText.trim()
                  ? 'No users found matching your search'
                  : 'No users have reposted this post yet'
                }
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'views':
        return renderViewsTab();
      case 'likes':
        return renderLikesTab();
      case 'reposts':
        return renderRepostsTab();
      default:
        return renderViewsTab();
    }
  };

  return (
    <SafeAreaView className="bg-[#1A1B23] flex-1">
      <StatusBar barStyle="light-content" backgroundColor="#1A1B23" />

      {/* Header */}
      <View className='flex-row items-center justify-between px-4 py-3 bg-[#1A1B23]'>
        <IconButton onPress={handleBack} className='w-10 h-10'>
          <BackIcon color="white" width={24} height={24} />
        </IconButton>
        <Text className='text-lg font-semibold text-white'>Post stats</Text>
        <View className='w-10' />
      </View>

      {/* Tab Navigation */}
      <View className="flex-row border-b border-brdr-primary-dm bg-[#1A1B23] flex-start pl-2 py-3 pr-5">
        {renderTabButton('views', 'Views', <ViewsIcon color={activeTab === 'views' ? 'white' : '#717171'} width={15} height={15} />, statistics.views)}
        {renderTabButton('likes', 'Likes', <LikesIcon color={activeTab === 'likes' ? 'white' : '#717171'} width={15} height={15} />, statistics.likes)}
        {renderTabButton('reposts', 'Reposts', <RepostsIcon color={activeTab === 'reposts' ? 'white' : '#717171'} width={15} height={15} />, statistics.reposts)}
      </View>

      {/* Tab Content */}
      <View className="flex-1">
        {renderActiveTab()}
      </View>
    </SafeAreaView>
  );
}

export default PostStatsTabs;
