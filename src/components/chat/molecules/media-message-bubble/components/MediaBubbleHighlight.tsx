import React from 'react';
import { Animated } from 'react-native';
import { styles } from '../styles';

interface MediaBubbleHighlightProps {
  visible: boolean;
  opacityAnim: Animated.Value;
}

export function MediaBubbleHighlight({ visible, opacityAnim }: MediaBubbleHighlightProps) {
  if (!visible) return null;
  return (
    <Animated.View
      style={[
        styles.highlightOverlay,
        {
          opacity: opacityAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 0.3],
          }),
        },
      ]}
      pointerEvents="none"
    />
  );
}
