import { ReelCreateData } from 'navigation/screens/add-reel';
import {
  View,
  TouchableOpacity,
  Modal,
  Text,
  PanResponder,
  Animated,
  GestureResponderEvent,
  ScrollView,
  findNodeHandle,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent
} from 'react-native';
import FastImage from 'react-native-fast-image';
import Svg, { Rect } from 'react-native-svg';
import Sound from 'react-native-sound';
import { useState, useEffect, useRef } from 'react';
import SoundIcon from 'assets/svgs/volume-reel.svg';
import CutIcon from 'assets/svgs/cut-reel.svg';
import ReplaceIcon from 'assets/svgs/replace-reel.svg';
import TrashIcon from 'assets/svgs/trash.svg';

interface WaveformViewProps {
  waveformData: string;
  duration: number;
  height: number;
  albumImage: string;
  audioUrl: string;
  barsPerSecond?: number;
  barWidth?: number;
  spacing?: number;
  widthLine: number;
  onSelectionChange?: (startTime: number, endTime: number) => void;
  parentScrollViewRef?: React.RefObject<ScrollView>;
  setStepEditPreview: (value: number) => void;
  setReel: (value: any) => void;
}

function downsamplePeaks(peaks: number[], targetCount: number): number[] {
  if (peaks.length <= targetCount) return peaks;

  const sampled: number[] = [];
  const bucketSize = peaks.length / targetCount;

  for (let i = 0; i < targetCount; i++) {
    const start = Math.floor(i * bucketSize);
    const end = Math.floor((i + 1) * bucketSize);
    const bucket = peaks.slice(start, end);
    const avg = bucket.reduce((sum, val) => sum + val, 0) / bucket.length;
    sampled.push(avg);
  }

  return sampled;
}

const PADDING = 0;

