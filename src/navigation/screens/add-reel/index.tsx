import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  StatusBar
} from 'react-native';
import {
  Camera,
  useCameraDevices
} from 'react-native-vision-camera';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';
import type { RootStackScreenProps } from 'types/navigation';
import type { LocationDataResponse } from 'types/form/adv-form';
import IconButton from 'components/icon-button';
import PreviewCreateReel from 'components/preview-create-reel';
import PublishingReel from 'components/publishing-reel';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import { getFileNameWithType, getImageFormat } from 'lib/utils/split-link';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import CloseIcon from 'assets/svgs/close-reels.svg';
import GridIcon from 'assets/svgs/grid.svg';
import ActiveGridIcon from 'assets/svgs/active-grid.svg';
import NotFlashIcon from 'assets/svgs/not-flash-reels.svg';
import FlashIcon from 'assets/svgs/flash-reels.svg';
import GalleryIcon from 'assets/svgs/gallery-story.svg';
import SwitchCameraIcon from 'assets/svgs/switch-camera-reels.svg';
import FiltersReel from 'components/filters-reel';
import LoadingModal from 'components/modals/loading';
import { useRoute } from '@react-navigation/native';
import useCompression from 'hooks/useCompression';

export interface RecordReelData {
  uri: string;
  height: number;
  width: number;
  duration: number;

  id: string;
  fileName: string;
  fileSize: number;
  type: string;
}

export interface UploadReelData {
  uri: string;
  isRawPhoto: boolean;
  height: number;
  orientation: string;
  width: number;

  id: string;
  story_id?: string;
  fileName: string;
  fileSize: number;
  type: string;
}

export interface ReelStickerData {
  url: string;
  x: number;
  y: number;
  width: number;
  height: number;
  duration: number | null;
}

export interface ReelTextsData {
  text: string;
  x: number;
  y: number;
  size: number;
  bg: string;
  color: string;
  fontFamily: string;
  duration: number | null;
}

export interface ReelContentData {
  content: RecordReelData | UploadReelData;
  type: 'upload' | 'record';
  stickers: ReelStickerData[];
  texts: ReelTextsData[];
  filter: string | null;
  intensity: number | null;
}

export interface ReelCreateData {
  id: string;
  content: ReelContentData;
  date: Date;
  location: LocationDataResponse | null;
  publishDate: Date | null;
  caption: string;
  poll: null | {
    question: string;
    variants: string[];
    anonymousPoll: boolean;
    multipleAnswers: boolean;
    disableVoteChange: boolean;
    endTime: Date | null;
  };
  people:
  | {
    id: string;
    nickname: string;
    profile_photo: string;
    user_id?: string;
  }[]
  | null;
  whoCanSee: 'EVERYONE' | 'FOLLOWERS' | 'CLOSE_FRIENDS';
  allow_comments?: boolean;
  blockPeople:
  | {
    id: string;
    nickname: string;
    profile_photo: string;
  }[]
  | null;
  cover: {
    id: string;
    uri: string;
    height: number;
    width: number;
    fileName: string;
    fileSize: number;
    type: string;
  } | null;
  music: {
    id: string;
    fileAlbumImage: string;
    fileSize: number;
    fileName: string;
    type: string;
    uri: string;
    height: number;
    width: number;
    waveform: string;
    duration: number;
    volume: number;
    startTime: number | null;
    endTime: number | null;
    name?: string;
    artist_name?: string;
  } | null;
  profile?: {
    id: number;
    user_id: string;
    username: string;
    nickname: string;
    followed: boolean;
    profile_photo: string;
  };
}

const MAX_RECORDING_TIME = 60000;

