import React, { useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  ScrollView,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent
} from 'react-native';

import Story from 'components/story';
import { STORIES } from 'lib/constants/stories';
import { IS_IOS } from 'lib/constants/platform';
import type { RootStackScreenProps } from 'types/navigation';

const { width, height } = Dimensions.get('window');
const perspective = width;
const angle = Math.atan(perspective / (width / 2));
const ratio = IS_IOS ? 2 : 1.19;

function StoriesScreen({ navigation, route }: RootStackScreenProps<'Stories'>) {
  const id = route.params?.id;
  const scrollViewRef = useRef<ScrollView>(null);
  const x = useRef(new Animated.Value(0)).current;

  const [activeIndex, setActiveIndex] = useState(id - 1);
  const [isScrolling, setIsScrolling] = useState(false);

  const getStyle = (index: number) => {
    const offset = index * width;

    const inputRange = [offset - width, offset + width];

    const translateX = x.interpolate({
      inputRange,
      outputRange: [width / ratio, -width / ratio],
      extrapolate: 'clamp'
    });

    const rotateY = x.interpolate({
      inputRange,
      outputRange: [`${angle}rad`, `-${angle}rad`],
      extrapolate: 'clamp'
    });

    const translateX1 = x.interpolate({
      inputRange,
      outputRange: [width / 2, -width / 2],
      extrapolate: 'clamp'
    });

    const extra = width / ratio / Math.cos(angle / 2) - width / ratio;

    const translateX2 = x.interpolate({
      inputRange,
      outputRange: [-extra, extra],
      extrapolate: 'clamp'
    });

    return {
      ...StyleSheet.absoluteFillObject,
      transform: [
        { perspective },
        { translateX },
        { rotateY },
        { translateX: translateX1 },
        { translateX: translateX2 }
      ]
    };
  };

  function handleStoryNext(index: number) {
    setActiveIndex(index + 1);

    scrollViewRef.current?.scrollTo({
      x: (index + 1) * width,
      animated: true
    });
  }

  function handleStoryPrevious(index: number, id: number) {
    if (index === 0) return;

    setActiveIndex(index - 1);

    scrollViewRef.current?.scrollTo({
      x: (index - 1) * width,
      animated: true
    });
  }

  function handleClose() {
    navigation.goBack();
  }

  function handleScrollBeginDrag() {
    setIsScrolling(true);
  }

  function handleMomentumScrollEnd(
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) {
    const offsetX = event.nativeEvent.contentOffset.x;
    const currentIndex = Math.round(offsetX / width);
    setActiveIndex(currentIndex);
    setIsScrolling(false);
  }

  return (
    <>
      <Animated.ScrollView
        ref={scrollViewRef}
        style={StyleSheet.absoluteFillObject}
        showsHorizontalScrollIndicator={false}
        // scrollEventThrottle={16}
        snapToInterval={width}
        contentContainerStyle={{ width: width * STORIES.length }}
        onScroll={Animated.event(
          [
            {
              nativeEvent: {
                contentOffset: { x }
              }
            }
          ],
          { useNativeDriver: true }
        )}
        decelerationRate={0.9}
        horizontal
        onMomentumScrollEnd={handleMomentumScrollEnd}
        onScrollBeginDrag={handleScrollBeginDrag}
        onLayout={() => {
          scrollViewRef.current?.scrollTo({
            x: activeIndex * width,
            animated: false
          });
        }}>
        <Animated.View
          style={{ height, width, transform: [{ translateX: x }] }}>
          {STORIES.map((storyItem, i) => (
            <Animated.View style={getStyle(i)} key={storyItem.id}>
              <Story
                key={i}
                stories={storyItem?.children}
                isActive={activeIndex == i}
                onStoryNext={() => handleStoryNext(i)}
                onStoryPrevious={() => handleStoryPrevious(i, storyItem.id)}
                hasNextStory={!!STORIES[storyItem.id]}
                hasPreviousStory={i != 0}
                onClose={handleClose}
                isScrolling={isScrolling}
              />
            </Animated.View>
          ))}
        </Animated.View>
      </Animated.ScrollView>
    </>
  );
}

export default StoriesScreen;
