import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  GestureResponderEvent,
  PanResponder,
  PanResponderGestureState,
  Permission,
  PermissionsAndroid,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
  Dimensions,
  AppState
} from 'react-native';
import Sound from 'react-native-sound';
import FastImage from 'react-native-fast-image';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useNavigation } from '@react-navigation/native';
import {
  PERMISSIONS,
  RESULTS,
  requestMultiple
} from 'react-native-permissions';
import {
  PESDK,
  PhotoEditorModal,
  Configuration as PhotoConfig,
  ImageExportType
} from 'react-native-photoeditorsdk';
import {
  VESDK,
  VideoEditorModal,
  Configuration as VideoConfig
} from 'react-native-videoeditorsdk';

import IconButton from 'components/icon-button';
import PickSmileReel from 'components/pick-smile-reel';
import FilteredImageWrapper from 'components/filtered-image-wrapper';
import CancelPollReel from 'components/cancel-poll-reel';
import EditPreviewReel from 'components/edit-preview-reel';
import MusicReel from 'components/music-reel';
import MediaEditor, { type MediaItem } from 'components/media-editor';
import { colorsForCreateReel } from './colors';

import {
  ReelContentData,
  ReelCreateData,
  ReelStickerData,
  ReelTextsData
} from 'navigation/screens/add-reel';

import { IS_ANDROID } from 'lib/constants/platform';

import CloseIcon from 'assets/svgs/close-reels.svg';
import FilterIcon from 'assets/svgs/filters-reels.svg';
import MusicIcon from 'assets/svgs/music-reels.svg';
import TextIcon from 'assets/svgs/text-reels.svg';
import SmileIcon from 'assets/svgs/smile-reels.svg';
import CutIcon from 'assets/svgs/cut-reels.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import TrackIcon from 'assets/svgs/track.svg';
import NightModeOffIcon from 'assets/svgs/night-mode-off.svg';
import NightModeOnIcon from 'assets/svgs/night-mode-on.svg';
import TextReelRightIcon from 'assets/svgs/text-reel-right.svg';
import TextReelLeftIcon from 'assets/svgs/text-left-reel.svg';
import PaletteIcon from 'assets/svgs/palette.svg';
import StyleTextIcon from 'assets/svgs/style-text.svg';

import StyledVideo from 'components/styled/video';

const MIN_Y = 10;
const MAX_Y = 70;
const MAX_X = 90;

interface PreviewCreateReelProps {
  handleClose: () => void;
  activeReel: ReelContentData;
  reel: ReelCreateData;
  setReel: (value: any) => void;
  setStep: (value: number) => void;
}

