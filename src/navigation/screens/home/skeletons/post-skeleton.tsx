import React from 'react';
import { View } from 'react-native';
import Skeleton from 'components/skeleton';
import { Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const imageSize = width * 0.85;

const PostSkeleton = React.memo(() => {
  return (
    <View className='relative py-4 bg-dm-primary border border-brdr-primary-dm rounded-2xl overflow-hidden my-2'>
      {/* Header Skeleton */}
      <View className='flex flex-row items-center justify-between px-3 mb-3'>
        <View className='flex flex-row items-center'>
          <Skeleton width={44} height={44} borderRadius={100} />
          <View className='ml-[10px]'>
            <Skeleton width={100} height={14} borderRadius={8} style={{ marginBottom: 8 }} />
            <Skeleton width={75} height={12} borderRadius={8} />
          </View>
        </View>
        <Skeleton width={24} height={24} borderRadius={4} />
      </View>

      {/* Image/Media Skeleton */}
      <View className='px-3 mb-3'>
        <Skeleton width={imageSize} height={imageSize} borderRadius={16} />
      </View>

      {/* Content Skeleton */}
      <View className='px-3 mb-3'>
        <Skeleton width={width * 0.7} height={12} borderRadius={8} style={{ marginBottom: 8 }} />
        <Skeleton width={width * 0.5} height={12} borderRadius={8} />
      </View>

      {/* Actions Skeleton */}
      <View className='flex-row items-center px-3 mb-3' style={{ gap: 16 }}>
        <Skeleton width={24} height={24} borderRadius={4} />
        <Skeleton width={24} height={24} borderRadius={4} />
        <Skeleton width={24} height={24} borderRadius={4} />
        <Skeleton width={24} height={24} borderRadius={4} />
      </View>

      {/* Reactions Skeleton */}
      <View className='flex-row items-center px-3 flex-wrap' style={{ gap: 8 }}>
        <Skeleton width={60} height={24} borderRadius={12} />
        <Skeleton width={50} height={24} borderRadius={12} />
        <Skeleton width={55} height={24} borderRadius={12} />
      </View>
    </View>
  );
});

PostSkeleton.displayName = 'PostSkeleton';

export default PostSkeleton;
