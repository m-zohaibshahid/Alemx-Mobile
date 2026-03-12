import React, { useEffect } from 'react';
import { View, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import IconButton from 'components/icon-button';
import TextPrimary from 'components/typography/text-primary';
import AttachmentIcon from 'assets/svgs/add-circle.svg';
import ArrowLeftIcon from 'assets/svgs/arrow-left.svg';
import TrashIcon from 'assets/svgs/delete-white-icon.svg';

const TRANSITION_DURATION = 150;

type Variant = 'attachment' | 'cancel' | 'trash';

interface RecordingCancelButtonProps {
  variant: Variant;
  onPress: () => void;
  disabled?: boolean;
  isRecordingLocked?: boolean;
  isRecording?: boolean;
}

function variantToIndex(v: Variant): number {
  if (v === 'attachment') return 0;
  if (v === 'cancel') return 1;
  return 2;
}

export function RecordingCancelButton({
  variant,
  onPress,
  disabled = false,
  isRecordingLocked = false,
  isRecording = false,
}: RecordingCancelButtonProps) {
  const targetIndex = variantToIndex(variant);
  const animatedIndex = useSharedValue(targetIndex);

  useEffect(() => {
    animatedIndex.value = withTiming(targetIndex, {
      duration: TRANSITION_DURATION,
    });
  }, [targetIndex, animatedIndex]);

  const attachmentStyle = useAnimatedStyle(() => ({
    opacity: interpolate(animatedIndex.value, [0, 1, 2], [1, 0, 0], 'clamp'),
    position: 'absolute' as const,
    left: 0,
  }));

  const cancelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(animatedIndex.value, [0, 1, 2], [0, 1, 0], 'clamp'),
    position: 'absolute' as const,
    left: 0,
  }));

  const trashStyle = useAnimatedStyle(() => ({
    opacity: interpolate(animatedIndex.value, [0, 1, 2], [0, 0, 1], 'clamp'),
    position: 'absolute' as const,
    left: 0,
  }));

  return (
    <View
      style={{ minHeight: 42, minWidth: !isRecording ? 38 : 80, marginRight: 12, justifyContent: "center", }}
      pointerEvents="box-none"
    >
      <Animated.View
        style={attachmentStyle}
        pointerEvents={variant === 'attachment' ? 'auto' : 'none'}
      >
        <IconButton
          onPress={onPress}
          className="mr-3"
          disabled={disabled}
        >
          <AttachmentIcon
            color={disabled ? '#666' : 'white'}
            width={23}
            height={23}
            style={{ left: 8 }}
          />
        </IconButton>
      </Animated.View>

      <Animated.View
        style={cancelStyle}
        pointerEvents={variant === 'cancel' ? 'auto' : 'none'}
      >
        <TouchableOpacity
          onPress={onPress}
          style={{ flexDirection: 'row', alignItems: 'center', minHeight: 42 }}
          className="mr-3"
          activeOpacity={0.7}
        >
          {!isRecordingLocked && (
            <ArrowLeftIcon width={20} height={20} color="white" />
          )}
          <TextPrimary className="text-base text-white font-regular ml-1">
            Cancel
          </TextPrimary>
        </TouchableOpacity>
      </Animated.View>

      <Animated.View
        style={trashStyle}
        pointerEvents={variant === 'trash' ? 'auto' : 'none'}
      >
        <TouchableOpacity
          onPress={onPress}
          className="w-[30px] h-[42px] rounded-[21px] justify-center items-center mr-3"
          activeOpacity={0.7}
        >
          <TrashIcon width={20} height={20} color="white"
            style={{ left: 5 }}
          />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}