function PreviewCreateReel({
  handleClose,
  activeReel,
  reel,
  setReel,
  setStep
}: PreviewCreateReelProps) {
  const videoPlayerRef = useRef<any>(null);
  const smileSheetRef = useRef<BottomSheetModal | null>(null);
  const [height, setHeight] = useState(0);
  const [width, setWidth] = useState(0);
  const [activeStickerDelete, setActiveStickerDelete] =
    useState<ReelStickerData | null>(null);
  const [activeTextDelete, setActiveTextDelete] =
    useState<ReelTextsData | null>(null);
  const sliderHeight = 280;
  const minFontSize = 12;
  const maxFontSize = 48;
  const [fontSize, setFontSize] = useState(maxFontSize);
  const [sliderY, setSliderY] = useState(0);
  const [isAddText, setIsAddText] = useState(false);
  const [tempInfoText, setTempInfoText] = useState({
    size: fontSize,
    bg: 'transparent',
    isNight: false,
    x: 20,
    y: 30,
    text: '',
    color: 'white',
    fontFamily: 'Inter-Regular'
  });

  const [isNight, setIsNight] = useState(false);
  const [isPalette, setIsPalette] = useState(false);
  const fonts = [
    'Arista-Pro-Regular-trial',
    'Inter-Bold',
    'Inter-Light',
    'Inter-Medium',
    'Inter-Regular',
    'Inter-SemiBold'
  ];
  const [isTextLeft, setIsTextLeft] = useState(true);
  const navigation = useNavigation();
  const isVideo = activeReel?.content?.uri
    ? activeReel.content.uri.endsWith('.mp4') ||
      activeReel.content.uri.endsWith('.mov') ||
      activeReel.content.uri.endsWith('.avi')
    : false;
  const [isVisibleCancelModal, setIsVisibleCancelModal] = useState(false);
  const [cancelModalType, setCancelModalType] = useState<'text' | 'reel'>('reel');
  const [previewStep, setPreviewStep] = useState(1);
  const [isMediaEditorVisible, setIsMediaEditorVisible] = useState(false);
  const [selectedMediaItem, setSelectedMediaItem] = useState<MediaItem | null>(null);
  const photoConfig: PhotoConfig = {};
  const videoConfig: VideoConfig = {};
  
  // Music playback state
  const [musicPlayer, setMusicPlayer] = useState<Sound | null>(null);
  const [isAppActive, setIsAppActive] = useState(true);
  const appState = useRef(AppState.currentState);

  // Debug: Log reel state changes to track text additions
  useEffect(() => {
    if (reel?.content?.texts) {
      console.log('🔍 [PREVIEW_CREATE_REEL] Reel texts updated:', {
        textsCount: reel.content.texts.length,
        texts: reel.content.texts,
        lastText: reel.content.texts[reel.content.texts.length - 1]
      });
    }
  }, [reel?.content?.texts]);

  function updateStickerPosition(index: number, dx: number, dy: number) {
    if (!reel) {
      console.error('Reel is undefined or null');
      return;
    }

    const stickers = reel.content.stickers ?? [];

    if (!stickers[index]) {
      console.error('Invalid sticker index');
      return;
    }

    const sticker = stickers[index];

    const newX = Math.min(MAX_X, Math.max(0, sticker.x + (dx / width) * 100));
    const newY = Math.min(
      MAX_Y,
      Math.max(MIN_Y, sticker.y + (dy / height) * 100)
    );

    const updatedStickers = [...stickers];
    updatedStickers[index] = { ...sticker, x: newX, y: newY };

    setReel((prev: any) => {
      if (!prev) return prev;
      return {
        ...prev,
        content: {
          ...prev.content,
          stickers: updatedStickers
        }
      };
    });
  }

  function updateTextPosition(index: number, dx: number, dy: number) {
    if (!reel) {
      console.error('Reel is undefined or null');
      return;
    }

    const texts = reel.content.texts ?? [];
    if (!texts[index]) {
      console.error('Invalid sticker index');
      return;
    }

    const text = texts[index];

    const newX = Math.min(MAX_X, Math.max(0, text.x + (dx / width) * 100));
    const newY = Math.min(MAX_Y, Math.max(MIN_Y, text.y + (dy / height) * 100));

    const updatedTexts = [...texts];
    updatedTexts[index] = { ...text, x: newX, y: newY };

    setReel((prev: any) => {
      if (!prev) return prev;
      return {
        ...prev,
        content: {
          ...prev.content,
          texts: updatedTexts
        }
      };
    });
  }

  function saveStickerPosition(index: number) {
    if (!reel) {
      console.error('Reel is undefined or null');
      return;
    }

    const stickers = reel.content.stickers ?? [];

    if (!stickers[index]) {
      console.error('Invalid sticker index');
      return;
    }

    const sticker = stickers[index];
  }

  function saveTextPosition(index: number) {
    if (!reel) {
      console.error('Reel is undefined or null');
      return;
    }

    const texts = reel.content.texts ?? [];

    if (!texts[index]) {
      console.error('Invalid sticker index');
      return;
    }

    const text = texts[index];
  }

  const handleOpenShareSheet = useCallback(() => {
    smileSheetRef.current?.present();
  }, []);

  function handlePickStiker(url: string) {
    setReel((prev: any) => {
      if (!prev) return prev;

      const updatedStickers = [
        ...(prev.content.stickers ?? []),
        { url, x: 5, y: 5, width: 110, height: 110, duration: null }
      ];

      return {
        ...prev,
        content: {
          ...prev.content,
          stickers: updatedStickers
        }
      };
    });
  }

  function deleteActiveSticker() {
    if (!reel || !activeStickerDelete) return;

    const updatedStickers = reel.content.stickers.filter(
      sticker =>
        !(
          sticker.url === activeStickerDelete.url &&
          sticker.x === activeStickerDelete.x &&
          sticker.y === activeStickerDelete.y &&
          sticker.width === activeStickerDelete.width &&
          sticker.height === activeStickerDelete.height
        )
    );

    setReel({
      ...reel,
      content: {
        ...reel.content,
        stickers: updatedStickers
      }
    });

    setActiveStickerDelete(null);
  }

  function deleteActiveText() {
    if (!reel || !activeTextDelete) return;

    const updatedTexts = reel.content.texts.filter(
      text =>
        !(
          text.text === activeTextDelete.text &&
          text.x === activeTextDelete.x &&
          text.y === activeTextDelete.y &&
          text.size === activeTextDelete.size &&
          text.bg === activeTextDelete.bg &&
          text.color === activeTextDelete.color
        )
    );

    setReel({
      ...reel,
      content: {
        ...reel.content,
        texts: updatedTexts
      }
    });

    setActiveTextDelete(null);
  }

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (
      _: GestureResponderEvent,
      gestureState: PanResponderGestureState
    ) => {
      let newY = Math.min(sliderHeight, Math.max(0, sliderY + gestureState.dy));
      setSliderY(newY);

      const percentage = 1 - newY / sliderHeight;
      const newFontSize =
        minFontSize + (maxFontSize - minFontSize) * percentage;
      setFontSize(newFontSize);
    }
  });

  function handlePressNightMode() {
    if (isNight) {
      setIsNight(false);
    } else {
      setIsNight(true);
      setTempInfoText(prev => ({ ...prev, bg: 'white', color: 'black' }));
    }
  }

  function handleAddText() {
    console.log('🔍 [HANDLE_ADD_TEXT] Called:', {
      hasText: !!tempInfoText.text,
      text: tempInfoText.text,
      textLength: tempInfoText.text?.length || 0,
      tempInfoText: tempInfoText
    });
    
    if (tempInfoText.text && tempInfoText.text.trim()) {
      console.log('🔍 [HANDLE_ADD_TEXT] Adding text to reel:', {
        text: tempInfoText.text,
        x: tempInfoText.x,
        y: tempInfoText.y,
        size: fontSize,
        bg: tempInfoText.bg,
        color: tempInfoText.color,
        fontFamily: tempInfoText.fontFamily
      });
      
      setReel((prev: any) => {
        if (!prev) {
          console.log('🔍 [HANDLE_ADD_TEXT] No previous reel, returning');
          return prev;
        }

        const currentTexts = prev.content?.texts ?? [];
        console.log('🔍 [HANDLE_ADD_TEXT] Current texts:', {
          currentTextsCount: currentTexts.length,
          currentTexts: currentTexts
        });

        const updatedTexts = [
          ...currentTexts,
          {
            text: tempInfoText.text,
            x: tempInfoText.x,
            y: tempInfoText.y,
            size: fontSize,
            bg: tempInfoText.bg,
            color: tempInfoText.color,
            fontFamily: tempInfoText.fontFamily,
            duration: null
          }
        ];

        console.log('🔍 [HANDLE_ADD_TEXT] Updated texts:', {
          updatedTextsCount: updatedTexts.length,
          updatedTexts: updatedTexts
        });

        const updatedReel = {
          ...prev,
          content: {
            ...prev.content,
            texts: updatedTexts
          }
        };

        console.log('🔍 [HANDLE_ADD_TEXT] Updated reel:', {
          hasContent: !!updatedReel.content,
          hasTexts: !!updatedReel.content.texts,
          textsCount: updatedReel.content.texts?.length || 0,
          texts: updatedReel.content.texts
        });

        return updatedReel;
      });
      setIsAddText(false);
      setTempInfoText({
        size: maxFontSize,
        bg: 'transparent',
        isNight: false,
        x: 20,
        y: 30,
        text: '',
        color: 'white',
        fontFamily: 'Inter-Regular'
      });
      setIsTextLeft(true);
      setIsNight(false);
      setIsPalette(false);
    } else {
      console.log('🔍 [HANDLE_ADD_TEXT] Text is empty, not adding');
    }
  }

  function handleCloseAddText() {
    setIsAddText(false);
    setTempInfoText({
      size: fontSize,
      bg: 'transparent',
      isNight: false,
      x: 20,
      y: 30,
      text: '',
      color: 'white',
      fontFamily: 'Inter-Regular'
    });
    setIsTextLeft(true);
    setIsVisibleCancelModal(false);
  }

  const handleMainClose = () => {
    setCancelModalType('reel');
    setIsVisibleCancelModal(true);
  };

  function handleChangeText(text: ReelTextsData) {
    setIsAddText(true);
    setTempInfoText({
      size: text.size,
      bg: text.bg,
      isNight: false,
      x: text.x,
      y: text.y,
      text: text.text,
      color: text.color,
      fontFamily: text.fontFamily
    });
    setPreviewStep(1);
  }

  function handleChangeSticker() {
    setPreviewStep(1);

    setTimeout(() => {
      handleOpenShareSheet();
    }, 100);
  }

  async function handleRedirectToMusic() {
    console.log('🎵 handleRedirectToMusic called');
    // ✅ Open music sheet immediately - permissions will be checked when downloading
    // Music browsing doesn't require storage permissions, only downloading does
    console.log('✅ Opening music sheet (permissions will be checked on download)');
    requestAnimationFrame(() => {
      setPreviewStep(3);
      console.log('✅ setPreviewStep(3) called');
    });
  }

  function handleClickStickers() {
    setPreviewStep(1);

    setTimeout(() => {
      handleOpenShareSheet();
    }, 100);
  }

  function renderReelContent() {
    if (!activeReel || !activeReel.content) return null;

    const uri = activeReel.content.uri.startsWith('/')
      ? `file://${activeReel.content.uri}`
      : activeReel.content.uri;
    
    console.log('Video URI:', uri);
    console.log('Is Video:', isVideo);

    return isVideo ? (
      <StyledVideo
        ref={videoPlayerRef}
        source={{ uri }}
        style={{ width: '100%', height: '100%' }}
        resizeMode='cover'
        repeat={true}
        paused={false}
        muted={false}
        controls={false}
        playInBackground={false}
        playWhenInactive={false}
        ignoreSilentSwitch={'ignore'}
        onLoad={(data) => {
          console.log('Video loaded successfully:', data);
        }}
        onError={(error) => {
          console.error('Video error:', error);
        }}
        onBuffer={(buffer) => {
          console.log('Video buffering:', buffer);
        }}
        onProgress={(progress) => {
          console.log('Video progress:', progress);
        }}
        volume={1.0}
        rate={1.0}
      />
    ) : (
      <FilteredImageWrapper
        uri={uri}
        filter={reel.content.filter ?? undefined}
        intensity={reel.content.intensity ?? undefined}
        style={{ width: '100%', height: '100%' }}
      />
    );
  }

  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

  function renderStickers() {
    if (!reel?.content?.stickers) return null;

    return reel.content.stickers.map((item, index) => {
      let longPressTimeout: NodeJS.Timeout;
      let startX = item.x;
      let startY = item.y;

      const panResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          startX = item.x;
          startY = item.y;

          longPressTimeout = setTimeout(() => {
            setActiveStickerDelete(item);
            setIsAddText(false);
          }, 400);
        },
        onPanResponderMove: (_, gestureState) => {
          clearTimeout(longPressTimeout);
          updateStickerPosition(index, gestureState.dx, gestureState.dy);
        },
        onPanResponderRelease: () => {
          clearTimeout(longPressTimeout);
          saveStickerPosition(index);

          const endX = reel.content.stickers[index].x;
          const endY = reel.content.stickers[index].y;

          const deltaX = Math.abs(endX - startX);
          const deltaY = Math.abs(endY - startY);
          const movementThreshold = 3;

          if (deltaX < movementThreshold && deltaY < movementThreshold) {
            setActiveStickerDelete(item);
            setIsAddText(false);
          }
        },
        onPanResponderTerminate: () => {
          clearTimeout(longPressTimeout);
        }
      });

      return (
        <View
          key={index}
          {...panResponder.panHandlers}
          style={{
            position: 'absolute',
            left: `${item.x}%`,
            top: `${item.y}%`,
            width: item.width,
            height: item.height,
            zIndex: 1
          }}>
          <FastImage
            style={{ width: '100%', height: '100%' }}
            source={{ uri: item.url }}
            resizeMode={FastImage.resizeMode.cover}
          />
        </View>
      );
    });
  }

  function renderTexts() {
    if (!reel?.content?.texts) return null;

    return reel.content.texts.map((item, index) => {
      let longPressTimeout: NodeJS.Timeout;
      let startX = item.x;
      let startY = item.y;

      const panResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          startX = item.x;
          startY = item.y;

          longPressTimeout = setTimeout(() => {
            setActiveTextDelete(item);
            setIsAddText(false);
          }, 400);
        },
        onPanResponderMove: (_, gestureState) => {
          clearTimeout(longPressTimeout);
          updateTextPosition(index, gestureState.dx, gestureState.dy);
        },
        onPanResponderRelease: () => {
          clearTimeout(longPressTimeout);
          saveTextPosition(index);

          const endX = reel.content.texts[index].x;
          const endY = reel.content.texts[index].y;

          const deltaX = Math.abs(endX - startX);
          const deltaY = Math.abs(endY - startY);
          const movementThreshold = 3;

          if (deltaX < movementThreshold && deltaY < movementThreshold) {
            setActiveTextDelete(item);
            setIsAddText(false);
          }
        },
        onPanResponderTerminate: () => {
          clearTimeout(longPressTimeout);
        }
      });

      return (
        <Text
          key={index}
          {...panResponder.panHandlers}
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            color: item.color,
            backgroundColor: item.bg,
            borderRadius: 8,
            overflow: 'hidden',
            fontSize: item.size,
            fontFamily: item.fontFamily
          }}
          className='font-inter font-medium text-lm-primary absolute z-10  p-2'>
          {item.text}
        </Text>
      );
    });
  }

  // Convert reel content to MediaItem format for MediaEditor
  const getMediaItemFromReel = useCallback((): MediaItem | null => {
    if (!activeReel || !activeReel.content || !('uri' in activeReel.content)) {
      return null;
    }

    const content = activeReel.content;
    const uri = content.uri;
    const isVideo = uri.endsWith('.mp4') || uri.endsWith('.mov') || uri.endsWith('.avi') ||
      (content.type && content.type.startsWith('video'));

    return {
      id: content.id || 'reel-media',
      uri: uri.startsWith('/') ? `file://${uri}` : uri,
      mediaType: isVideo ? 'video' : 'photo',
      width: content.width || 0,
      height: content.height || 0,
      fileName: content.fileName,
      fileSize: content.fileSize,
      duration: 'duration' in content ? content.duration : undefined,
      type: content.type
    };
  }, [activeReel]);

  // Open MediaEditor instead of direct editor
  const handleEdit = useCallback(() => {
    const mediaItem = getMediaItemFromReel();
    if (mediaItem) {
      setSelectedMediaItem(mediaItem);
      setIsMediaEditorVisible(true);
    }
  }, [getMediaItemFromReel]);

  // Handle closing MediaEditor
  const handleCloseMediaEditor = useCallback(() => {
    setIsMediaEditorVisible(false);
    setSelectedMediaItem(null);
  }, []);

  // Handle saving edited media from MediaEditor
  const handleSaveEditedMedia = useCallback(async (editedMedia: MediaItem | MediaItem[]) => {
    // MediaEditor returns single item for reels (we only have one media item)
    const editedItem = Array.isArray(editedMedia) ? editedMedia[0] : editedMedia;
    
    if (!editedItem || !activeReel || !activeReel.content) return;

    // Update reel with edited media URI
    setReel((prev: any) => {
      if (!prev || !prev.content || !prev.content.content) return prev;
      
      const currentContent = prev.content.content;
      
      // Update the content object with edited media properties
      const updatedContent = {
        ...currentContent,
        uri: editedItem.uri,
        width: editedItem.width || (currentContent.width || 0),
        height: editedItem.height || (currentContent.height || 0),
        fileSize: editedItem.fileSize || (currentContent.fileSize || 0)
      };
      
      return {
        ...prev,
        content: {
          ...prev.content,
          content: updatedContent
        }
      };
    });

    // Close MediaEditor
    setIsMediaEditorVisible(false);
    setSelectedMediaItem(null);
    
    // Navigate to publish reels screen (step 4)
    setStep(4);
  }, [setReel, activeReel, setStep]);

  // Handle app state changes for music playback
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        setIsAppActive(true);
      } else {
        setIsAppActive(false);
        if (musicPlayer) {
          musicPlayer.pause();
        }
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [musicPlayer]);

  // Cleanup music player on unmount
  useEffect(() => {
    return () => {
      if (musicPlayer) {
        musicPlayer.stop();
        musicPlayer.release();
        setMusicPlayer(null);
      }
    };
  }, [musicPlayer]);

  // Play music when reel.music changes
  useEffect(() => {
    if (!reel?.music || !isAppActive || previewStep !== 1) {
      if (musicPlayer) {
        musicPlayer.stop();
        musicPlayer.release();
        setMusicPlayer(null);
      }
      return;
    }

    const music = reel.music;
    if (!music?.uri) {
      return;
    }

    // Stop previous music if any
    if (musicPlayer) {
      musicPlayer.stop();
      musicPlayer.release();
      setMusicPlayer(null);
    }

    // Create new Sound instance
    const newMusic = new Sound(music.uri, '', error => {
      if (error) {
        console.error('Error loading music in PreviewCreateReel:', error);
        return;
      }

      if (music.volume) {
        newMusic.setVolume(music.volume);
      } else {
        newMusic.setVolume(1.0);
      }

      let startPosition = 0;
      if (music.startTime) {
        startPosition =
          typeof music.startTime === 'string'
            ? parseFloat(music.startTime)
            : music.startTime;
      }

      newMusic.setCurrentTime(startPosition);
      newMusic.setNumberOfLoops(-1);

      setTimeout(() => {
        newMusic.play(success => {
          if (!success) {
            console.error('Error playing music in PreviewCreateReel');
          } else {
            console.log('Music started playing in PreviewCreateReel');
            setMusicPlayer(newMusic);
          }
        });
      }, 200);
    });

    return () => {
      if (newMusic) {
        newMusic.stop();
        newMusic.release();
      }
    };
  }, [reel?.music, isAppActive, previewStep]);

  return (
    <View className='flex-1'>
      {previewStep === 1 && (
        <View className='w-full h-full'>
          <View
            className='bg-gray-2 relative overflow-hidden flex-1'
            onLayout={event => {
              const { height, width } = event.nativeEvent.layout;
              setHeight(height);
              setWidth(width);
            }}>
            {!isAddText ? (
              <IconButton
                onPress={handleMainClose}
                className='absolute top-[16px] left-[17px] z-20'>
                <CloseIcon width={30} height={30} />
              </IconButton>
            ) : (
              <View className='absolute top-[16px] left-0 z-20 px-[17px] flex-row items-center justify-between w-full'>
                <IconButton onPress={() => {
                  setCancelModalType('text');
                  setIsVisibleCancelModal(true);
                }}>
                  <CloseIcon width={30} height={30} />
                </IconButton>
                <View className='flex-row items-center'>
                  <IconButton onPress={handlePressNightMode}>
                    {isNight ? <NightModeOnIcon /> : <NightModeOffIcon />}
                  </IconButton>
                  <IconButton
                    className='mx-[13px]'
                    onPress={() => {
                      setIsTextLeft(!isTextLeft);
                      setTempInfoText(prev => ({
                        ...prev,
                        x: isTextLeft ? 60 : 20
                      }));
                    }}>
                    {isTextLeft ? <TextReelLeftIcon /> : <TextReelRightIcon />}
                  </IconButton>
                  <IconButton onPress={() => setIsPalette(!isPalette)}>
                    {isPalette ? <PaletteIcon /> : <StyleTextIcon />}
                  </IconButton>
                </View>
                <TouchableOpacity onPress={handleAddText}>
                  <Text className='font-inter font-normal text-[17px] text-lm-primary'>
                    Done
                  </Text>
                </TouchableOpacity>
              </View>
            )}
            <TouchableOpacity
              activeOpacity={1}
              onPress={() => {
                activeStickerDelete && setActiveStickerDelete(null);
                isAddText && setIsAddText(false);
                activeTextDelete && setActiveTextDelete(null);
              }}>
              <View
                onLayout={(event) => {
                  const { width, height } = event.nativeEvent.layout;
                  setWidth(width);
                  setHeight(height);
                }}>
                {renderReelContent()}
              </View>
            </TouchableOpacity>
            {renderStickers()}
            {renderTexts()}
            {!activeStickerDelete && !activeTextDelete && !isAddText && (
              <>
                {reel?.music && (
                  <View className='absolute bottom-[100px] left-0 right-0 px-6 z-20'>
                    <TouchableOpacity
                      className='p-3 rounded-xl bg-dm-primary border border-blue-2 flex-row items-center justify-between'
                      onPress={handleRedirectToMusic}>
                      <View className='flex-row items-center flex-1'>
                        <MusicIcon width={20} height={20} />
                        <View className='ml-3 flex-1'>
                          <Text className='font-inter font-normal text-[14px] text-lm-primary'>
                            Selected music
                          </Text>
                          <Text className='font-inter font-normal text-[12px] text-gray-20' numberOfLines={1}>
                            {reel.music?.name || reel.music?.fileName || 'Music selected'}
                            {reel.music?.artist_name ? ` • ${reel.music.artist_name}` : ''}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
              <View className='absolute bottom-[34px] left-0 flex-row items-center justify-center px-6 w-full z-20'>
                {!isVideo && (
                  <IconButton
                    className='w-[52px] h-[52px] rounded-full bg-[#3d3b3a] border border-gray-2 mx-3'
                    onPress={() => setStep(5)}>
                    <FilterIcon />
                  </IconButton>
                )}
                <IconButton
                  className='w-[52px] h-[52px] rounded-full bg-[#3d3b3a] border border-gray-2 mx-3'
                  onPress={handleRedirectToMusic}>
                  <MusicIcon />
                </IconButton>
                <IconButton
                  className='w-[52px] h-[52px] rounded-full bg-[#3d3b3a] border border-gray-2 mx-3'
                  onPress={() => setIsAddText(true)}>
                  <TextIcon />
                </IconButton>
                <IconButton
                  className='w-[52px] h-[52px] rounded-full bg-[#3d3b3a] border border-gray-2 mx-3'
                  onPress={handleOpenShareSheet}>
                  <SmileIcon />
                </IconButton>
              </View>
              </>
            )}
            {isAddText && (
              <ScrollView
                className='absolute bottom-[0px] w-full z-20 mb-4'
                horizontal
                showsHorizontalScrollIndicator={false}>
                {isPalette
                  ? colorsForCreateReel.map((item, index) => (
                      <TouchableOpacity
                        key={index}
                        onPress={() =>
                          setTempInfoText(prev => ({ ...prev, bg: item }))
                        }>
                        <View
                          className='border-2 border-lm-primary w-[36px] h-[36px] mx-2 rounded-[15px] justify-center items-center'
                          style={{
                            backgroundColor: item
                          }}>
                          {item === tempInfoText.bg && (
                            <View className='w-[14px] h-[14px] bg-lm-primary rounded-full' />
                          )}
                        </View>
                      </TouchableOpacity>
                    ))
                  : fonts.map((item, index) => (
                      <TouchableOpacity
                        key={index}
                        className={`px-[11px] py-[9px] mx-2 rounded-2xl border border-transparent ${
                          item === tempInfoText.fontFamily &&
                          'bg-gray-10 border-gray-12'
                        }`}
                        onPress={() =>
                          setTempInfoText(prev => ({
                            ...prev,
                            fontFamily: item
                          }))
                        }>
                        <Text
                          style={{
                            fontFamily: item
                          }}
                          className='text-lm-primary text-[20px]'>
                          Aa
                        </Text>
                      </TouchableOpacity>
                    ))}
              </ScrollView>
            )}
            {isAddText && (
              <View className={`z-20 absolute top-[198px] left-[65px]`}>
                <TextInput
                  autoFocus
                  value={tempInfoText.text}
                  onChangeText={text =>
                    setTempInfoText(prev => ({ ...prev, text }))
                  }
                  placeholderTextColor='rgba(255,255,255,0.6)'
                  style={{
                    fontSize: fontSize,
                    color: tempInfoText.color,
                    backgroundColor: tempInfoText.bg,
                    fontFamily: tempInfoText.fontFamily
                  }}
                  className='rounded-2xl p-2'
                  onStartShouldSetResponder={() => false}
                />
              </View>
            )}
            {activeStickerDelete && (
              <View className='absolute bottom-[34px] left-0 flex-row items-center justify-between px-6 w-full z-20'>
                <View />
                <IconButton
                  className='w-[52px] h-[52px] rounded-full bg-[#ff3f5f26] border border-[#d6334e]'
                  onPress={deleteActiveSticker}>
                  <TrashIcon color='white' />
                </IconButton>
                <View />
              </View>
            )}
            {activeTextDelete && (
              <View className='absolute bottom-[34px] left-0 flex-row items-center justify-between px-6 w-full z-20'>
                <View />
                <IconButton
                  className='w-[52px] h-[52px] rounded-full bg-[#ff3f5f26] border border-[#d6334e]'
                  onPress={deleteActiveText}>
                  <TrashIcon color='white' />
                </IconButton>
                <View />
              </View>
            )}
            {isAddText && (
              <View className='absolute top-[157px] left-[32px]'>
                <View style={{ alignItems: 'center' }}>
                  <View
                    style={{
                      height: sliderHeight
                    }}
                    className='relative justify-center items-center'>
                    <View
                      style={{
                        height: sliderHeight
                      }}
                      className='absolute  justify-center items-center'>
                      <TrackIcon style={{ transform: [{ rotate: '0deg' }] }} />
                    </View>

                    <View
                      {...panResponder.panHandlers}
                      style={{
                        top: sliderY - 16
                      }}
                      className='z-10 bg-lm-primary rounded-full w-[32px] h-[32px] absolute'
                    />
                  </View>
                </View>
              </View>
            )}
          </View>
          <View className='flex-row items-center justify-center mt-3 mb-2 px-4'>
            <TouchableOpacity
              className='py-3 rounded-xl bg-gray-2 flex-1 mr-3'
              onPress={handleEdit}>
              <Text className='font-inter font-normal text-[15px] text-lm-primary text-center'>
                Edit
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='py-3 rounded-xl bg-red-11 flex-1'
              onPress={() => {
                console.log('🔍 [PREVIEW_CREATE_REEL] Continue button pressed:', {
                  hasReel: !!reel,
                  hasContent: !!reel?.content,
                  hasTexts: !!reel?.content?.texts,
                  textsCount: reel?.content?.texts?.length || 0,
                  texts: reel?.content?.texts,
                  hasStickers: !!reel?.content?.stickers,
                  stickersCount: reel?.content?.stickers?.length || 0,
                  stickers: reel?.content?.stickers,
                  isAddText: isAddText,
                  tempInfoText: tempInfoText,
                  tempTextValue: tempInfoText.text,
                  fullReel: JSON.stringify(reel, null, 2)
                });
                
                // CRITICAL: If user is adding text but hasn't pressed Done, save it before continuing
                if (isAddText && tempInfoText.text && tempInfoText.text.trim()) {
                  console.log('🔍 [PREVIEW_CREATE_REEL] Auto-saving text before Continue:', tempInfoText.text);
                  handleAddText();
                  // Wait a bit for state to update before navigating
                  setTimeout(() => {
                    setStep(4);
                  }, 100);
                } else {
                  setStep(4);
                }
              }}>
              <Text className='font-inter font-normal text-[15px] text-lm-primary text-center'>
                Continue
              </Text>
            </TouchableOpacity>
          </View>
          <PickSmileReel
            sheetRef={smileSheetRef}
            handlePickStiker={handlePickStiker}
          />
          <CancelPollReel
            isOpen={isVisibleCancelModal}
            setIsOpen={() => setIsVisibleCancelModal(false)}
            handleDelete={cancelModalType === 'text' ? handleCloseAddText : handleClose}
            title='Discard changes?'
            descr='If you return, changes will not be saved.'
            btnText='Discard'
          />
          {/* MediaEditor for video/photo editing with filters, crop, enhance, text */}
          <MediaEditor
            visible={isMediaEditorVisible}
            onClose={handleCloseMediaEditor}
            onSave={handleSaveEditedMedia}
            mediaItem={selectedMediaItem}
            mediaItems={selectedMediaItem ? [selectedMediaItem] : []}
          />
        </View>
      )}
      {previewStep === 2 && (
        <EditPreviewReel
          reel={reel as ReelCreateData}
          setPreviewStep={setPreviewStep}
          setStep={setStep}
          handleChangeText={handleChangeText}
          setReel={setReel}
          handleChangeSticker={handleChangeSticker}
          handleClickFilters={() => setStep(5)}
          handleClickTexts={() => {
            setPreviewStep(1);
            setIsAddText(true);
          }}
          handleClickStickers={handleClickStickers}
        />
      )}
      {previewStep === 3 && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999, backgroundColor: '#000000' }}>
          <MusicReel setPreviewStep={setPreviewStep} setReel={setReel} />
        </View>
      )}
    </View>
  );
}

export default PreviewCreateReel;