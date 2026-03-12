import React, { memo, useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IS_IOS } from 'lib/constants/platform';
import IconButton from 'components/icon-button';
import ReelsDropDown from 'components/reels-dropdown';
import ArrowDownIcon from 'assets/svgs/arrow-down.svg';
import PlusIcon from 'assets/svgs/plus.svg';
import { formatSortReelsType } from 'lib/utils/format-types-reels';
import { DropDownReelsType } from '../config/sortTypes';

interface ReelsTopBarProps {
  activeSort: { title: string; svg: React.JSX.Element };
  isVisibleSort: boolean;
  isPreviewVisible: boolean;
  sortTypes: DropDownReelsType[];
  onSortToggle: () => void;
  onMenuClose: () => void;
  onAddReel: () => void;
}

const ReelsTopBar = memo<ReelsTopBarProps>(
  ({
    activeSort,
    isVisibleSort,
    isPreviewVisible,
    sortTypes,
    onSortToggle,
    onMenuClose,
    onAddReel
  }) => {
    const handleSortPress = useCallback(() => {
      onSortToggle();
      // Don't call onMenuClose here - it will close the sort modal immediately
      // onMenuClose is only for closing menus when clicking outside
    }, [onSortToggle]);

    const handleAddReelPress = useCallback(() => {
      onMenuClose();
      onAddReel();
    }, [onMenuClose, onAddReel]);

    if (isPreviewVisible) return null;

    return (
      <View
        className={`z-50 absolute ${IS_IOS ? 'top-0' : 'top-1'} left-0 w-full bg-transparent`}>
        <SafeAreaView
          edges={['left', 'right', 'top']}
          className="flex-1 z-50 mx-[26px] mt-2">
          <View className="flex-row items-center justify-between">
            <TouchableOpacity className="flex-row items-center" onPress={handleSortPress}>
              <Text className="font-semibold text-[20px] font-inter text-lm-primary mr-[10px]">
                {formatSortReelsType(activeSort.title)}
              </Text>
              <ArrowDownIcon color="rgba(255, 255, 255, 0.6)" />
            </TouchableOpacity>
            <IconButton onPress={handleAddReelPress}>
              <PlusIcon width={16} height={16} />
            </IconButton>
          </View>
        </SafeAreaView>
        {isVisibleSort && (
          <View className="absolute w-[264px] left-[26px] top-[44px]">
            <SafeAreaView edges={['left', 'right', 'top']} className="flex-1 z-50">
              <ReelsDropDown data={sortTypes} activeTab={activeSort.title} />
            </SafeAreaView>
          </View>
        )}
      </View>
    );
  },
  (prevProps, nextProps) => {
    // Re-render if any of these props change
    return (
      prevProps.activeSort.title === nextProps.activeSort.title &&
      prevProps.isVisibleSort === nextProps.isVisibleSort &&
      prevProps.isPreviewVisible === nextProps.isPreviewVisible &&
      prevProps.sortTypes === nextProps.sortTypes &&
      prevProps.onSortToggle === nextProps.onSortToggle &&
      prevProps.onMenuClose === nextProps.onMenuClose &&
      prevProps.onAddReel === nextProps.onAddReel
    );
  }
);

ReelsTopBar.displayName = 'ReelsTopBar';

export default ReelsTopBar;

