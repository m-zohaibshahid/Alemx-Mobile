import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import Slider from '@react-native-community/slider';

import { COLORS } from 'lib/colors';
import { getVideoDuration } from 'lib/utils/video-duration';


interface Props {
  disabled?: boolean;
  currentTime: number;
  duration: number;
  onSlideStart: () => void;
  onSlideComplete: () => void;
  onSlideCapture: ({ seekTime }: { seekTime: number }) => void;
}

function VideoProgressBar({
  disabled,
  currentTime,
  duration,
  onSlideCapture,
  onSlideStart,
  onSlideComplete,
}: Props) {
  const position = useMemo(() => getVideoDuration(currentTime), [currentTime]);
  const leftDuration = useMemo(() => getVideoDuration((duration - currentTime)), [duration, currentTime]);

  function handleOnSlide(time: number) {
    onSlideCapture({
      seekTime: time,
    });
  }

  return (
    <View className='flex-row items-center absolute bottom-6 left-7 right-7'>
      <Text className='text-[11px] leading-[15px] font-int-medium text-txt-dm-primary'>
        {position}
      </Text>
      <View className='flex-1'>
        <Slider
          disabled={disabled}
          value={currentTime}
          minimumValue={0}
          maximumValue={duration}
          step={0}
          onValueChange={handleOnSlide}
          onSlidingStart={onSlideStart}
          onSlidingComplete={onSlideComplete}
          minimumTrackTintColor={COLORS.txtDmPrimary}
          maximumTrackTintColor={COLORS.gray90}
          thumbTintColor='transparent'
        />
      </View>
      <Text className='text-[11px] leading-[15px] font-int-medium text-txt-dm-primary'>
        -{leftDuration}
      </Text>
    </View>
  );
}

export default VideoProgressBar;
