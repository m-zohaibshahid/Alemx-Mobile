import React, { useEffect, useRef } from 'react';
import { Animated, ViewStyle } from 'react-native';

interface SkeletonProps {
  width: number;
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
  outputRange?: string[];
}

function Skeleton({
  width,
  height,
  borderRadius = 4,
  style,
  outputRange
}: SkeletonProps) {
  const backgroundColor = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(backgroundColor, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false
        }),
        Animated.timing(backgroundColor, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: false
        })
      ])
    ).start();
  }, [backgroundColor]);

  const interpolatedColor = backgroundColor.interpolate({
    inputRange: [0, 1],
    outputRange: outputRange ? outputRange : ['#ffffff66', '#ffffff4d']
  });

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: interpolatedColor
        },
        style
      ]}
    />
  );
}

export default Skeleton;
