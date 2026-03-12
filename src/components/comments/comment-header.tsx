import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import ReelsDropDown from 'components/reels-dropdown';
import type { DropDownReelsType } from 'navigation/screens/reels/config/sortTypes';
import type { CommentsSort } from './comment-types';
import { formatSortCommentsReels } from './comment-utils';

// Format sort text based on content type
function formatSortText(sort: CommentsSort, contentType: ContentType): string {
  if (contentType === 'reel') {
    return formatSortCommentsReels(sort);
  } else {
    // For posts and stories
    switch (sort) {
      case 'newest':
        return 'newest';
      case 'oldest':
        return 'oldest';
      case 'popularity':
        return 'popularity';
      case 'hybrid':
        return 'relevant'; // Display 'relevant' for 'hybrid' in posts/stories
      default:
        return sort;
    }
  }
}
import ArrowDownIcon from 'assets/svgs/arrow-down.svg';
import CloseIcon from 'assets/svgs/lightClosePlus.svg';

type ContentType = 'post' | 'reel' | 'story';

interface CommentHeaderProps {
  sort: CommentsSort;
  isOpenFilterMenu: boolean;
  onClose: () => void;
  onToggleFilterMenu: () => void;
  updateState: (patch: any) => void;
  contentType?: ContentType;
}

const CommentHeader = React.memo(({
  sort,
  isOpenFilterMenu,
  onClose,
  onToggleFilterMenu,
  updateState,
  contentType = 'post'
}: CommentHeaderProps) => {
  // Memoize sortTypes based on content type
  const sortTypes = useMemo<DropDownReelsType[]>(() => {
    if (contentType === 'reel') {
      // Reels: Relevant, Newest, Oldest
      return [
        {
          title: 'Relevant',
          onPress: () => {
            updateState({ sort: 'hybrid', isOpenFilterMenu: false });
          }
        },
        {
          title: 'Newest',
          onPress: () => {
            updateState({ sort: 'newest', isOpenFilterMenu: false });
          }
        },
        {
          title: 'Oldest',
          onPress: () => {
            updateState({ sort: 'oldest', isOpenFilterMenu: false });
          }
        }
      ];
    } else if (contentType === 'story') {
      // Stories: Newest, Oldest, Popularity
      return [
        {
          title: 'Newest',
          onPress: () => {
            updateState({ sort: 'newest', isOpenFilterMenu: false });
          }
        },
        {
          title: 'Oldest',
          onPress: () => {
            updateState({ sort: 'oldest', isOpenFilterMenu: false });
          }
        },
        {
          title: 'Popularity',
          onPress: () => {
            updateState({ sort: 'popularity', isOpenFilterMenu: false });
          }
        }
      ];
    } else {
      // Posts: Newest, Oldest, Popularity
      return [
        {
          title: 'Newest',
          onPress: () => {
            updateState({ sort: 'newest', isOpenFilterMenu: false });
          }
        },
        {
          title: 'Oldest',
          onPress: () => {
            updateState({ sort: 'oldest', isOpenFilterMenu: false });
          }
        },
        {
          title: 'Popularity',
          onPress: () => {
            updateState({ sort: 'popularity', isOpenFilterMenu: false });
          }
        }
      ];
    }
  }, [updateState, contentType]);

  return (
    <View className='relative mx-2 z-50 mb-2' style={{ zIndex: 100, elevation: 100 }}>
      <View className='flex-row items-center justify-center'>
        <TouchableOpacity
          className='absolute left-0 p-2 -ml-2'
          onPress={onClose}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          activeOpacity={0.7}>
          <CloseIcon width={20} height={20} color='white' />
        </TouchableOpacity>
        <Text className='font-inter text-lg font-normal text-lm-primary'>
          Comments
        </Text>
      </View>
      <View className='relative z-50'>
        <TouchableOpacity
          className='flex-row items-center relative mt-5 z-50'
          onPress={onToggleFilterMenu}>
          <Text className='font-inter font-normal text-sm text-lm-primary mt-1'>
            Sort by {formatSortText(sort, contentType)}
          </Text>
          <View className='mt-1 ml-1'>
            <ArrowDownIcon
              color='white'
              width={16}
              height={16}
            />
          </View>
        </TouchableOpacity>
        {isOpenFilterMenu && (
          <View className='absolute w-[264px] top-[56px] left-0'>
            <ReelsDropDown
              data={sortTypes}
              activeTab={'123'}
              blurType='light'
            />
          </View>
        )}
      </View>
    </View>
  );
});

CommentHeader.displayName = 'CommentHeader';

export default CommentHeader;

