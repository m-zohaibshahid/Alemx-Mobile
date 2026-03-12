import React, { useState, useRef } from 'react';
import { View, TouchableOpacity, StyleSheet, PanResponder } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import ArrowLeftIcon from 'assets/svgs/arrow-left.svg';
import MicrophoneIcon from 'assets/svgs/microphone-recording.svg';

interface VoiceRecordingBarProps {
  visible: boolean;
  onCancel: () => void;
  onSend: () => void;
  recordingTime: number; 
  isRecording: boolean;
}

const CANCEL_THRESHOLD = 100; 

export function VoiceRecordingBar({
  visible,
  onCancel,
  onSend,
  recordingTime,
  isRecording
}: VoiceRecordingBarProps) {
  const insets = useSafeAreaInsets();
  const [isCancelling, setIsCancelling] = useState(false);
  const panResponderRef = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (evt, gestureState) => {
        if (gestureState.dx < -CANCEL_THRESHOLD) {
          setIsCancelling(true);
        } else {
          setIsCancelling(false);
        }
      },
      onPanResponderRelease: (evt, gestureState) => {
        if (gestureState.dx < -CANCEL_THRESHOLD) {
          setIsCancelling(false);
          onCancel();
        } else {
          setIsCancelling(false);
          onSend();
        }
      }
    })
  ).current;

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!visible) return null;

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <View style={styles.bar}>
        <TouchableOpacity
          onPress={onCancel}
          style={styles.cancelButton}
          activeOpacity={0.7}>
          <ArrowLeftIcon width={20} height={20} color="white" />
          <TextPrimary className='text-base text-white font-regular ml-1'>
            Cancel
          </TextPrimary>
        </TouchableOpacity>

        <View style={styles.timerContainer}>
          {isRecording && (
            <View style={[styles.recordingIndicator, isCancelling && styles.recordingIndicatorCancelling]} />
          )}
          <TextPrimary className='text-base text-white font-regular ml-2'>
            {formatTime(recordingTime)}
          </TextPrimary>
        </View>

        <TouchableOpacity
          {...panResponderRef.panHandlers}
          style={[
            styles.micButton,
            isCancelling && styles.micButtonCancelling
          ]}
          activeOpacity={1}>
          <MicrophoneIcon width={24} height={24} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    zIndex: 1000
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#27283F',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginVertical: 8
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center'
  },
  recordingIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF0000',
    marginRight: 4
  },
  recordingIndicatorCancelling: {
    backgroundColor: '#FF8000'
  },
  micButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E63855',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#E63855',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8
  },
  micButtonCancelling: {
    backgroundColor: '#FF8000',
    shadowColor: '#FF8000'
  }
});
