import React, { memo, useCallback, } from 'react';
import { View, Text } from 'react-native';
import Slider from '@react-native-community/slider';
import StyledVideo from 'components/styled/video';
import { Dimensions } from 'react-native';
import { ReelsData } from 'types/services/reels';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface ReelsVideoSliderProps {
  isVisible: boolean;
  isVideo: boolean;
  isPreviewVisible: boolean;
  duration: number;
  currentTime: number;
  previewPosition: number;
  previewRef: React.RefObject<any>;
  currentReel: ReelsData | null;
  onValueChange: (value: number) => void;
  onSlidingComplete: (value: number) => void;
  onPressOutside: () => void;
}

const ReelsVideoSlider = memo<ReelsVideoSliderProps>(
  ({
    isVisible,
    isVideo,
    isPreviewVisible,
    duration,
    currentTime,
    previewPosition,
    previewRef,
    currentReel,
    onValueChange,
    onSlidingComplete,
    onPressOutside
  }) => {
    const formatTime = (seconds: number) => {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = Math.floor(seconds % 60);
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    if (!isVisible) return null;

    return (
      <>
        <View className="absolute bottom-[-18px] left-5 right-5 z-50 h-[35px] justify-end mx-[-24px]">
          <Slider
            minimumValue={0}
            maximumValue={duration}
            value={currentTime}
            onValueChange={onValueChange}
            onSlidingComplete={onSlidingComplete}
            minimumTrackTintColor="white"
            maximumTrackTintColor="#21222e"
            thumbTintColor="transparent"
          />
        </View>
        {isPreviewVisible && currentReel && (
          <View
            style={{
              left: previewPosition - 39 // Centering the (78px width) preview
            }}
            className="absolute bottom-11 items-center z-50">
            <View className="w-[78px] h-[150px] rounded-lg overflow-hidden border border-blue-2 bg-black">
              <StyledVideo
                ref={previewRef}
                source={{
                  uri: currentReel.reel_images[0]?.images.image_url
                }}
                resizeMode="cover"
                volume={0}
                paused={true}
                className="w-full h-full"
              />
            </View>
            <Text className="text-white text-[12px] font-inter mt-2">
              {formatTime(currentTime)}
            </Text>
          </View>
        )}
      </>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.isVisible === nextProps.isVisible &&
      prevProps.isVideo === nextProps.isVideo &&
      prevProps.isPreviewVisible === nextProps.isPreviewVisible &&
      prevProps.duration === nextProps.duration &&
      prevProps.currentTime === nextProps.currentTime &&
      prevProps.previewPosition === nextProps.previewPosition &&
      prevProps.currentReel?.id === nextProps.currentReel?.id
    );
  }
);

ReelsVideoSlider.displayName = 'ReelsVideoSlider';

export default ReelsVideoSlider;

