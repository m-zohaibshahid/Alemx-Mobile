import { ReelCreateData } from 'navigation/screens/add-reel';
import React, {
  useEffect,
  useRef,
  useCallback,
  useMemo,
  useState
} from 'react';
import {
  View,
  Text,
  Dimensions,
  Animated,
  PanResponder,
  Platform
} from 'react-native';
import {
  Sepia,
  Polaroid,
  Kodachrome,
  Vintage,
  Cool,
  Warm,
  Grayscale,
  Contrast,
  Saturate,
  HueRotate,
  Nightvision,
  Technicolor,
  DuoTone,
  Tint,
  ColorTone,
  Predator,
  Lsd,
  Protanomaly,
  Deuteranomaly,
  Tritanomaly,
  Achromatopsia,
  Achromatomaly
} from 'react-native-color-matrix-image-filters';
import { TouchableOpacity, ScrollView } from 'react-native-gesture-handler';
import FastImage from 'react-native-fast-image';
import IconButton from 'components/icon-button';
import ArrowIcon from 'assets/svgs/arrow-up-tiny.svg';
import ArrowLineIcon from 'assets/svgs/arrow-line.svg';
import CancelPollReel from 'components/cancel-poll-reel';

interface FiltersReelProps {
  setStep: (value: number) => void;
  reel: ReelCreateData;
  setReel: (value: ReelCreateData) => void;
}

const INTENSITY_FILTERS = [
  'sepia',
  'grayscale',
  'contrast',
  'saturate',
  'huerotate'
];

const EXTRA_FILTERS = [
  'nightvision',
  'technicolor',
  'duotone',
  'tint',
  'colortone',
  'predator',
  'lsd'
];

const BASE_FILTERS = [
  'none',
  'polaroid',
  'kodachrome',
  'vintage',
  'cool',
  'warm'
];

const FILTER_LIST =
  Platform.OS === 'ios'
    ? [...BASE_FILTERS, ...EXTRA_FILTERS]
    : [...INTENSITY_FILTERS, ...BASE_FILTERS, ...EXTRA_FILTERS];

const { width } = Dimensions.get('window');
const SLIDER_WIDTH = width - 40;
const STEP_COUNT = 50;

type FilterComponentProps = {
  children: React.ReactNode;
  amount?: number;
};

const FilteredImage = React.forwardRef<
  { updateIntensity: (value: number) => void },
  {
    uri: string;
    filter: string;
    intensity: number;
    filterComponents: Record<
      string,
      React.FC<{ children: React.ReactNode; amount?: number }>
    >;
    onIntensityChange?: (value: number) => void;
    isDragging: boolean;
  }
>(
  (
    {
      uri,
      filter,
      intensity: initialIntensity,
      filterComponents,
      onIntensityChange,
      isDragging
    },
    ref
  ) => {
    const [localIntensity, setLocalIntensity] =
      React.useState(initialIntensity);

    React.useImperativeHandle(
      ref,
      () => ({
        updateIntensity: (value: number) => {
          setLocalIntensity(value);
          onIntensityChange?.(value);
        }
      }),
      [onIntensityChange]
    );

    React.useEffect(() => {
      if (!isDragging) {
        setLocalIntensity(initialIntensity);
      }
    }, [initialIntensity, isDragging]);

    const image = (
      <FastImage
        className='h-[375px] w-[226px] rounded-xl border border-gray-2 object-cover'
        source={{
          uri,
          priority: FastImage.priority.normal
        }}
        resizeMode={FastImage.resizeMode.cover}
      />
    );

    const FilterComponent = filterComponents[filter];
    if (!FilterComponent) return image;
    return <FilterComponent amount={localIntensity}>{image}</FilterComponent>;
  }
);

