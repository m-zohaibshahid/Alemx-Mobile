import React, { memo, useMemo } from 'react';
import { View, Animated } from 'react-native';
import { IS_IOS } from 'lib/constants/platform';
import type { StoriesData } from 'navigation/screens/add-story';

interface StoryProgressBarsProps {
  release: boolean;
  preview: boolean;
  stories: StoriesData | null;
  currentStoryIndex: number;
  progressAnim: Animated.Value;
}

const StoryProgressBars = memo<StoryProgressBarsProps>(({
  release,
  preview,
  stories,
  currentStoryIndex,
  progressAnim
}) => {
  // Memoize the interpolate call to prevent recreation on every render
  const progressWidth = useMemo(() => {
    return progressAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0%', '100%']
    });
  }, [progressAnim]);

  if (!release) return null;

  return (
    <View
      className={`absolute ${IS_IOS
        ? 'top-[22px]'
        : preview
          ? 'top-[22px]'
          : release
            ? 'top-[40px]'
            : 'top-[0px]'
        } left-0 right-0 mx-4 flex-row justify-between mt-2`}
      style={{
        columnGap: 16
      }}
    >
      <View className='flex-row w-full justify-between gap-1'>
        {stories?.content?.map((_, index) => (
          <View
            key={index}
            className='bg-white-alpha h-1 rounded-[20px] overflow-hidden'
            style={{
              flex: 1
            }}
          >
            <Animated.View
              style={{
                height: '100%',
                width:
                  index === currentStoryIndex
                    ? progressWidth
                    : '100%',
                backgroundColor:
                  index === currentStoryIndex
                    ? 'white'
                    : index < currentStoryIndex
                      ? 'white'
                      : '#FFFFFF1A'
              }}
            />
          </View>
        ))}
      </View>
    </View>
  );
}, (prevProps, nextProps) => {
  // Include progressAnim in comparison - but since it's an Animated.Value, we compare by reference
  // The actual animation value changes don't trigger re-renders, only when the ref changes
  return (
    prevProps.release === nextProps.release &&
    prevProps.preview === nextProps.preview &&
    prevProps.stories?.content?.length === nextProps.stories?.content?.length &&
    prevProps.currentStoryIndex === nextProps.currentStoryIndex &&
    prevProps.progressAnim === nextProps.progressAnim
  );
});

StoryProgressBars.displayName = 'StoryProgressBars';

export default StoryProgressBars;

