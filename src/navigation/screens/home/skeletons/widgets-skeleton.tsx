import React from 'react';
import { View, Dimensions } from 'react-native';
import Skeleton from 'components/skeleton';

const { width } = Dimensions.get('window');

const WidgetsSkeleton = React.memo(() => {
  return (
    <View className='relative my-0 mb-[6px] mt-4'>
      <View className='flex-row flex-wrap'>
        {/* Payments Widget Skeleton - Top Left */}
        <View className='w-1/2 h-[175px] pr-1 pb-2'>
          <View className='bg-dm-primary w-full h-full border border-gray-2 rounded-2xl p-4 pt-12'>
            {/* Header */}
            <View className='absolute top-4 left-4 flex-row items-center'>
              <Skeleton width={22} height={22} borderRadius={4} />
              <Skeleton width={70} height={12} borderRadius={8} style={{ marginLeft: 8 }} />
            </View>
            {/* Content */}
            <View className='flex-col mt-4' style={{ gap: 12 }}>
              <Skeleton width={120} height={12} borderRadius={8} />
              <Skeleton width={100} height={12} borderRadius={8} />
              <Skeleton width={110} height={12} borderRadius={8} />
            </View>
          </View>
        </View>

        {/* Exchange Widget Skeleton - Top Right */}
        <View className='w-1/2 h-[175px] pl-1 pb-2'>
          <View className='bg-dm-primary w-full h-full border border-gray-2 rounded-2xl p-4'>
            {/* Header */}
            <View className='absolute top-4 left-4 flex-row items-center'>
              <Skeleton width={22} height={22} borderRadius={4} />
              <Skeleton width={70} height={12} borderRadius={8} style={{ marginLeft: 8 }} />
            </View>
            {/* Content */}
            <View className='flex-1 justify-center items-center'>
              <Skeleton width={100} height={12} borderRadius={8} />
            </View>
          </View>
        </View>

        {/* Wallet Widget Skeleton - Bottom Left */}
        <View className='w-1/2 h-[175px] pr-1 pb-2'>
          <View className='bg-dm-primary w-full h-full border border-gray-2 rounded-2xl p-4'>
            {/* Header */}
            <View className='absolute top-4 left-4 flex-row items-center'>
              <Skeleton width={22} height={22} borderRadius={4} />
              <Skeleton width={60} height={12} borderRadius={8} style={{ marginLeft: 8 }} />
            </View>
            {/* Content */}
            <View className='flex-col justify-end flex-1 pb-2'>
              <Skeleton width={80} height={12} borderRadius={8} style={{ marginBottom: 8 }} />
              <Skeleton width={120} height={20} borderRadius={8} />
            </View>
          </View>
        </View>

        {/* Messenger Widget Skeleton - Bottom Right */}
        <View className='w-1/2 h-[175px] pl-1 pb-3'>
          <View className='bg-dm-primary w-full h-full border border-gray-2 rounded-2xl p-4 pt-12 overflow-hidden'>
            {/* Header */}
            <View className='absolute top-4 left-6 flex-row items-center'>
              <Skeleton width={22} height={22} borderRadius={4} />
              <Skeleton width={70} height={12} borderRadius={8} style={{ marginLeft: 8 }} />
            </View>
            {/* Content - chat list rows */}
            <View className='flex-col mt-2 px-1' style={{ gap: 12 }}>
              {[1, 2, 3].map((i) => (
                <View key={i} className='flex-row items-center'>
                  <Skeleton width={20} height={20} borderRadius={10} />
                  <View className='flex-1 ml-2.5' style={{ gap: 4 }}>
                    <Skeleton width={80} height={11} borderRadius={8} />
                    <Skeleton width={100} height={10} borderRadius={8} />
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>

      {/* QR Code Button Skeleton - Center */}
      <View
        className='absolute w-[70px] h-[70px] top-[135px] left-[50%] bg-black-7 rounded-3xl z-10'
        style={{ transform: [{ translateX: -35 }] }}>
        <Skeleton width={70} height={70} borderRadius={28} />
      </View>

      {/* Watch & Earn Button Skeleton */}
      <View className='w-full h-12 bg-dm-primary rounded-xl mt-2 border border-gray-2'>
        <Skeleton width={width - 32} height={48} borderRadius={12} />
      </View>
    </View>
  );
});

WidgetsSkeleton.displayName = 'WidgetsSkeleton';

export default WidgetsSkeleton;
