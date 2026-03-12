import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import UnlockIcon from 'assets/svgs/unlock.svg';
import LockIcon from 'assets/svgs/lock.svg';
import ArrowUpIcon from 'assets/svgs/arrow-up-tiny.svg';
import SendIcon from 'assets/svgs/send.svg';
import { MicButtonWithWave } from 'components/mic-buttonwave';

const HOLD_DURATION = 1000; // ms
const LOCK_THRESHOLD = 70; // px – drag up past this to show red lock and allow lock on release
const LOCK_PILL_BOTTOM_OFFSET = 80; // align bottom of pill with pause button position (bottom-20)
const LOCK_PILL_HEIGHT = 88;
const LOCK_PILL_SIZE_ROUND = 38; // collapsed pill is full circle (width = height)
const LOCK_OFFSET_DOWN = (LOCK_PILL_HEIGHT - LOCK_PILL_SIZE_ROUND) / 2; // 25 – lock offset from center when at bottom

const SPRING_CONFIG = { damping: 18, stiffness: 180 };
const RETURN_TIMING = { duration: 200, easing: Easing.out(Easing.ease) };

interface Props {
  children: React.ReactNode;
  onStart?: () => void;
  onCancel?: () => void;
  onLock?: () => void;
  onSend?: () => void;
  onTap?: () => void;
  isRecordingLocked?: boolean;
  isRecordingPaused?: boolean;
  isRecordingStopped?: boolean;
  disabled?: boolean;
  /** When true (recording started) and not locked, show the sliding lock affordance above the mic */
  isRecording?: boolean;
}

