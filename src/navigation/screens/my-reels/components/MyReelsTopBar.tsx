import React, { memo, useCallback } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IS_IOS } from 'lib/constants/platform';
import IconButton from 'components/icon-button';
import { formatSortReelsType } from 'lib/utils/format-types-reels';
import ArrowDownIcon from 'assets/svgs/arrow-down.svg';
import PlusIcon from 'assets/svgs/plus.svg';

type Props = {
  activeSortTitle: string;
  isPreviewVisible: boolean;
  onToggleSort: () => void;
  onAddReel: () => void;
};

const MyReelsTopBarComponent: React.FC<Props> = ({
  activeSortTitle,
  isPreviewVisible,
  onToggleSort,
  onAddReel
}) => {
  const handleAddReelPress = useCallback(() => {
    onAddReel();
  }, [onAddReel]);

  if (isPreviewVisible) return null;

  return (
    <View
      className={`z-50 absolute ${
        IS_IOS ? 'top-0' : 'top-1'
      } left-0 w-full bg-transparent`}>
      <SafeAreaView
        edges={['left', 'right', 'top']}
        className='flex-1 z-50 mx-[26px] mt-2'>
        <View className='flex-row items-center justify-between'>
          <TouchableOpacity
            className='flex-row items-center'
            onPress={onToggleSort}>
            <Text className='font-semibold text-[20px] font-inter text-lm-primary mr-[10px]'>
              {formatSortReelsType(activeSortTitle)}
            </Text>
            <ArrowDownIcon color='rgba(255, 255, 255, 0.6)' />
          </TouchableOpacity>
          <IconButton onPress={handleAddReelPress}>
            <PlusIcon width={16} height={16} />
          </IconButton>
        </View>
      </SafeAreaView>
    </View>
  );
};

export const MyReelsTopBar = memo(MyReelsTopBarComponent);

