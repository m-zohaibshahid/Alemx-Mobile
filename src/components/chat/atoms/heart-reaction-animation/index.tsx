import React, { useEffect, useRef } from 'react';
import { View, Text, Animated } from 'react-native';

interface HeartReactionAnimationProps {
  visible: boolean;
  onAnimationEnd?: () => void;
}

export function HeartReactionAnimation({ visible, onAnimationEnd }: HeartReactionAnimationProps) {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    scale.setValue(0);
    opacity.setValue(1);

    const anim = Animated.sequence([
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1.3,
          useNativeDriver: true,
          speed: 12,
          bounciness: 8,
        }),
      ]),
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 1,
          duration: 80,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]);

    anim.start(() => {
      scale.setValue(0);
      onAnimationEnd?.();
    });

    return () => anim.stop();
  }, [visible, scale, opacity, onAnimationEnd]);

  if (!visible) return null;

  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
      }}
    >
      <Animated.View
        style={{
          opacity,
          transform: [{ scale }],
        }}
      >
        <Text style={{ fontSize: 72 }}>❤️</Text>
      </Animated.View>
    </View>
  );
}