export function RecordingGestureButton({
  children,
  onStart,
  onCancel,
  onLock,
  onSend,
  onTap,
  isRecordingLocked = false,
  isRecordingPaused = false,
  isRecordingStopped = false,
  disabled = false,
  isRecording = false,
}: Props) {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const scale = useSharedValue(1);
  const pillOpacity = useSharedValue(1);

  const locked = useSharedValue(false);
  const canceled = useSharedValue(false);
  const isHolding = useSharedValue(false);

  const [showLockPill, setShowLockPill] = useState(false);
  const holdTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const releasedRef = useRef(false);

  const showSendIcon =
    isRecordingLocked || isRecordingPaused || isRecordingStopped;

  useEffect(() => {
    if (!isRecording) {
      setShowLockPill(false);
    }
  }, [isRecording]);

  const reset = () => {
    x.value = withTiming(0, RETURN_TIMING);
    y.value = withTiming(0, RETURN_TIMING);
    scale.value = withTiming(1, RETURN_TIMING);
    pillOpacity.value = 1;
    locked.value = false;
    canceled.value = false;
    isHolding.value = false;
    setShowLockPill(false);
  };

  const clearHoldTimer = () => {
    const id = holdTimeoutRef.current;
    if (id != null) {
      clearTimeout(id);
      holdTimeoutRef.current = null;
    }
  };

  const scheduleHoldTimer = () => {
    releasedRef.current = false;
    holdTimeoutRef.current = setTimeout(() => {
      if (releasedRef.current) return;
      startHolding();
    }, HOLD_DURATION);
  };

  const handleGestureEnd = () => {
    releasedRef.current = true;
    clearHoldTimer();
  };

  const startHolding = () => {
    if (releasedRef.current) return;
    isHolding.value = true;
    pillOpacity.value = 1;
    scale.value = withSpring(1.15);
    setShowLockPill(true);
    onStart?.();
  };

  const pan = Gesture.Pan()
    .minDistance(0)
    .enabled(!showSendIcon)
    .onBegin(() => {
      if (isRecordingLocked || showSendIcon) return;

      locked.value = false;
      canceled.value = false;
      isHolding.value = false;

      runOnJS(scheduleHoldTimer)();
    })
    .onUpdate(e => {
      if (
        isRecordingLocked ||
        !isHolding.value ||
        locked.value ||
        canceled.value
      )
        return;

      x.value = Math.min(0, e.translationX);
      y.value = Math.min(0, e.translationY);

      // Cancel (swipe left)
      if (x.value < -80) {
        canceled.value = true;
        if (onCancel) runOnJS(onCancel)();
        runOnJS(reset)();
        return;
      }

      // Lock (swipe up)
      if (y.value < -LOCK_THRESHOLD) {
        locked.value = true;
        pillOpacity.value = 0;
        scale.value = withTiming(1, RETURN_TIMING);
        x.value = withTiming(0, RETURN_TIMING);
        y.value = withTiming(0, RETURN_TIMING);
        runOnJS(setShowLockPill)(false);
        if (onLock) runOnJS(onLock)();
      }
    })
    .onEnd(() => {
      runOnJS(handleGestureEnd)();

      // Simple tap (release before hold) → toggle mic/video
      if (!isHolding.value) {
        if (onTap) runOnJS(onTap)();
        runOnJS(reset)();
        return;
      }

      if (!isRecordingLocked && !locked.value && !canceled.value) {
        if (onSend) runOnJS(onSend)();
      }

      if (!locked.value) {
        runOnJS(reset)();
      } else {
        x.value = withTiming(0, RETURN_TIMING);
        y.value = withTiming(0, RETURN_TIMING);
        scale.value = withTiming(1, RETURN_TIMING);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { scale: scale.value },
    ],
  }));

  const pillAnimatedStyle = useAnimatedStyle(() => {
    const p = interpolate(y.value, [0, -LOCK_THRESHOLD], [0, 1], 'clamp');
    return {
      opacity: pillOpacity.value,
      height: interpolate(p, [0, 1], [LOCK_PILL_HEIGHT, LOCK_PILL_SIZE_ROUND], 'clamp'),
      width: LOCK_PILL_SIZE_ROUND,
      borderRadius: LOCK_PILL_SIZE_ROUND / 2,
    };
  });

  const arrowOpacityStyle = useAnimatedStyle(() => {
    const p = interpolate(y.value, [0, -LOCK_THRESHOLD], [0, 1], 'clamp');
    return {
      opacity: interpolate(p, [0.6, 1], [1, 0], 'clamp'),
    };
  });

  const lockIconTranslateY = useAnimatedStyle(() => {
    const p = interpolate(y.value, [0, -LOCK_THRESHOLD], [0, 1], 'clamp');
    return {
      transform: [{ translateY: interpolate(p, [0, 1], [LOCK_OFFSET_DOWN, 0], 'clamp') }],
    };
  });

  const unlockIconOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(y.value, [0, -LOCK_THRESHOLD], [1, 0], 'clamp'),
  }));

  const lockIconOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(y.value, [0, -LOCK_THRESHOLD], [0, 1], 'clamp'),
  }));

  const showLockAffordance = showLockPill && !isRecordingLocked;

  return (
    <View style={styles.wrapper}>
      {showLockAffordance && (
        <View style={styles.lockPillContainer}>
          <Animated.View style={[styles.lockPillBase, pillAnimatedStyle]}>
            <Animated.View style={[styles.arrowWrap, arrowOpacityStyle]}>
              <ArrowUpIcon width={20} height={20} color="white" />
            </Animated.View>
            <Animated.View style={[styles.lockIconTrack, lockIconTranslateY]}>
              <Animated.View style={[styles.iconWrap, unlockIconOpacity]}>
                <UnlockIcon width={20} height={20} color="white" />
              </Animated.View>
              <Animated.View style={[styles.iconWrap, styles.lockIconWrap, lockIconOpacity]}>
                <LockIcon width={18} height={18} color="#E63855" />
              </Animated.View>
            </Animated.View>
          </Animated.View>
        </View>
      )}
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.container, animatedStyle]}>
          {showSendIcon ? (
            <TouchableOpacity
              onPress={onSend ?? (() => {})}
              activeOpacity={0.7}
              style={[styles.sendTouchable, disabled && { opacity: 0.5 }]}
              disabled={disabled}
            >
              <MicButtonWithWave
                icon={<SendIcon width={20} height={20} color="white" />}
                isRecording={true}
                backgroundColor="#E63855"
                showWave={false}
              />
            </TouchableOpacity>
          ) : (
            children
          )}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'visible',
  },
  lockPillContainer: {
    position: 'absolute',
    bottom: LOCK_PILL_BOTTOM_OFFSET,
    left: 0,
    right: 0,
    height: LOCK_PILL_HEIGHT,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  lockPillBase: {
    backgroundColor: '#1E1F2E',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  arrowWrap: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockIconTrack: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockIconWrap: {},
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendTouchable: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