function WaveformView({
  waveformData,
  duration,
  height,
  albumImage,
  audioUrl,
  barsPerSecond = 5,
  barWidth = 2,
  spacing = 2,
  widthLine,
  onSelectionChange,
  parentScrollViewRef,
  setStepEditPreview,
  setReel
}: WaveformViewProps) {
  const [sound, setSound] = useState<Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isCutting, setIsCutting] = useState(false);
  const [, forceUpdate] = useState(0);
  const pan = useRef(new Animated.Value(0)).current;
  const waveformRef = useRef<View>(null);
  const cutBlockRef = useRef<View>(null);
  const lastPositionRef = useRef(0);
  const SCROLL_THRESHOLD = 50;
  const SCROLL_SPEED = 5;
  const parsed = JSON.parse(waveformData);
  const originalPeaks: number[] = parsed.peaks;
  const totalBars = Math.min(
    Math.floor(duration * barsPerSecond),
    originalPeaks.length
  );
  const width = totalBars * (barWidth + spacing) - spacing;
  const peaks = downsamplePeaks(originalPeaks, totalBars);
  const maxPeak = Math.max(...peaks) || 1;
  const scaledPeaks = peaks.map(p => (p / maxPeak) * height);
  const centerY = height / 2;
  const [showMenu, setShowMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pan.setOffset(lastPositionRef.current);
        pan.setValue(0);
      },
      onPanResponderMove: (_, gestureState) => {
        let newPos = lastPositionRef.current + gestureState.dx;
        newPos = Math.max(0, Math.min(newPos, width - widthLine));
        pan.setValue(newPos - lastPositionRef.current);
        const { startTime, endTime } = getSelectionBounds();
        onSelectionChange?.(startTime, endTime);
        setReel((prev: ReelCreateData) => ({
          ...prev,
          music: prev.music
            ? {
                ...prev.music,
                startTime,
                endTime
              }
            : null
        }));
        forceUpdate(v => v + 1);
      },
      onPanResponderRelease: (_, gestureState) => {
        let newPos = lastPositionRef.current + gestureState.dx;
        newPos = Math.max(0, Math.min(newPos, width - widthLine));
        lastPositionRef.current = newPos;
        pan.flattenOffset();
        const { startTime, endTime } = getSelectionBounds();
        onSelectionChange?.(startTime, endTime);
        setReel((prev: ReelCreateData) => ({
          ...prev,
          music: prev.music
            ? {
                ...prev.music,
                startTime,
                endTime
              }
            : null
        }));
      }
    })
  ).current;

  function stopPlayback() {
    if (!sound) return;

    sound.stop(() => {
      setIsPlaying(false);
    });
  }

  function handlePlayPause() {
    if (!sound) return;

    if (isPlaying) {
      sound.pause();
      setIsPlaying(false);
    } else {
      sound.play(success => {
        if (success) {
          setIsPlaying(false);
        } else {
        }
      });
      setIsPlaying(true);
    }
  }

  function handleLongPress(event: any) {
    const { pageY } = event.nativeEvent;
    setMenuPosition({ x: 0, y: pageY - 40 });
    setShowMenu(true);
  }

  function handleCutPress() {
    setIsCutting(true);
    setShowMenu(false);
    if (!isCutting) {
      lastPositionRef.current = 0;
      pan.setValue(0);
    }
  }

  const getSelectionBounds = () => {
    const realWidth = width - 2 * PADDING;
    const offset = lastPositionRef.current - PADDING;
    const startTime = (offset / realWidth) * duration;
    const endTime = ((offset + widthLine) / realWidth) * duration;
    console.log('Selection:', startTime, endTime);
    return { startTime, endTime };
  };

  function handleDeleteMusic() {
    setReel((prev: any) => ({
      ...prev,
      music: null
    }));
    setShowMenu(false);
  }

  useEffect(() => {
    if (parentScrollViewRef?.current) {
      const scrollView = parentScrollViewRef.current;
      const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (isCutting) {
          const scrollX = event.nativeEvent.contentOffset.x;
          pan.setValue(lastPositionRef.current + scrollX);
        }
      };

      scrollView.addEventListener('scroll', handleScroll);
      return () => {
        scrollView.removeEventListener('scroll', handleScroll);
      };
    }
  }, [isCutting, lastPositionRef, parentScrollViewRef]);

  useEffect(() => {
    const newSound = new Sound(audioUrl, '', error => {
      if (error) {
        return;
      }
    });

    setSound(newSound);

    return () => {
      if (sound) {
        sound.release();
      }
    };
  }, [audioUrl]);

  return (
    <View className='relative'>
      {showMenu ? (
        <View className='rounded-2xl bg-blue-20 py-[3px] px-[10px] mb-2 flex-row items-center justify-between border border-blue-2'>
          <TouchableOpacity
            onLongPress={handleLongPress}
            delayLongPress={200}
            activeOpacity={0.7}
            className='flex-row items-center py-[9px] px-3 rounded-2xl border border-blue-2 bg-dm-primary'>
            <TouchableOpacity
              onPress={handlePlayPause}
              onLongPress={stopPlayback}
              delayLongPress={200}>
              <FastImage
                className='w-6 h-6 rounded-full mr-[9px]'
                source={{
                  uri: albumImage,
                  priority: FastImage.priority.normal
                }}
                resizeMode={FastImage.resizeMode.cover}
              />
            </TouchableOpacity>
            <View style={{ position: 'relative' }}>
              <Svg width={width} height={height}>
                {scaledPeaks.map((barHeight: number, index: number) => (
                  <Rect
                    key={index}
                    x={index * (barWidth + spacing)}
                    y={centerY - barHeight / 2}
                    width={barWidth}
                    height={barHeight}
                    fill='#007AFF'
                    opacity={1}
                    rx={barWidth / 2}
                  />
                ))}
              </Svg>
            </View>
          </TouchableOpacity>
        </View>
      ) : (
        <View className='relative'>
          <View ref={waveformRef} className='relative'>
            <TouchableOpacity
              onLongPress={handleLongPress}
              delayLongPress={200}
              activeOpacity={0.7}
              className='flex-row items-center py-[9px] px-3 rounded-2xl border border-blue-2 bg-dm-primary'>
              <TouchableOpacity
                onPress={handlePlayPause}
                onLongPress={stopPlayback}
                delayLongPress={200}>
                <FastImage
                  className='w-6 h-6 rounded-full mr-[9px]'
                  source={{
                    uri: albumImage,
                    priority: FastImage.priority.normal
                  }}
                  resizeMode={FastImage.resizeMode.cover}
                />
              </TouchableOpacity>
              <View style={{ position: 'relative' }}>
                <Svg width={width} height={height}>
                  {scaledPeaks.map((barHeight: number, index: number) => {
                    const x = index * (barWidth + spacing);
                    return (
                      <Rect
                        key={index}
                        x={x}
                        y={centerY - barHeight / 2}
                        width={barWidth}
                        height={barHeight}
                        fill='#007AFF'
                        opacity={1}
                        rx={barWidth / 2}
                      />
                    );
                  })}
                </Svg>
              </View>
            </TouchableOpacity>
            {isCutting && (
              <Animated.View
                ref={cutBlockRef}
                {...panResponder.panHandlers}
                style={[
                  {
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: widthLine,
                    height: height + 24,
                    backgroundColor: 'rgba(0, 122, 255, 0.2)',
                    borderWidth: 2,
                    borderColor: '#007AFF',
                    borderRadius: 16,
                    transform: [{ translateX: pan }]
                  }
                ]}>
                <View
                  style={{
                    position: 'absolute',
                    top: -20,
                    left: '50%',
                    transform: [{ translateX: -10 }],
                    width: 20,
                    height: 20,
                    backgroundColor: '#007AFF',
                    borderRadius: 10
                  }}
                />
              </Animated.View>
            )}
          </View>
        </View>
      )}
      <Modal
        visible={showMenu}
        transparent
        animationType='fade'
        onRequestClose={() => setShowMenu(false)}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
          className='flex-1'>
          <View
            className='flex-row px-[10px] py-[4px] bg-blue-20 w-[228px] rounded-2xl border border-blue-2'
            style={{
              position: 'absolute',
              top: menuPosition.y - 65,
              left: '23%'
            }}>
            <TouchableOpacity
              className='flex-col w-1/4 h-[60px] justify-center items-center'
              onPress={() => setStepEditPreview(3)}>
              <SoundIcon color='white' className='mb-2' />
              <Text className='font-inter font-normal text-[12px] text-lm-primary'>
                Volume
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-col w-1/4 h-[60px] justify-center items-center'
              onPress={handleCutPress}>
              <CutIcon color='white' className='mb-2' />
              <Text className='font-inter font-normal text-[12px] text-lm-primary'>
                Cut
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-col w-1/4 h-[60px] justify-center items-center'
              onPress={() => setStepEditPreview(2)}>
              <ReplaceIcon color='white' className='mb-2' />
              <Text className='font-inter font-normal text-[12px] text-lm-primary'>
                Replace
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-col w-1/4 h-[60px] justify-center items-center'
              onPress={handleDeleteMusic}>
              <TrashIcon color='white' className='mb-2' />
              <Text className='font-inter font-normal text-[12px] text-lm-primary'>
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

export default WaveformView;
