import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';


interface Props {
  animateToValue: number;
  baseStyle?: {};
  animationDuration?: number;
  children: React.ReactNode;
}

const RippleAnimation = ({ animateToValue, baseStyle, animationDuration = 800, children }: Props) => {
  const scaleValue = useRef(new Animated.Value(1)).current;
  const opacityValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const startRippleAnimation = () => {
      Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(scaleValue, {
              toValue: animateToValue,
              duration: animationDuration,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(opacityValue, {
              toValue: 0,
              duration: animationDuration,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.timing(scaleValue, {
            toValue: 1,
            duration: animationDuration / 3,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(opacityValue, {
            toValue: 1,
            duration: 0,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ).start();
    };

    setTimeout(() => {
      startRippleAnimation();
    }, 200);
  }, []);

  return (
    <Animated.View
      style={[
         baseStyle,
         {
            transform: [{ scale: scaleValue }],
            opacity: opacityValue,
         },
      ]}
    >
      {children}
    </Animated.View>
  );
};

export default RippleAnimation;