const formatRecordingTime = (milliseconds: number): string => {
  const limitedTime = Math.min(milliseconds, MAX_RECORDING_TIME);
  const totalSeconds = Math.floor(limitedTime / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

function AddReelScreen({ navigation }: RootStackScreenProps<'AddReel'>) {
  const { showError } = useAppToast();
  const route = useRoute();
  const reelDraft = (route.params as any)?.reel;
  const currentStep = (route.params as any)?.step;
  const [activeType, setActiveType] = useState<'PHOTO' | 'VIDEO'>('VIDEO');
  const [flashOn, setFlashOn] = useState(false);
  const [gridOn, setGridOn] = useState(false);
  const [cameraPosition, setCameraPosition] = useState<'front' | 'back'>(
    'back'
  );
  const cameraRef = useRef<Camera>(null);
  const devices = useCameraDevices();
  const device = cameraPosition === 'back'
    ? devices.find(d => d.position === 'back') ?? devices[0]
    : devices.find(d => d.position === 'front') ?? devices[0];
  const [reel, setReel] = useState<ReelCreateData | null>();
  const [isRecording, setIsRecording] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [step, setStep] = useState(1);

  // Debug: Log when step changes
  useEffect(() => {
    console.log('🎵 AddReelScreen - Step changed:', step);
    if (step === 4) {
      console.log('🎵 AddReelScreen - Step 4 reached! Reel state:', {
        hasReel: !!reel,
        hasMusic: !!reel?.music,
        music: reel?.music,
        musicName: reel?.music?.name,
        musicArtist: reel?.music?.artist_name,
        hasContent: !!reel?.content,
        hasTexts: !!reel?.content?.texts,
        textsCount: reel?.content?.texts?.length || 0,
        texts: reel?.content?.texts,
        hasStickers: !!reel?.content?.stickers,
        stickersCount: reel?.content?.stickers?.length || 0,
        stickers: reel?.content?.stickers,
        fullReel: JSON.stringify(reel, null, 2)
      });
    }
  }, [step, reel]);
  const [isConverting, setIsConverting] = useState(false);
  const [showLoadingIndicator, setShowLoadingIndicator] = useState(false);
  const recordingStartTime = useRef<number | null>(null);
  const recordingInterval = useRef<NodeJS.Timeout | null>(null);
  const isRecordingRef = useRef(false);
  const [recordingTime, setRecordingTime] = useState(0);

  // Use compression hook
  const {
    isCompressing,
    compressionProgress,
    compressionStatus,
    compressMedia
  } = useCompression();

  const convertApiReelToLocal = (apiReel: any): ReelCreateData => {
    const firstImage = apiReel.reel_images?.[0];
    if (!firstImage) {
      throw new Error('No images found in API reel');
    }

    const isVideo =
      firstImage.images?.image_url?.endsWith('.mp4') ||
      firstImage.images?.image_url?.endsWith('.mov') ||
      firstImage.images?.image_url?.endsWith('.avi') ||
      firstImage.images?.image_url?.endsWith('.MP4');

    const convertTexts = (apiTexts: any[]): any[] => {
      if (!apiTexts || !Array.isArray(apiTexts)) return [];

      return apiTexts.map(text => ({
        text: text.text || '',
        x: text.x_align || text.x || 20,
        y: text.y_align || text.y || 30,
        size: text.size || 24,
        bg: text.background_hex || 'transparent',
        color: text.color_hex || 'white',
        fontFamily: text.font_family || 'Inter-Regular',
        duration: null
      }));
    };

    return {
      id: apiReel.reel_id || apiReel.id?.toString() || generateUniqueId(),
      content: {
        content: {
          id: firstImage.image_id?.toString() || generateUniqueId(),
          uri: firstImage.images?.image_url || '',
          isRawPhoto: false,
          height: 0,
          orientation: 'portrait',
          width: 0,
          fileName: '',
          fileSize: 0,
          type: isVideo ? 'video/mp4' : 'image/jpeg'
        },
        type: 'upload',
        stickers: firstImage.stickers || [],
        texts: convertTexts(apiReel.texts || firstImage.texts || []),
        filter:
          firstImage.images?.filters !== 'None'
            ? firstImage.images.filters
            : null,
        intensity: null
      },
      date: new Date(apiReel.created || Date.now()),
      location: apiReel.location,
      publishDate: apiReel.schedule_publish
        ? new Date(apiReel.schedule_publish)
        : null,
      caption: apiReel.caption || '',
      poll: null,
      people: null,
      whoCanSee: apiReel.who_can_see || 'EVERYONE',
      allow_comments: apiReel.allow_comments ?? true,
      blockPeople: null,
      cover: null,
      music: null
    };
  };

  // Component mounted - log for debugging
  useEffect(() => {
    console.log('[AddReel] Component mounted');
  }, []);

  // Log when device becomes available and manage loading indicator
  useEffect(() => {
    console.log('[AddReel] Device status:', device ? 'Available' : 'Not available');

    if (!device) {
      // Only show loading indicator after a small delay to avoid flash
      const timer = setTimeout(() => {
        if (!device) {
          setShowLoadingIndicator(true);
        }
      }, 300);

      return () => clearTimeout(timer);
    } else {
      setShowLoadingIndicator(false);
    }
  }, [device]);

  useEffect(() => {
    if (reelDraft && currentStep) {
      try {
        const convertedReel = convertApiReelToLocal(reelDraft);
        setReel(convertedReel);
        setStep(currentStep);
      } catch (error) {
        console.error('Failed to convert draft reel:', error);
        showError('Failed to load draft');
        navigation.goBack();
      }
    }
  }, [reelDraft, currentStep]);

  const handleClose = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleRecordPress = async () => {
    if (!cameraRef.current || !isCameraReady) return;

    if (isRecording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  };

  const startRecording = async () => {
    if (isRecordingRef.current) return;

    try {
      isRecordingRef.current = true;
      setIsRecording(true);
      recordingStartTime.current = Date.now();
      setRecordingTime(0);

      recordingInterval.current = setInterval(() => {
        if (recordingStartTime.current) {
          const elapsed = Date.now() - recordingStartTime.current;
          setRecordingTime(elapsed);

          if (elapsed >= MAX_RECORDING_TIME) {
            stopRecording();
          }
        }
      }, 100);

      cameraRef.current?.startRecording({
        flash: flashOn ? 'on' : 'off',
        onRecordingFinished: async video => {
          console.log('📹 Recording finished:', video);

          try {
            // Get actual file size from the video file
            const RNFS = require('react-native-fs');
            let fileSize = 0;

            try {
              const filePath = video.path.startsWith('file://') ? video.path.replace('file://', '') : video.path;
              const fileStats = await RNFS.stat(filePath);
              fileSize = fileStats.size;
              console.log('✅ Retrieved video file size:', fileSize, 'bytes');
            } catch (error) {
              console.error('❌ Failed to get video file size:', error);
              // Estimate based on duration (rough estimate: 1 second = ~500KB for mobile video)
              fileSize = Math.floor(video.duration * 500 * 1024);
              console.log('⚠️ Using estimated file size:', fileSize, 'bytes');
            }

            console.log('🎥 Video recorded, starting compression...');

            // Compress the video using hook
            const compressedVideo = await compressMedia({
              uri: video.path,
              fileName: getFileNameWithType(video.path),
              fileSize: fileSize,
              type: 'video/mp4',
              width: video.width,
              height: video.height,
              duration: video.duration
            }, {
              thresholdMB: 50, // Videos: 50MB threshold (same as stories)
              mediaType: 'reel',
              showProgress: false
            });

            const contentData: any = {
              content: {
                id: generateUniqueId(),
                uri: compressedVideo.uri,
                height: compressedVideo.height || video.height,
                width: compressedVideo.width || video.width,
                duration: compressedVideo.duration || video.duration,
                fileName: compressedVideo.fileName,
                fileSize: compressedVideo.compressedSize,
                type: compressedVideo.type
              },
              type: 'record',
              stickers: [],
              texts: [],
              filter: null,
              intensity: null
            };

            const newReel = {
              id: generateUniqueId(),
              content: contentData,
              date: new Date(),
              location: null,
              publishDate: null,
              caption: '',
              poll: null,
              people: null,
              whoCanSee: 'EVERYONE',
              blockPeople: null,
              cover: null,
              music: null
            };

            setReel(newReel as ReelCreateData);
            setStep(2);
          } catch (error) {
            console.error('Video compression error:', error);
            showError('Failed to process video');
          } finally {
            isRecordingRef.current = false;
          }
        },
        onRecordingError: error => {
          console.error('Recording error:', error);
          showError('Recording failed. Please try again.');
          setIsRecording(false);
          isRecordingRef.current = false;
          if (recordingInterval.current) {
            clearInterval(recordingInterval.current);
          }
        }
      });
    } catch (error) {
      console.error('Failed to start recording:', error);
      showError('Failed to start recording');
      setIsRecording(false);
      isRecordingRef.current = false;
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
      }
    }
  };

  const stopRecording = async () => {
    if (!isRecordingRef.current || !cameraRef.current) return;

    try {
      setIsRecording(false);
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
      }
      await cameraRef.current.stopRecording();
      isRecordingRef.current = false;
    } catch (error) {
      console.error('Failed to stop recording:', error);
      isRecordingRef.current = false;
    }
  };

  const takePhoto = async () => {
    if (!cameraRef.current || !isCameraReady) {
      showError('Camera not ready');
      return;
    }

    try {
      const photo = await cameraRef.current.takePhoto({
        flash: flashOn ? 'on' : 'off',
        enableShutterSound: true
      });

      console.log('📸 Photo taken:', photo);

      try {
        // Get actual file size from the photo file
        const RNFS = require('react-native-fs');
        let fileSize = 0;

        try {
          const filePath = photo.path.startsWith('file://') ? photo.path.replace('file://', '') : photo.path;
          const fileStats = await RNFS.stat(filePath);
          fileSize = fileStats.size;
          console.log('✅ Retrieved photo file size:', fileSize, 'bytes');
        } catch (error) {
          console.error('❌ Failed to get photo file size:', error);
          // Estimate based on dimensions (rough estimate)
          fileSize = Math.floor((photo.width * photo.height * 3) / 2);
          console.log('⚠️ Using estimated file size:', fileSize, 'bytes');
        }

        console.log('📸 Photo captured, starting compression...');

        // Compress the photo using hook
        const compressedPhoto = await compressMedia({
          uri: photo.path,
          fileName: getFileNameWithType(photo.path),
          fileSize: fileSize,
          type: `image/${getImageFormat(photo.path)}`,
          width: photo.width,
          height: photo.height
        }, {
          thresholdMB: 3,
          mediaType: 'reel',
          showProgress: false
        });

        const contentData: any = {
          content: {
            id: generateUniqueId(),
            uri: compressedPhoto.uri,
            isRawPhoto: true,
            height: compressedPhoto.height || photo.height,
            orientation: 'portrait',
            width: compressedPhoto.width || photo.width,
            fileName: compressedPhoto.fileName,
            fileSize: compressedPhoto.compressedSize,
            type: compressedPhoto.type
          },
          type: 'record',
          stickers: [],
          texts: [],
          filter: null,
          intensity: null
        };

        const newReel = {
          id: generateUniqueId(),
          content: contentData,
          date: new Date(),
          location: null,
          publishDate: null,
          caption: '',
          poll: null,
          people: null,
          whoCanSee: 'EVERYONE',
          blockPeople: null,
          cover: null,
          music: null
        };

        setReel(newReel as ReelCreateData);
        setStep(2);
      } catch (error) {
        console.error('Photo compression error:', error);
        showError('Failed to process photo');
      }
    } catch (error) {
      console.error('Failed to take photo:', error);
      showError('Failed to take photo');
    }
  };

  async function openGallery() {
    try {
      const result = await launchImageLibrary({
        mediaType: 'mixed',
        selectionLimit: 1,
        videoQuality: 'high'
      });

      if (result.didCancel) {
        return;
      }

      if (result.assets && result.assets.length > 0) {
        const selectedMedia = result.assets[0];

        console.log('📁 Media selected from gallery:', {
          uri: selectedMedia.uri,
          fileName: selectedMedia.fileName,
          fileSize: selectedMedia.fileSize,
          type: selectedMedia.type,
          width: selectedMedia.width,
          height: selectedMedia.height,
          duration: selectedMedia.duration
        });

        const isVideo = selectedMedia.type?.startsWith('video');
        const isImage = selectedMedia.type?.startsWith('image');

        // Get file size - fallback to RNFS if not available from picker
        let fileSize = selectedMedia.fileSize ?? 0;
        if (fileSize === 0 && selectedMedia.uri) {
          console.log('⚠️ File size not available from picker, retrieving from file system...');
          const RNFS = require('react-native-fs');
          try {
            const filePath = selectedMedia.uri.startsWith('file://')
              ? selectedMedia.uri.replace('file://', '')
              : selectedMedia.uri;
            const fileStats = await RNFS.stat(filePath);
            fileSize = fileStats.size;
            console.log('✅ Retrieved file size from RNFS:', fileSize, 'bytes');
          } catch (error) {
            console.error('❌ Failed to get file size from RNFS:', error);
          }
        }

        const fileSizeMB = fileSize / (1024 * 1024);
        // Picker may return duration in seconds or milliseconds – normalize to seconds
        const rawDuration = selectedMedia.duration ?? 0;
        const durationSec = rawDuration > 1000 ? rawDuration / 1000 : rawDuration;

        if (isImage && fileSizeMB > 30) {
          const type = selectedMedia.type;
          const allowedImageTypes = [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/gif',
            'image/webp'
          ];

          if (!type || !allowedImageTypes.includes(type)) {
            showError(
              'Unsupported image type. Allowed: JPG, PNG, GIF, WEBP'
            );
            return;
          }

          showError('Maximum photo size — 30MB');
          return;
        }

        if (isVideo) {
          const fileExtension =
            selectedMedia.fileName?.split('.').pop()?.toLowerCase() ?? '';

          const allowedVideoExtensions = ['mp4', 'mov', 'mkv', 'avi'];
          if (!allowedVideoExtensions.includes(fileExtension)) {
            showError(
              'Unsupported video format. Allowed: MP4, MOV, MKV, AVI'
            );
            return;
          }

          if (fileSizeMB > 4096) {
            showError('Maximum video size — 4GB');
            return;
          }

          if (durationSec > 60) {
            showError('Maximum video duration — 60 seconds');
            return;
          }
        }

        try {
          console.log(`🎯 Starting compression for ${isVideo ? 'video' : 'image'} from gallery...`);

          // Compress the media using hook
          const compressedMedia = await compressMedia({
            uri: selectedMedia.uri ?? '',
            fileName: selectedMedia.fileName ?? '',
            fileSize: fileSize,
            type: selectedMedia.type ?? '',
            width: selectedMedia.width ?? 0,
            height: selectedMedia.height ?? 0,
            duration: isVideo ? durationSec : undefined
          }, {
            thresholdMB: isVideo ? 50 : 3, // Videos: 50MB, images: 3MB
            mediaType: 'reel',
            showProgress: false
          });

          const contentData: any = {
            content: {
              id: generateUniqueId(),
              uri: compressedMedia.uri,
              isRawPhoto: isImage,
              height: compressedMedia.height ?? selectedMedia.height ?? 0,
              orientation: 'portrait',
              width: compressedMedia.width ?? selectedMedia.width ?? 0,
              fileName: compressedMedia.fileName,
              fileSize: compressedMedia.compressedSize,
              type: compressedMedia.type
            },
            type: 'upload',
            texts: [],
            stickers: []
          };

          console.log('✅ Created reel content with compressed fileSize:', compressedMedia.compressedSize, 'bytes');

          // ✅ Initialize ALL reel fields (same as camera-captured reels) including music: null
          const newReel = {
            id: generateUniqueId(),
            content: contentData,
            date: new Date(),
            location: null,
            publishDate: null,
            caption: '',
            poll: null,
            people: null,
            whoCanSee: 'EVERYONE' as const,
            allow_comments: true,
            blockPeople: null,
            cover: null,
            music: null  // ✅ Explicitly initialize music field to null
          };

          console.log('🎵 Gallery reel initialized:', {
            reelId: newReel.id,
            hasMusic: !!newReel.music,
            music: newReel.music,
            musicType: typeof newReel.music,
            allFields: Object.keys(newReel)
          });

          setReel(newReel as ReelCreateData);
          setStep(2);
        } catch (error) {
          console.error('Media compression error:', error);
          showError('Failed to process media');
        }
      }
    } catch (error) {
      console.error('Error opening gallery:', error);
      showError('Failed to open gallery.');
    }
  }

  useEffect(() => {
    return () => {
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
      }
    };
  }, []);

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      {isConverting && <LoadingModal />}

      <SafeAreaView
        className='flex-1 bg-black'
        edges={['top', 'left', 'right', 'bottom']}
        style={{ backgroundColor: '#000000' }}>
        {step === 1 && (
          <View className='w-full h-full relative bg-black'>
            <View className='bg-gray-2 rounded-3xl relative overflow-hidden flex-1'>
              {device ? (
                <Camera
                  ref={cameraRef}
                  device={device}
                  isActive={true}
                  video={true}
                  photo={true}
                  audio={true}
                  torch={flashOn ? 'on' : 'off'}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: '#000000'
                  }}
                  onInitialized={() => {
                    console.log('[AddReel] Camera initialized');
                    setIsCameraReady(true);
                  }}
                  onError={(error) => {
                    console.error('[AddReel] Camera error:', error);
                  }}
                />
              ) : showLoadingIndicator ? (
                <View className='absolute top-0 left-0 right-0 bottom-0 items-center justify-center bg-black'>
                  <ActivityIndicator size='large' color='#FFFFFF' />
                </View>
              ) : (
                <View className='absolute top-0 left-0 right-0 bottom-0 bg-black' />
              )}

              <View className='absolute top-[16px] left-0 flex-row items-center justify-between px-[17px] z-10 w-full'>
                <IconButton onPress={handleClose}>
                  <CloseIcon width={30} height={30} />
                </IconButton>
                {cameraPosition === 'back' && (
                  <IconButton onPress={() => setFlashOn(!flashOn)}>
                    {flashOn ? <FlashIcon /> : <NotFlashIcon />}
                  </IconButton>
                )}
                <IconButton onPress={() => setGridOn(!gridOn)}>
                  {gridOn ? <ActiveGridIcon /> : <GridIcon />}
                </IconButton>
              </View>

              {gridOn && (
                <View className='flex-1 absolute top-0 left-0 w-full h-full z-10' pointerEvents="none">
                  <View
                    style={[{ top: '33%' }]}
                    className='absolute w-full h-[1px] bg-lm-primary'
                  />
                  <View
                    style={[{ top: '66%' }]}
                    className='absolute w-full h-[1px] bg-lm-primary'
                  />
                  <View
                    style={[{ left: '33%' }]}
                    className='absolute w-[1px] h-full bg-lm-primary'
                  />
                  <View
                    style={[{ left: '66%' }]}
                    className='absolute w-[1px] h-full bg-lm-primary'
                  />
                </View>
              )}

              <View className='absolute bottom-6 left-0 w-full px-5 flex-row items-center justify-between z-10'>
                {isRecording ? (
                  <View className='flex-row items-center'>
                    <Text
                      className={`font-inter font-normal text-[13px] ${recordingTime >= MAX_RECORDING_TIME - 10000
                        ? 'text-red-500'
                        : 'text-lm-primary'
                        }`}>
                      {`${formatRecordingTime(recordingTime)}/1:00`}
                    </Text>
                    {recordingTime >= MAX_RECORDING_TIME - 10000 && (
                      <Text className='font-inter font-bold text-[13px] text-red-500 ml-1'>
                        ⚠️
                      </Text>
                    )}
                  </View>
                ) : (
                  <IconButton onPress={openGallery}>
                    <GalleryIcon width={30} height={30} />
                  </IconButton>
                )}

                {activeType === 'VIDEO' && (
                  <TouchableOpacity
                    className={`w-[72px] h-[72px] rounded-full border-[4px] border-white overflow-hidden ${isRecording ? 'p-[18px]' : 'p-[6px]'
                      }`}
                    onPress={handleRecordPress}>
                    {!isRecording ? (
                      <View
                        className={`w-full h-full bg-[#b52a41] rounded-full`}
                      />
                    ) : (
                      <View
                        className={`w-full h-full bg-[#b52a41] rounded-md`}
                      />
                    )}
                  </TouchableOpacity>
                )}
                {activeType === 'PHOTO' && (
                  <TouchableOpacity
                    className='w-[72px] h-[72px] rounded-full border-[4px] border-white overflow-hidden p-[6px]'
                    onPress={takePhoto}>
                    <View className='w-full h-full bg-gray-20 p-[6px] rounded-full' />
                  </TouchableOpacity>
                )}
                <IconButton
                  onPress={() =>
                    setCameraPosition(prev =>
                      prev === 'back' ? 'front' : 'back'
                    )
                  }>
                  <SwitchCameraIcon />
                </IconButton>
              </View>
            </View>

            <View className='flex-row items-center justify-center mt-[14px]'>
              <TouchableOpacity
                className={`${activeType === 'VIDEO' && 'bg-blue-2'
                  } py-[6px] px-[10px] rounded-xl mx-[2px]`}
                onPress={() => setActiveType('VIDEO')}>
                <Text
                  className={`font-inter font-semibold text-[13px] ${activeType === 'VIDEO' ? 'text-yellow-4' : 'text-lm-primary'
                    }`}>
                  VIDEO
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className={`${activeType === 'PHOTO' && 'bg-blue-2'
                  } py-[6px] px-[10px] rounded-xl mx-[2px]`}
                onPress={() => setActiveType('PHOTO')}>
                <Text
                  className={`font-inter font-semibold text-[13px] ${activeType === 'PHOTO' ? 'text-yellow-4' : 'text-lm-primary'
                    }`}>
                  PHOTO
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className='py-[6px] px-[10px] rounded-xl mx-[2px]'
                onPress={() => navigation.navigate('SelectDraft')}>
                <Text className='font-inter font-semibold text-[13px] text-lm-primary'>
                  DRAFT
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        {step === 2 && (
          <PreviewCreateReel
            handleClose={handleClose}
            reel={reel as ReelCreateData}
            activeReel={reel?.content as ReelContentData}
            setReel={setReel}
            setStep={setStep}
          />
        )}
        {step === 4 && (
          <>
            {(() => {
              console.log('🎵 AddReelScreen - Passing reel to PublishingReel:', {
                hasReel: !!reel,
                hasMusic: !!reel?.music,
                music: reel?.music,
                musicName: reel?.music?.name,
                musicArtist: reel?.music?.artist_name,
                fullReel: reel
              });
              return null;
            })()}
            <PublishingReel
              setStep={setStep}
              reel={reel as ReelCreateData}
              setReel={setReel}
              navigation={navigation}
            />
          </>
        )}
        {step === 5 && (
          <FiltersReel
            setStep={setStep}
            reel={reel as ReelCreateData}
            setReel={setReel}
          />
        )}
      </SafeAreaView>
    </>
  );
}

export default AddReelScreen;