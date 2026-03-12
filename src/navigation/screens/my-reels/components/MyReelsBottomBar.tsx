import React, { memo } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { IS_IOS } from 'lib/constants/platform';
import { formatWhoCanSeeReel } from 'lib/utils/format-types-reels';
import EyeReelsIcon from 'assets/svgs/eye-reels.svg';
import type { ReelsData } from 'types/services/reels';

type Props = {
  activeItem: ReelsData | null;
  onPressWhoCanSee: () => void;
  onPressStatistics: () => void;
};

const MyReelsBottomBarComponent: React.FC<Props> = ({
  activeItem,
  onPressWhoCanSee,
  onPressStatistics
}) => {
  return (
    <View
      className={` flex-row items-start pt-3 px-5 z-50 ${IS_IOS ? 'min-h-[65px]' : 'min-h-[55px]'
        }`}>
      <View className='w-1/2 pr-1.5'>
        <TouchableOpacity
          className='flex-row items-center justify-center py-3 bg-transparent'
          onPress={onPressWhoCanSee}
          disabled={!activeItem}>
          <View className='mr-3'>
            <EyeReelsIcon />
          </View>
          <Text className='font-inter font-normal text-[15px] text-center text-lm-primary'>
            {formatWhoCanSeeReel(activeItem?.privacy_status as string) ||
              'Everyone'}
          </Text>
        </TouchableOpacity>
      </View>
      <View className='w-1/2 pl-1.5'>
        <TouchableOpacity
          className='flex-row items-center justify-center py-3 bg-gray-2 rounded-2xl'
          onPress={onPressStatistics}
          disabled={!activeItem}>
          <Text className='font-inter font-normal text-[15px] text-center text-lm-primary'>
            Statistic
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export const MyReelsBottomBar = memo(MyReelsBottomBarComponent);

