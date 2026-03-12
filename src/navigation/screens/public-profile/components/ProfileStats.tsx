import React, { memo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface ProfileStatsProps {
  totalPosts?: number;
  followers?: number;
  followings?: number;
  totalLikes?: number;
  onFollowersPress: () => void;
  onFollowingsPress: () => void;
  onPostsPress?: () => void;
}

const formatNumber = (num: number): string => {
  if (num >= 1000) {
    const formatted = (num / 1000).toFixed(1);
    return formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted + 'K';
  }
  return num.toString();
};

const ProfileStats = memo<ProfileStatsProps>(({
  totalPosts = 0,
  followers = 0,
  followings = 0,
  totalLikes = 0,
  onFollowersPress,
  onFollowingsPress,
  onPostsPress
}) => {
  return (
    <View className='mx-4 px-1 py-4 bg-[#1C1D31] rounded-[25px] flex-row items-center justify-between mt-4 border border-[#FFFFFF0D]'>
      <TouchableOpacity
        className='flex-1 items-center'
        onPress={onPostsPress}
      >
        <Text className='font-int-bold text-[17px] text-white leading-6'>
          {totalPosts}
        </Text>
        <Text className='font-int-regular text-[11px] text-[#FFFFFF99] mt-[2px]'>
          Posts
        </Text>
      </TouchableOpacity>
      <View className='h-8 w-[1px] bg-[#FFFFFF1A]' />
      <TouchableOpacity
        className='flex-1 items-center'
        onPress={onFollowersPress}>
        <Text className='font-int-bold text-[17px] text-white leading-6'>
          {formatNumber(followers)}
        </Text>
        <Text className='font-int-regular text-[11px] text-[#FFFFFF99] mt-[2px]'>
          Followers
        </Text>
      </TouchableOpacity>
      <View className='h-8 w-[1px] bg-[#FFFFFF1A]' />
      <TouchableOpacity
        className='flex-1 items-center'
        onPress={onFollowingsPress}>
        <Text className='font-int-bold text-[17px] text-white leading-6'>
          {formatNumber(followings)}
        </Text>
        <Text className='font-int-regular text-[11px] text-[#FFFFFF99] mt-[2px]'>
          Following
        </Text>
      </TouchableOpacity>
      <View className='h-8 w-[1px] bg-[#FFFFFF1A]' />
      <View className='flex-1 items-center'>
        <Text className='font-int-bold text-[17px] text-white leading-6'>
          {totalLikes}
        </Text>
        <Text className='font-int-regular text-[11px] text-[#FFFFFF99] mt-[2px]'>
          Likes
        </Text>
      </View>
    </View>
  );
});

ProfileStats.displayName = 'ProfileStats';

export default ProfileStats;

