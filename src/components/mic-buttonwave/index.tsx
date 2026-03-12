import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';

interface Props {
  icon: React.ReactNode;
  isRecording: boolean;
  backgroundColor: string;
  /** When false, keeps recording style (red, size) but stops the wave animation. Default true. */
  showWave?: boolean;
}

export function MicButtonWithWave({
  icon,
  isRecording,
  backgroundColor,
  showWave = true,
}: Props) {
  const wave1 = useRef(new Animated.Value(0)).current;
  const shouldAnimateWave = isRecording && showWave;

  useEffect(() => {
    if (!shouldAnimateWave) return;

    const createWave = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 1500,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      );

      const a1 = createWave(wave1, 0);

    a1.start();

    return () => {
      a1.stop();
    };
  }, [shouldAnimateWave]);

  const waveStyle = (anim: Animated.Value) => ({
    opacity: anim.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0.4, 0.9, 0],
    }),
    transform: [
      {
        scale: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.4],
        }),
      },
    ],
  });

  return (
    <View style={styles.wrapper}>
      {shouldAnimateWave && (
        <>
          <Animated.View
            style={[
              styles.wave,
              { backgroundColor:'#441b2a' },
              waveStyle(wave1),
            ]}
          />
        </>
      )}

      <View
        style={[
          styles.button,
          { backgroundColor: isRecording ? backgroundColor : '#181A2A',
            width: isRecording ? 50 : 38,
            height: isRecording ? 50 : 38,
           },
        ]}
      >
        {icon}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    width: 38,
    height: 38,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  wave: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 999,
  },
});
