import React, { useMemo } from 'react';

import { Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import IconButton from 'components/icon-button';
import { StoriesData, StoryMusic } from 'navigation/screens/add-story';
import { getDateInfoToStory } from 'lib/utils/date';
import { isVideo } from 'lib/utils/is-video';
import PointsIcon from 'assets/svgs/points-shadow.svg';
import LockIcon from 'assets/svgs/lock.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import StyledVideo from 'components/styled/video';
import StyledFastImage from 'components/styled/fast-image';
import FastImage from 'react-native-fast-image';

interface StoryCardProps {
  item: {
    music: StoryMusic | null;
    story: StoriesData;
  };
  isSaved?: boolean;
  handleClickStory: (value: {
    music: StoryMusic | null;
    story: StoriesData;
  }) => void;
  handleOpenMenu: (value: string) => void;
  handleClickDelete: (value: string) => void;
  activeStoryMenu: string;
}

const StoryCard = React.memo(({
  item,
  isSaved = false,
  handleClickStory,
  handleOpenMenu,
  activeStoryMenu,
  handleClickDelete
}: StoryCardProps) => {
  const navigation = useNavigation();
  
  // Memoize date calculation
  const { day, month } = useMemo(
    () => getDateInfoToStory(item.story.date),
    [item.story.date]
  );

  const handleNavigateToBlockAccessStory = useMemo(
    () => (storyId: string) => {
      if (storyId) {
        navigation.navigate('BlockAccessStory', { storyId });
      }
    },
    [navigation]
  );

  const firstContent = item.story?.content?.[0];
  const contentUri = firstContent?.content.uri || '';
  const storyId = item.story?.id || '';
  const isVideoContent = useMemo(() => isVideo(contentUri), [contentUri]);

  return (
    <TouchableOpacity
      className='relative p-1 h-[200px]'
      onPress={() => handleClickStory(item)}
      activeOpacity={0.9}>
      {contentUri && !isVideoContent && (
        <StyledFastImage
          source={{ 
            uri: contentUri,
            priority: FastImage.priority.normal
          }}
          className='w-full h-full rounded'
          resizeMode={FastImage.resizeMode.cover}
        />
      )}

      {isVideoContent && (
        <View className='h-full w-full rounded overflow-hidden'>
          <StyledVideo
            source={{
              uri: contentUri
            }}
            resizeMode='cover'
            repeat
            controls={false}
            className='w-full h-full'
            volume={0}
            paused={true}
            muted={true}
          />
        </View>
      )}
      {!isSaved ? (
        <>
          {activeStoryMenu === storyId ? (
            <View
              className='absolute right-2 top-[14px] flex-col'
              style={{ rowGap: 4 }}>
              <IconButton
                className='rounded-full bg-red-4 w-6 h-6 items-center justify-center'
                onPress={() => handleNavigateToBlockAccessStory(storyId)}>
                <LockIcon color='white' width={12} height={12} />
              </IconButton>
              <IconButton
                className='rounded-full bg-gray-10 w-6 h-6 items-center justify-center'
                onPress={() => handleClickDelete(storyId)}>
                <TrashIcon color='white' width={16} height={16} />
              </IconButton>
            </View>
          ) : (
            <IconButton
              className='absolute right-2 top-[14px]'
              onPress={() => handleOpenMenu(storyId)}>
              <PointsIcon />
            </IconButton>
          )}
        </>
      ) : (
        <IconButton
          className='absolute right-2 top-[14px] rounded-full bg-gray-10 w-6 h-6 items-center justify-center'
          onPress={() => handleClickDelete(storyId)}>
          <TrashIcon color='white' width={16} height={16} />
        </IconButton>
      )}
      <View className='absolute left-3 top-3 h-[42px] w-[39px] rounded bg-gray-11 items-center border border-lm-primary'>
        <Text className='font-inter text-base font-semibold'>{day}</Text>
        <Text className='font-inter text-xs font-normal'>{month}</Text>
      </View>
    </TouchableOpacity>
  );
}, (prevProps, nextProps) => {
  // Custom comparison for better performance
  return (
    prevProps.item.story.id === nextProps.item.story.id &&
    prevProps.activeStoryMenu === nextProps.activeStoryMenu &&
    prevProps.isSaved === nextProps.isSaved
  );
});

StoryCard.displayName = 'StoryCard';

export default StoryCard;