const FilterPreview = React.memo(
  ({
    uri,
    filter,
    filterComponents
  }: {
    uri: string;
    filter: string;
    filterComponents: Record<
      string,
      React.FC<{ children: React.ReactNode; amount?: number }>
    >;
  }) => {
    const image = (
      <FastImage
        className='h-[70px] w-[70px] rounded-xl border border-gray-2 object-cover'
        source={{
          uri,
          priority: FastImage.priority.normal
        }}
        resizeMode={FastImage.resizeMode.cover}
      />
    );
    const FilterComponent = filterComponents[filter];
    if (!FilterComponent) return image;
    return <FilterComponent amount={1}>{image}</FilterComponent>;
  }
);

function FiltersReel({ setStep, reel, setReel }: FiltersReelProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>('none');
  const [intensity, setIntensity] = useState<number>(1);
  const currentIntensity = useRef(intensity);
  const isDragging = useRef(false);
  const lastGestureX = useRef(0);
  const [isVisibleCancelModal, setIsVisibleCancelModal] = useState(false);
  const uri = reel.content.content.uri.startsWith('/')
    ? `file://${reel.content.content.uri}`
    : reel.content.content.uri;

  const thumbX = useRef(new Animated.Value(intensity * SLIDER_WIDTH)).current;

  const updateFinalIntensity = useCallback((value: number) => {
    setIntensity(value);
    currentIntensity.current = value;
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (_, gesture) => {
        isDragging.current = true;
        lastGestureX.current = gesture.x0;
      },
      onPanResponderMove: (_, gesture) => {
        if (Platform.OS === 'ios') {
          const newX = Math.max(
            0,
            Math.min(SLIDER_WIDTH, lastGestureX.current + gesture.dx - 20)
          );
          Animated.timing(thumbX, {
            toValue: newX,
            duration: 0,
            useNativeDriver: true
          }).start();

          const newIntensity = newX / SLIDER_WIDTH;
          currentIntensity.current = newIntensity;

          if (FilteredImageRef.current) {
            requestAnimationFrame(() => {
              FilteredImageRef.current?.updateIntensity(newIntensity);
            });
          }
        } else {
          const newX = Math.max(0, Math.min(SLIDER_WIDTH, gesture.moveX - 20));
          Animated.timing(thumbX, {
            toValue: newX,
            duration: 0,
            useNativeDriver: true
          }).start();

          const newIntensity = newX / SLIDER_WIDTH;
          currentIntensity.current = newIntensity;

          if (FilteredImageRef.current) {
            FilteredImageRef.current.updateIntensity(newIntensity);
          }
        }
      },
      onPanResponderRelease: (_, gesture) => {
        isDragging.current = false;
        const finalX =
          Platform.OS === 'ios'
            ? Math.max(
              0,
              Math.min(SLIDER_WIDTH, lastGestureX.current + gesture.dx - 20)
            )
            : Math.max(0, Math.min(SLIDER_WIDTH, gesture.moveX - 20));
        const finalIntensity = finalX / SLIDER_WIDTH;

        Animated.spring(thumbX, {
          toValue: finalX,
          useNativeDriver: true,
          speed: 12,
          bounciness: 0
        }).start(() => {
          updateFinalIntensity(finalIntensity);
        });
      },
      onPanResponderTerminate: () => {
        isDragging.current = false;
        updateFinalIntensity(currentIntensity.current);
      }
    })
  ).current;

  const FilteredImageRef = useRef<{ updateIntensity: (value: number) => void }>(
    null
  );

  const filterComponents = useMemo(
    () => ({
      sepia: ({ children, amount = 1 }: FilterComponentProps) => (
        <Sepia amount={amount}>{children}</Sepia>
      ),
      grayscale: ({ children, amount = 1 }: FilterComponentProps) => (
        <Grayscale amount={amount}>{children}</Grayscale>
      ),
      contrast: ({ children, amount = 1 }: FilterComponentProps) => (
        <Contrast amount={amount}>{children}</Contrast>
      ),
      saturate: ({ children, amount = 1 }: FilterComponentProps) => (
        <Saturate amount={amount}>{children}</Saturate>
      ),
      huerotate: ({ children, amount = 1 }: FilterComponentProps) => (
        <HueRotate amount={amount * 3.14}>{children}</HueRotate>
      ),
      polaroid: ({ children }: FilterComponentProps) => (
        <Polaroid>{children}</Polaroid>
      ),
      kodachrome: ({ children }: FilterComponentProps) => (
        <Kodachrome>{children}</Kodachrome>
      ),
      vintage: ({ children }: FilterComponentProps) => (
        <Vintage>{children}</Vintage>
      ),
      cool: ({ children }: FilterComponentProps) => <Cool>{children}</Cool>,
      warm: ({ children }: FilterComponentProps) => <Warm>{children}</Warm>,
      nightvision: ({ children }: FilterComponentProps) => (
        <Nightvision>{children}</Nightvision>
      ),
      technicolor: ({ children }: FilterComponentProps) => (
        <Technicolor>{children}</Technicolor>
      ),
      duotone: ({ children }: FilterComponentProps) => (
        <DuoTone>{children}</DuoTone>
      ),
      tint: ({ children }: FilterComponentProps) => <Tint>{children}</Tint>,
      colortone: ({ children }: FilterComponentProps) => (
        <ColorTone>{children}</ColorTone>
      ),
      predator: ({ children }: FilterComponentProps) => (
        <Predator>{children}</Predator>
      ),
      lsd: ({ children }: FilterComponentProps) => <Lsd>{children}</Lsd>
    }),
    []
  );

  const handleFilterSelect = useCallback((filter: string) => {
    setSelectedFilter(filter);
  }, []);

  const formatFilterName = useCallback((filterKey: string) => {
    return filterKey
      .replace(/([A-Z])/g, ' $1')
      .trim()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }, []);

  const showIntensitySlider = useMemo(
    () =>
      Platform.OS !== 'ios' &&
      selectedFilter !== 'none' &&
      INTENSITY_FILTERS.includes(selectedFilter),
    [selectedFilter]
  );

  function handleSaveFilter() {
    if (selectedFilter !== 'none') {
      setReel({
        ...reel,
        content: {
          ...reel.content,
          filter: selectedFilter,
          intensity: intensity ? intensity : null
        }
      });
    } else {
      setReel({
        ...reel,
        content: {
          ...reel.content,
          filter: null,
          intensity: null
        }
      });
    }
    setStep(2);
  }

  useEffect(() => {
    if (reel.content.filter) {
      setSelectedFilter(reel.content.filter);
    }
    if (reel.content.intensity) {
      setIntensity(reel.content.intensity);
    }
  }, [reel]);

  return (
    <View className='flex-1'>
      {/* #580 added functionality that the side buttons are absolutely on the sides of the screen, made the picture a little smaller, and added the ability to scroll the page*/}
      <ScrollView className='flex-1' showsVerticalScrollIndicator={false}>
        <View className='relative pb-[80px]'>
          <View className='bg-black-10'>
            <View className='flex-row items-start pt-[16px] px-[17px] justify-center relative'>
              <IconButton
                onPress={() => setIsVisibleCancelModal(true)}
                className='mr-[30px] w-[40px] justify-center absolute left-[17px] top-4'>
                <ArrowIcon color='white' width={30} height={30} />
              </IconButton>
              <FilteredImage
                ref={FilteredImageRef}
                uri={uri}
                filter={selectedFilter}
                intensity={intensity}
                filterComponents={filterComponents}
                isDragging={isDragging.current}
                onIntensityChange={value => {
                  if (!isDragging.current) {
                    updateFinalIntensity(value);
                  }
                }}
              />
              <IconButton
                className='w-[40px] h-[40px] bg-red-8 rounded-full ml-[30px] absolute right-[17px] top-4'
                onPress={() => setStep(4)}>
                <ArrowLineIcon
                  color='white'
                  width={18}
                  height={18}
                  className='rotate-90'
                />
              </IconButton>
            </View>
            <View className='mt-[47px] flex-row items-center justify-center mb-[15px]'>
              <View className='py-[6px] px-[10px] rounded-lg bg-blue-2'>
                <Text className='text-lm-primary font-inter font-normal text-[13px]'>
                  Filters
                </Text>
              </View>
              <View className='flex-row items-center ml-[14px]'>
                <Text className='text-gray-20 font-inter font-normal text-[13px]'>
                  #
                </Text>
                <Text className='text-gray-20 font-inter font-normal text-[13px] ml-2'>
                  Correction
                </Text>
              </View>
            </View>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className='mt-[46px] mx-4'>
            {FILTER_LIST.map((filter, index) => {
              const isActive = selectedFilter === filter;
              return (
                <TouchableOpacity
                  key={filter}
                  className={`relative rounded-xl ${index !== 0 ? 'ml-[10px]' : ''
                    } ${isActive ? 'border border-lm-primary' : ''}`}
                  onPress={() => handleFilterSelect(filter)}>
                  <FilterPreview
                    uri={uri}
                    filter={filter}
                    filterComponents={filterComponents}
                  />
                  {isActive &&
                    Platform.OS !== 'ios' &&
                    INTENSITY_FILTERS.includes(filter) && (
                      <View className='absolute w-full h-full items-center justify-center'>
                        <Text className='font-inter font-medium text-[15px] text-lm-primary'>
                          {(intensity * 100).toFixed(0)}
                        </Text>
                      </View>
                    )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          {showIntensitySlider && (
            <View className='mt-[36px] items-center'>
              <View
                style={{
                  width: SLIDER_WIDTH
                }}
                className='flex-row justify-between h-[14px]'>
                {Array.from({ length: STEP_COUNT }).map((_, i) => (
                  <View
                    key={i}
                    className={`w-[1px] h-[16px] ${i === 0 || (i + 1) % 10 === 0
                      ? 'bg-lm-primary'
                      : 'bg-gray-5'
                      }`}
                  />
                ))}
              </View>
              <View
                style={{
                  width: SLIDER_WIDTH
                }}
                className='top-[10px] left-[17px] h-[40px] absolute'>
                <Animated.View
                  {...panResponder.panHandlers}
                  style={{
                    transform: [{ translateX: thumbX }],
                    position: 'absolute',
                    top: -22,
                    width: 2,
                    height: 40,
                    backgroundColor: 'white',
                    borderRadius: 16,
                    zIndex: 10,
                    ...(Platform.OS === 'ios' && {
                      shadowOpacity: 0,
                      shadowRadius: 0,
                      shadowOffset: { width: 0, height: 0 },
                      shadowColor: 'transparent'
                    })
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 20, right: 20 }}
                />
              </View>
            </View>
          )}
          <Text className='mt-6 text-center font-inter font-normal text-[11px] text-lm-primary'>
            {formatFilterName(selectedFilter)}
          </Text>
        </View>
      </ScrollView>
      {selectedFilter && (
        <View className='absolute bottom-0 left-0 right-0 flex-row w-full px-4 h-[45px] bg-[#191b2c]'>
          <View className='flex-1 mr-3'>
            <TouchableOpacity
              className='w-full h-full py-3 rounded-xl bg-gray-2 items-center justify-center'
              onPress={() => setIsVisibleCancelModal(true)}>
              <Text className='text-center font-inter font-normal text-[15px] text-lm-primary'>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
          <View className='flex-1'>
            <TouchableOpacity
              className='w-full h-full py-3 rounded-xl bg-red-11 items-center justify-center'
              onPress={handleSaveFilter}>
              <Text className='text-center font-inter font-normal text-[15px] text-lm-primary'>
                Add
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      <CancelPollReel
        isOpen={isVisibleCancelModal}
        setIsOpen={() => setIsVisibleCancelModal(false)}
        handleDelete={() => setStep(2)}
        title='Discard changes?'
        descr='If you return, changes will not be saved.'
        btnText='Discard'
      />
    </View>
  );
}

export default React.memo(FiltersReel);
