import React, { useEffect, useRef } from 'react';
import Modal from 'react-native-modal';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
  interpolate
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import { BlurView } from '@react-native-community/blur';

import { deviceHeight } from 'lib/utils/device-height';

interface UploadProgressModalProps {
  isVisible: boolean;
  progress: number; // 0-100
  message?: string;
}

function UploadProgressModal({
  isVisible,
  progress,
  message,
}: UploadProgressModalProps) {
  const animatedProgress = useSharedValue(0);
  const maxProgress = useRef(0);

  // Ensure progress never moves backward for the UI
  useEffect(() => {
    if (progress > maxProgress.current) {
      maxProgress.current = progress;
      animatedProgress.value = withTiming(progress, { duration: 500 });
    } else if (progress === 0) {
      // Reset if we are starting a completely new upload process
      maxProgress.current = 0;
      animatedProgress.value = 0;
    }
  }, [progress, animatedProgress]);

  const progressBarStyle = useAnimatedStyle(() => {
    return {
      width: `${animatedProgress.value}%`,
    };
  });

  const shineStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(animatedProgress.value, [0, 5, 100], [0, 1, 1]),
    };
  });

  return (
    <Modal
      isVisible={isVisible}
      statusBarTranslucent
      deviceHeight={deviceHeight}
      backdropColor="rgba(0, 0, 0, 0.6)"
      backdropTransitionOutTiming={0}
      animationIn="fadeIn"
      animationOut="fadeOut"
      style={styles.modal}
    >
      <View style={styles.container}>
        <View style={styles.content}>
          <BlurView
            style={styles.absolute}
            blurType="dark"
            blurAmount={15}
            reducedTransparencyFallbackColor="black"
          />
          <View style={styles.innerContent}>
            <View style={styles.track}>
              <Animated.View style={[styles.barContainer, progressBarStyle]}>
                <LinearGradient
                  // Red gradient instead of yellow/orange
                  colors={['#FF4B4B', '#FF0000']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={styles.bar}
                >
                  {/* Glossy shine on top */}
                  <Animated.View style={[styles.shine, shineStyle]}>
                    <LinearGradient
                      colors={['rgba(255, 255, 255, 0.6)', 'rgba(255, 255, 255, 0)']}
                      style={styles.fullSize}
                    />
                  </Animated.View>
                </LinearGradient>
              </Animated.View>
            </View>

            <Text style={styles.progressText}>
              {message ?? 'Uploading...'}
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: {
    margin: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  container: {
    width: '100%',
    paddingHorizontal: 25,
    alignItems: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 320,
    height: 180,
    backgroundColor: 'rgba(30, 30, 30, 0.4)',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  innerContent: {
    width: '100%',
    padding: 24,
    alignItems: 'center',
  },
  track: {
    width: '100%',
    height: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    overflow: 'hidden',
    justifyContent: 'center',
    padding: 2,
    marginBottom: 24,
  },
  barContainer: {
    height: '100%',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 1,
  },
  bar: {
    flex: 1,
    borderRadius: 8,
    position: 'relative',
  },
  shine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  fullSize: {
    flex: 1,
  },
  progressText: {
    color: '#9E8D6B',
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    letterSpacing: 1.5,
    textAlign: 'center',
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});

export default UploadProgressModal;
