import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

interface CircularProgressProps {
  /** Progress from 0 to 100 */
  progress: number;
  /** Diameter of the circle in pixels */
  size?: number;
  /** Stroke width of the progress ring */
  strokeWidth?: number;
  /** Color of the progress arc */
  progressColor?: string;
  /** Color of the track (background circle) */
  trackColor?: string;
  /** When true, show progress percentage inside the circle */
  showLabel?: boolean;
  /** Text color for the label */
  labelColor?: string;
  /** When true, show indeterminate spinning arc (no percentage) */
  indeterminate?: boolean;
}

export function CircularProgress({
  progress,
  size = 20,
  strokeWidth = 2.5,
  progressColor = '#ffffff',
  trackColor = 'rgba(255, 255, 255, 0.3)',
  showLabel = false,
  labelColor = '#ffffff',
  indeterminate = false,
}: CircularProgressProps) {
  const spinValue = useRef(new Animated.Value(0)).current;
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedProgress / 100) * circumference;
  const indeterminateArcLength = circumference * 0.25;
  const indeterminateGap = circumference - indeterminateArcLength;

  useEffect(() => {
    if (!indeterminate) return;
    const animation = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    );
    animation.start();
    return () => animation.stop();
  }, [indeterminate, spinValue]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const labelSize = size * 0.4;

  if (indeterminate) {
    return (
      <Animated.View
        style={[
          styles.container,
          { width: size, height: size, transform: [{ rotate: spin }] },
        ]}
        pointerEvents="none"
      >
        <Svg width={size} height={size} style={styles.svg}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={trackColor}
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={progressColor}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={`${indeterminateArcLength} ${indeterminateGap}`}
            strokeDashoffset={0}
            strokeLinecap="round"
          />
        </Svg>
      </Animated.View>
    );
  }

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} style={styles.svg}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={progressColor}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </Svg>
      {showLabel && (
        <View style={styles.labelWrap} pointerEvents="none">
          <Text
            style={[
              styles.label,
              {
                color: labelColor,
                fontSize: Math.max(8, labelSize),
              },
            ]}
            numberOfLines={1}
          >
            {Math.round(clampedProgress)}%
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  svg: {
    transform: [{ rotate: '-90deg' }],
  },
  labelWrap: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontWeight: '600',
  },
});
