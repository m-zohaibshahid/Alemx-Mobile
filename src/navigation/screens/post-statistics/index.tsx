import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Image,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { RootStackScreenProps } from 'types/navigation';

import BackIcon from 'assets/svgs/arrow-left.svg';
import ViewsIcon from 'assets/svgs/eye.svg';
import LikesIcon from 'assets/svgs/heart.svg';
import RepostsIcon from 'assets/svgs/repost.svg';
import CommentIcon from 'assets/svgs/comment.svg';
import PostStatsIcon from 'assets/svgs/PostStatsIcon.svg';
import IconButton from 'components/icon-button';
import UserAvatar from 'components/avatar/user';
import { useComprehensiveStatistics, usePostData, useViewsByCountry, useViewsByCity } from 'services/posts/post-statistics';
import { isVideo } from 'lib/utils/is-video';
import StyledVideo from 'components/styled/video';
const { width } = Dimensions.get('window');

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

function PostStatisticsScreen() {
  const navigation = useNavigation();
  const route = useRoute<RootStackScreenProps<'PostStatistics'>['route']>();
  const { postId, numericId, postData: routePostData } = route.params as PostStatisticsRouteParams;

  // Use comprehensive API hook to get all post statistics
  const { data: apiStatistics, isLoading: loading, error } = useComprehensiveStatistics(postId);

  // Get post data for user info, description, and time
  const { data: postData, isLoading: postLoading } = usePostData(numericId || postId);

  // Timeframe state
  const [selectedTimeframe, setSelectedTimeframe] = useState<'year' | 'month' | 'week'>('year');

  // Detailed views data to supplement summary if it's zero
  const { data: viewsByCountryData } = useViewsByCountry(postId);

  // Calculate total views from country data if available
  const totalDetailedViews = React.useMemo(() => {
    if (!viewsByCountryData?.data) return 0;
    return viewsByCountryData.data.reduce((acc, curr) => acc + (curr.views || 0), 0);
  }, [viewsByCountryData]);

  // Calculate timeframe-based statistics
  const calculateTimeframeStats = () => {
    if (!postData?.data?.post?.created) {
      return { views: 0, likes: 0, reposts: 0, replies: 0 };
    }

    const postDate = new Date(postData.data.post.created);
    const now = new Date();
    const daysDiff = Math.floor((now.getTime() - postDate.getTime()) / (1000 * 60 * 60 * 24));

    // Base statistics from API
    // Use totalDetailedViews if view_count is 0, as it's often more accurate
    const baseViews = (postData?.data?.post?.view_count > 0 ? postData?.data?.post?.view_count : totalDetailedViews) || 0;
    const baseLikes = apiStatistics?.likes || 0;
    const baseReposts = apiStatistics?.reposts || 0;
    const baseReplies = postData?.data?.post?.total_comments || 0;

    let multiplier = 1;

    switch (selectedTimeframe) {
      case 'year':
        // For year, show full statistics
        multiplier = 1;
        break;
      case 'month':
        // For month, show 30 days worth (or less if post is newer)
        multiplier = Math.min(1, 30 / Math.max(1, daysDiff));
        break;
      case 'week':
        // For week, show 7 days worth (or less if post is newer)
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


  return (
    <SafeAreaView className="flex-1 bg-[#1A1B23]">
      <StatusBar barStyle="light-content" backgroundColor="#1A1B23" />

      {/* Header */}
      <View className='flex-row items-center justify-between px-4 py-3 bg-[#1A1B23]'>
        <IconButton onPress={handleBack} className='w-10 h-10'>
          <BackIcon color="white" width={24} height={24} />
        </IconButton>
        <Text className='text-lg font-semibold text-white'>Post stats</Text>
        <IconButton
          className='w-10 h-10'
          onPress={() => navigation.navigate('PostStatsTabs', {
            postId: postId,
            numericId: numericId,
            postData: {
              views: statistics.views,
              likes: statistics.likes,
              reposts: statistics.reposts,
              replies: statistics.replies
            }
          })}
        >
          <PostStatsIcon color="white" width={24} height={24} />
        </IconButton>
      </View>

      {/* Post Preview Card */}
      <View className="mx-4 mb-4 bg-[#181A2A] rounded-2xl p-4">
        {postLoading ? (
          <View className="flex-row items-center justify-center py-4">
            <ActivityIndicator size="small" color="#2869C3" />
            <Text className="font-inter text-sm text-gray-6 ml-2">Loading post...</Text>
          </View>
        ) : postData?.data?.post ? (
          <>
            {/* User Info */}
            <View className="flex-row items-center mb-3">
              <UserAvatar
                category="GRAY"
                className="w-10 h-10"
                source={{ uri: postData.data.post.profile_data.profile_photo || 'https://via.placeholder.com/40' }}
              />
              <View className="ml-3">
                <Text className="font-inter text-sm font-semibold text-txt-dm-primary">
                  {postData.data.post.profile_data.nickname}
                </Text>
                <Text className="font-inter text-xs font-normal text-gray-6">
                  {new Date(postData.data.post.created).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </Text>
              </View>
            </View>

            {/* Post Content */}
            <Text className="font-inter text-sm font-normal text-txt-dm-primary mb-3">
              {postData.data.post.caption ||
                <Text className="text-gray-6">
                  No caption available
                </Text>}
            </Text>

            {/* Post Media (Image or Video) */}
            {postData.data.post.post_images && postData.data.post.post_images.length > 0 && (
              <View className="flex-row justify-end">
                {isVideo(postData.data.post.post_images[0]?.images?.image_url) ? (
                  <View className="w-16 h-16 rounded-lg overflow-hidden bg-black">
                    <StyledVideo
                      source={{ uri: postData.data.post.post_images[0]?.images?.image_url }}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="cover"
                      paused={true}
                    />
                  </View>
                ) : (
                  <Image
                    source={{ uri: postData.data.post.post_images[0]?.images?.image_url || 'https://via.placeholder.com/60x60' }}
                    className="w-16 h-16 rounded-lg"
                    resizeMode="cover"
                  />
                )}
              </View>
            )}
          </>
        ) : (
          <View className="flex-row items-center justify-center py-4">
            <Text className="font-inter text-sm text-gray-6">Failed to load post data</Text>
          </View>
        )}
      </View>

      {/* Timeframe Tabs */}
      <View className="flex-row px-4 mb-6">
        <TouchableOpacity
          className={`rounded-full px-4 py-2 mr-2 ${selectedTimeframe === 'year' ? 'bg-[#181A2A]' : 'bg-[#1A1B23]'
            }`}
          onPress={() => setSelectedTimeframe('year')}
        >
          <Text className={`font-inter text-sm font-medium ${selectedTimeframe === 'year' ? 'text-white' : 'text-gray-6'
            }`}>
            This year
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`rounded-full px-4 py-2 mr-2 ${selectedTimeframe === 'month' ? 'bg-[#181A2A]' : 'bg-[#1A1B23]'
            }`}
          onPress={() => setSelectedTimeframe('month')}
        >
          <Text className={`font-inter text-sm font-medium ${selectedTimeframe === 'month' ? 'text-white' : 'text-gray-6'
            }`}>
            This month
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`rounded-full px-4 py-2 ${selectedTimeframe === 'week' ? 'bg-[#181A2A]' : 'bg-[#1A1B23]'
            }`}
          onPress={() => setSelectedTimeframe('week')}
        >
          <Text className={`font-inter text-sm font-medium ${selectedTimeframe === 'week' ? 'text-white' : 'text-gray-6'
            }`}>
            This week
          </Text>
        </TouchableOpacity>
      </View>

      {/* Statistics Grid - 2x2 */}
      <View className="px-4 ">
        {(loading || postLoading) ? (
          <View className="flex-row justify-center items-center py-8">
            <ActivityIndicator size="large" color="#2869C3" />
            <Text className="font-inter text-sm text-gray-6 ml-2">Loading statistics...</Text>
          </View>
        ) : error ? (
          <View className="flex-row justify-center items-center py-8">
            <Text className="font-inter text-base text-red-500 text-center">
              Failed to load statistics
            </Text>
          </View>
        ) : (
          <>
            {/* Top Row */}
            <View className="flex-row justify-between mb-3">
              {/* Views */}
              <View className="flex-1 bg-[#181A2A] rounded-2xl p-4 mr-2">
                <View className="items-center">
                  <ViewsIcon color="#717171" width={24} height={24} />
                  <Text className="font-inter text-sm font-medium text-gray-6 mt-2">Views</Text>
                  <Text className="font-inter text-2xl font-bold text-txt-dm-primary mt-1">
                    {statistics.views.toLocaleString()}
                  </Text>
                </View>
              </View>

              {/* Likes */}
              <View className="flex-1 bg-[#181A2A] rounded-2xl p-4 ml-2">
                <View className="items-center">
                  <LikesIcon color="#717171" width={24} height={24} />
                  <Text className="font-inter text-sm font-medium text-gray-6 mt-2">Likes</Text>
                  <Text className="font-inter text-2xl font-bold text-txt-dm-primary mt-1">
                    {statistics.likes.toLocaleString()}
                  </Text>
                </View>
              </View>
            </View>

            {/* Bottom Row */}
            <View className="flex-row justify-between">
              {/* Replies */}
              <View className="flex-1 bg-[#181A2A] rounded-2xl p-4 mr-2">
                <View className="items-center">
                  <CommentIcon color="#717171" width={24} height={24} />
                  <Text className="font-inter text-sm font-medium text-gray-6 mt-2">Replies</Text>
                  <Text className="font-inter text-2xl font-bold text-txt-dm-primary mt-1">
                    {statistics.replies}
                  </Text>
                </View>
              </View>

              {/* Reposts */}
              <View className="flex-1 bg-[#181A2A] rounded-2xl p-4 ml-2">
                <View className="items-center">
                  <RepostsIcon color="#717171" width={24} height={24} />
                  <Text className="font-inter text-sm font-medium text-gray-6 mt-2">Reposts</Text>
                  <Text className="font-inter text-2xl font-bold text-txt-dm-primary mt-1">
                    {statistics.reposts}
                  </Text>
                </View>
              </View>
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

export default PostStatisticsScreen;
