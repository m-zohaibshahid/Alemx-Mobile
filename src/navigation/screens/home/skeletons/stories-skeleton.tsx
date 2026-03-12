import React from 'react';
import { View } from 'react-native';
import Skeleton from 'components/skeleton';

const StoriesSkeleton = React.memo(() => {
  return (
    <View className='flex-row' style={{ paddingHorizontal: 4 }}>
      {Array.from({ length: 5 }, (_, index) => (
        <View key={index} className='w-[134px] px-1'>
          <View className='w-full h-[224px] border border-gray-2 rounded-2xl p-3'>
            {/* Avatar Skeleton */}
            <View className='flex-row items-center mb-3'>
              <Skeleton width={32} height={32} borderRadius={100} />
              <Skeleton width={50} height={12} borderRadius={8} style={{ marginLeft: 8 }} />
            </View>
            
            {/* Story Image Skeleton */}
            <View className='flex-1 justify-center items-center'>
              <Skeleton width={100} height={100} borderRadius={100} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
});

StoriesSkeleton.displayName = 'StoriesSkeleton';

export default StoriesSkeleton;
