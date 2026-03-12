import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  Permission,
  PermissionsAndroid,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Platform
} from 'react-native';
import FastImage from 'react-native-fast-image';
import { CommonActions, StackActions, useNavigation, useRoute } from '@react-navigation/native';
import DatePicker from 'react-native-date-picker';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { createThumbnail } from 'react-native-create-thumbnail';
import Geolocation from 'react-native-geolocation-service';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import IconButton from 'components/icon-button';
import TextPrimary from 'components/typography/text-primary';
import ToggleSwitchReel from 'components/toggle-switch-reel';
import CaptionWithHashtags from 'components/caption-hashtags';
import PollReel from 'components/poll-reel';
import AddPeopleReel from 'components/add-people-reel';
import WhoCanSeeReel from 'components/who-can-see-reel';
import ChangeCoverReel from 'components/change-cover-reel';
import UploadProgressModal from 'components/modals/upload-progress';

import {
  RecordReelData,
  ReelCreateData,
  ReelStickerData,
  ReelTextsData,
  UploadReelData
} from 'navigation/screens/add-reel';

import { IS_ANDROID } from 'lib/constants/platform';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { formatReelPublishDate } from 'lib/utils/date';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import { formatWhoCanSeeReel } from 'lib/utils/format-types-reels';
import useCompression from 'hooks/useCompression';
import { fetchLocationData } from 'services/location';
import { addReel } from 'services/reels/add-reel';
import uploadMedia from 'services/upload/uploadMedia';
import ArrowIcon from 'assets/svgs/arrow-up-tiny.svg';
import MarkerIcon from 'assets/svgs/location.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import StatsReelsIcon from 'assets/svgs/stats-reels.svg';
import GroupPeopleIcon from 'assets/svgs/group-people-2.svg';
import ClockIcon from 'assets/svgs/clock-reels.svg';
import EyeIcon from 'assets/svgs/eye-reels.svg';
import PostReelsIcon from 'assets/svgs/post-reels-2.svg';
import HQIcon from 'assets/svgs/hq.svg';
import DownloadReelsIcon from 'assets/svgs/download-reels.svg';
import KeyboardIcon from 'assets/svgs/keyboard.svg';
import ChatReelsIcon from 'assets/svgs/chat-reels.svg';
import TranslateReelIcon from 'assets/svgs/translate-reel.svg';
import FullScreenIcon from 'assets/svgs/full-screen.svg';
import CloseIcon from 'assets/svgs/close-reels.svg';
import NoticeTimeHide from 'components/notice-time-hide';
import AddLocationSheet from 'components/add-location-reel';
import StyledVideo from 'components/styled/video';

interface PublishingReelProps {
  setStep: (value: number) => void;
  reel: ReelCreateData;
  setReel: (value: ReelCreateData) => void;
  navigation?: any;
}

export interface AddReelSendData {
  contents: string[];
  cover: string | null;
  location: {
    name: string;
    city: string;
    state: string;
    country: string;
    latitude: number;
    longitude: number;
  } | null;
  caption: string | null;
  privacy: 'EVERYONE' | 'FOLLOWERS' | 'CLOSE_FRIENDS';
  allow_comments: boolean;
  block_people: string[] | number[] | null;
  people: string[] | number[] | null;
  schedule_publish: string | null;
  poll: {
    question: string;
    answers: string[];
    anonymous: boolean;
    multiple_choice: boolean;
    vote_change: boolean;
    end_time: string | null;
  } | null;
  status: 'PUBLISHED' | 'DRAFT';
  extract_audio_from_video?: boolean; // ✅ Signal to backend to extract audio from video if no music_file is provided
  tagged_users?: string[] | null;
}

function PublishingReel({ setStep, reel, setReel, navigation: navigationProp }: PublishingReelProps) {
  const localNavigation = useNavigation();
  const navigation = navigationProp || localNavigation;
  const route = useRoute();
  const videoPlayerRef = useRef<any>(null);
  const { compressMedia } = useCompression();
  const queryClient = useQueryClient()
  const [isOpenDatePicker, setIsOpenDatePicker] = useState(false);
  const sheetRef = useRef<BottomSheetModal>(null);
  const pollRef = useRef<BottomSheetModal>(null);
  const addPeopleRef = useRef<BottomSheetModal>(null);
  const whoCanSeeRef = useRef<BottomSheetModal>(null);
  const [isEditCover, setIsEditCover] = useState(false);
  const [publishingSettingsBtns, setPublishingSettingsBtns] = useState([
    {
      icon: <PostReelsIcon />,
      title: 'Post in my feed',
      descr: 'The Reel will appear on your page',
      status: false
    },
    {
      icon: <HQIcon />,
      title: 'Upload in highest quality',
      descr:
        'Photos and videos will always upload in the highest quality, even if it takes longer. When off, file quality depends on network conditions.',
      status: false
    },
    {
      icon: <DownloadReelsIcon />,
      title: 'Allow reel downloads',
      descr:
        'When enabled, anyone can download your public Reels, their original audio, and remixes by others. You can disable downloads for individual Reels in the "More" menu.',
      status: false
    },
    {
      icon: <ChatReelsIcon />,
      title: 'Allow comments',
      descr:
        'When enabled, people can comment on your reel. You can disable comments for individual reels.',
      status: reel.allow_comments ?? true
    }
  ]);
  const [accessibilityBtns, setAccessibilityBtns] = useState([
    {
      icon: <KeyboardIcon />,
      title: 'Show Captions',
      descr:
        'Automatically display captions in your videos. Can be turned off per post in the "More" menu.',
      status: false
    },
    {
      icon: <TranslateReelIcon />,
      title: 'Translate Captions',
      descr:
        'Captions will be auto-translated into the viewer’s selected language.',
      status: false
    }
  ]);
  const isVideo =
    reel.content.content.uri.endsWith('.mp4') ||
    reel.content.content.uri.endsWith('.mov') ||
    reel.content.content.uri.endsWith('.avi');
  const uri = reel.content.content.uri.startsWith('/')
    ? `file://${reel.content.content.uri}`
    : reel.content.content.uri;
  const [duration, setDuration] = useState(0);
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState('Uploading...');
  const uploadedImageIdsRef = useRef<number[]>([]);
  const uploadedCoverIdRef = useRef<number | null>(null);
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const [userRemovedLocation, setUserRemovedLocation] = useState(false);
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  useEffect(() => {
  }, [reel.location]);

  useEffect(() => {
    if (location && !reel.location && !userRemovedLocation) {
      const fetchLocation = async () => {
        const data = await fetchLocationData(
          location.latitude,
          location.longitude
        );

        setReel({
          ...reel,
          location: data
        });
      };

      fetchLocation();
    }
  }, [location, setReel, reel.location, reel, userRemovedLocation]);

  // Debug: Log music data on mount and when reel changes
  function handleOpenCaptionSheet() {
    navigation.navigate('CaptionReel', {
      reel: reel,
      setReel: setReel
    });
  }

  const handleOpenPollSheet = useCallback(() => {
    pollRef.current?.present();
  }, []);

  const handleOpenPeopleSheet = useCallback(() => {
    addPeopleRef.current?.present();
  }, []);

  const handleOpenWhoCanSeeSheet = useCallback(() => {
    whoCanSeeRef.current?.present();
  }, []);

  function togglePublishingSetting(index: number) {
    setPublishingSettingsBtns(prevState =>
      prevState.map((item, i) =>
        i === index ? { ...item, status: !item.status } : item
      )
    );

    if (index === 3) {
      const newStatus = !publishingSettingsBtns[index]?.status;
      setReel({
        ...reel,
        allow_comments: newStatus
      });
    }
  }

  function toggleAccessibility(index: number) {
    setAccessibilityBtns(prevState =>
      prevState.map((item, i) =>
        i === index ? { ...item, status: !item.status } : item
      )
    );
  }

  async function handleOpenSheet() {
    let hasPermission = false;

    if (IS_ANDROID) {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION as Permission
        );


        hasPermission = granted === PermissionsAndroid.RESULTS.GRANTED;

        if (!hasPermission) {
          if (granted === PermissionsAndroid.RESULTS.DENIED) {
            showErrorToast('Location permission denied. Please grant permission to add location.');
          } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
            showErrorToast('Location permission blocked. Please enable it in app settings.');
          } else {
            showErrorToast('Location permission not granted.');
          }
          return;
        }
      } catch (err) {
        showErrorToast('Failed to request location permission.');
        return;
      }
    } else {
      // iOS location permission
      try {
        await new Promise<boolean>(resolve => {
          Geolocation.requestAuthorization('whenInUse');
          resolve(true);
        });
        hasPermission = true;
      } catch (err) {
        showErrorToast('Failed to request location permission.');
        return;
      }
    }

    setUserRemovedLocation(false);

    if (reel.location) {
      const lat = parseFloat(reel.location.lat as string);
      const lon = parseFloat(reel.location.lon as string);
      if (!isNaN(lat) && !isNaN(lon)) {
        setLocation({ latitude: lat, longitude: lon });
      }
    } else {
      setLocation(null);
    }

    addLocationRef.current?.present();
  }

  function renderReelContent(width: number, height: number) {
    if (!reel || !reel.content || !reel.content.content) return null;

    return (
      <View style={{ width: width, height: height, position: 'relative', overflow: 'visible' }}>
        {isVideo && !reel.cover ? (
          <StyledVideo
            ref={videoPlayerRef}
            source={{ uri }}
            resizeMode='cover'
            repeat={false}
            paused={true}
            style={{
              width: width,
              height: height
            }}
            onError={error => {/* Removed console.error('Video error:', error) */ }}
            onLoad={({ duration }) => setDuration(duration)}
          />
        ) : (
          <FastImage
            className='object-cover'
            style={{
              width: width,
              height: height
            }}
            source={{
              uri: reel.cover?.uri || uri,
              priority: FastImage.priority.normal
            }}
            resizeMode={FastImage.resizeMode.cover}
          />
        )}
      </View>
    );
  }



  function msToTime(ms: number) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (n: number) => String(n).padStart(2, '0');

    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }


  async function createReel(status: 'PUBLISHED' | 'DRAFT') {
    try {
      setIsLoading(true);

      const uploadImage = async (
        image: RecordReelData | UploadReelData,
        texts: ReelTextsData[] = [],
        stickers: ReelStickerData[] = [],
        filter: {
          filter: string | null;
          intensity: number | null;
        } = { filter: null, intensity: null },
        onProgress?: (progress: number) => void
      ) => {
        const isVideo = image.type?.toLowerCase().startsWith('video/');

        // Check video size and duration
        if (isVideo) {
          const fileSizeInMB = image.fileSize / (1024 * 1024);
          if (fileSizeInMB > 100) {
            showErrorToast(
              'Video file is too large. Maximum size is 100MB. Please compress your video or choose a smaller file.'
            );
            setIsLoading(false);
            return;
          }

          if (duration > 60) {
            showErrorToast(
              'Video is too long. Maximum duration is 60 seconds.'
            );
            setIsLoading(false);
            return;
          }
        }

        // Validate file has proper metadata
        if (!image.fileSize || image.fileSize === 0) {
          // Try to get actual file size using React Native FS
          const RNFS = require('react-native-fs');
          try {
            const fileUri = image.uri.replace('file://', '');
            const fileStats = await RNFS.stat(fileUri);

            if (fileStats.size > 0) {
              image.fileSize = fileStats.size;
            } else {
              showErrorToast('Video file appears to be corrupted or empty. Please try recording again.');
              setIsLoading(false);
              return;
            }
          } catch (fetchError) {
            showErrorToast('Could not read video file. Please try again.');
            setIsLoading(false);
            return;
          }
        }

        // Validate dimensions for video
        if (isVideo && (!image.width || image.width === 0 || !image.height || image.height === 0)) {
          image.width = 1080;
          image.height = 1920;
        }

        // Compress the media before upload
        let compressedMedia;
        try {
          compressedMedia = await compressMedia({
            uri: image.uri,
            fileName: image.fileName,
            fileSize: image.fileSize,
            type: image.type || '',
            width: image.width,
            height: image.height,
            duration: (image as any).duration || 0
          }, {
            thresholdMB: 5,
            mediaType: 'reel'
          });
        } catch (compressionError) {
          showErrorToast('Failed to compress video. Please try again.');
          setIsLoading(false);
          return;
        }

        const wallpaperFile = {
          uri: compressedMedia.uri.startsWith('/') ? `file://${compressedMedia.uri}` : compressedMedia.uri,
          fileName: compressedMedia.fileName,
          fileSize: compressedMedia.compressedSize,
          type: isVideo ? 'video/mp4' : compressedMedia.type,
          height: compressedMedia.height || image.height,
          width: compressedMedia.width || image.width
        };
        // Prepare filters
        const filters = filter?.filter == null
          ? {}
          : {
            filter: filter.filter,
            intensity: filter.intensity ?? null
          };

        // Process texts and stickers
        const processedTexts = texts.map(text => ({
          text: text.text,
          x_align: text.x,
          y_align: text.y,
          rotate: 0.0,
          size: text.size,
          color_hex: text.color,
          background_hex: text.bg,
          font_family: text.fontFamily,
          end_time: msToTime(text.duration || 10000),
          start_time: '00:00:00'
        }));

        const processedStickers = stickers.map(sticker => ({
          sticker_url: sticker.url,
          x_align: sticker.x,
          y_align: sticker.y,
          rotate: 0.0,
          width: sticker.width,
          height: sticker.height,
          start_time: '00:00:00',
          end_time: msToTime(sticker.duration || 10000)
        }));

        // Set upload message
        setUploadMessage('Uploading reel content...');

        // Use uploadMedia service with S3 pre-signed URLs
        const response = await uploadMedia(
          wallpaperFile,
          'reels',
          false,
          {
            filters,
            texts: processedTexts.length > 0 ? processedTexts : [],
            stickers: processedStickers.length > 0 ? processedStickers : []
          },
          {
            onProgress: (progress: number) => {
              onProgress?.(progress);
            },
            maxRetries: 3
          }
        );

        if (response?.id) {
          uploadedImageIdsRef.current = [response.id];
          return true;
        }
        return false;
      };

      const uploadCover = async (image: any, onProgress?: (progress: number) => void) => {
        // Compress the cover image using hook
        const compressedCover = await compressMedia({
          uri: image.uri,
          fileName: image.fileName,
          fileSize: image.fileSize || 0,
          type: image.type || 'image/jpeg',
          width: image.width || 0,
          height: image.height || 0
        }, {
          thresholdMB: 3,
          mediaType: 'reel'
        });

        const wallpaperFile = {
          uri: compressedCover.uri.startsWith('/') ? `file://${compressedCover.uri}` : compressedCover.uri,
          fileName: compressedCover.fileName,
          fileSize: compressedCover.compressedSize,
          type: 'image/jpeg',
          height: compressedCover.height || image.height,
          width: compressedCover.width || image.width
        };

        // Set upload message
        setUploadMessage('Uploading reel cover...');

        // Use uploadMedia service with S3 pre-signed URLs for cover image
        const response = await uploadMedia(
          wallpaperFile,
          'reels',
          false,
          {
            filters: {},
            texts: [],
            stickers: []
          },
          {
            onProgress: (progress: number) => {
              onProgress?.(progress);
            }
          }
        );

        if (response?.id) {
          uploadedCoverIdRef.current = response.id;
          return true;
        }
        return false;
      };

      const totalFiles = (reel.content.content ? 1 : 0) + (reel.cover ? 1 : 0);
      let currentFileIndex = 0;

      if (reel.content.content) {
        const success = await uploadImage(
          reel.content.content,
          reel.content.texts,
          reel.content.stickers,
          {
            filter: reel.content.filter ?? null,
            intensity: (reel.content.intensity as number) ?? null
          },
          (p) => {
            const overallProgress = (currentFileIndex * 100 + p) / totalFiles;
            setUploadProgress(overallProgress);
          }
        );
        if (!success) {
          showErrorToast('Failed to upload video content. Please try again.');
          setIsLoading(false);
          return;
        }
        currentFileIndex++;
      }

      if (reel.cover) {
        const success = await uploadCover(reel.cover as any, (p) => {
          const overallProgress = (currentFileIndex * 100 + p) / totalFiles;
          setUploadProgress(overallProgress);
        });
        if (!success) {
          console.warn('⚠️ [PublishingReel] Cover upload failed, but continuing...');
        }
        currentFileIndex++;
      }

      if (uploadedImageIdsRef.current && uploadedImageIdsRef.current.length > 0) {
        const formData = new FormData();
        const reelData: AddReelSendData = {
          contents: uploadedImageIdsRef.current.map(String),
          cover:
            uploadedCoverIdRef.current !== null
              ? String(uploadedCoverIdRef.current)
              : null,
          location: reel.location
            ? {
              name: reel.location.display_name || '',
              city: reel.location.address?.city || '',
              state: reel.location.address?.state || '',
              country: reel.location.address?.country || '',
              latitude: parseFloat(reel.location.lat as string) || 0,
              longitude: parseFloat(reel.location.lon as string) || 0
            }
            : null,
          caption: reel.caption ? reel.caption : '',
          privacy: reel.whoCanSee || 'EVERYONE',
          allow_comments: reel.allow_comments ?? true,
          block_people: reel.blockPeople?.length
            ? reel.blockPeople.map(person => String(person.id ?? person.user_id ?? '')).filter(Boolean)
            : [],
          people: reel.people?.length
            ? reel.people.map(person => String(person.user_id ?? person.id ?? '')).filter(Boolean)
            : [],
          schedule_publish: reel.publishDate
            ? reel.publishDate.toISOString().replace('Z', '')
            : null,
          poll: reel.poll
            ? {
              question: reel.poll.question,
              answers: reel.poll.variants,
              anonymous: reel.poll.anonymousPoll,
              multiple_choice: reel.poll.multipleAnswers,
              vote_change: reel.poll.disableVoteChange,
              end_time: reel.poll.endTime
                ? reel.poll.endTime.toISOString().replace('Z', '')
                : null
            }
            : null,
          status,
          extract_audio_from_video: !reel.music && isVideo ? true : undefined,
          tagged_users: reel.people?.length
            ? reel.people.map(person => String(person.user_id ?? person.id ?? '')).filter(Boolean)
            : []
        };

        formData.append('data', JSON.stringify(reelData));

        if (reel.music) {
          const end_time = reel?.music?.endTime
            ? reel?.music?.endTime
            : duration;

          const musicData = {
            start_for_cut:
              parseInt(reel?.music?.startTime?.toFixed(0) as string) ?? null,
            end_for_cut: parseInt(end_time.toFixed(0)),
            volume: reel?.music?.volume ?? 1,
            start_time: null,
            end_time: null
          };

          const musicFile = {
            uri: reel?.music?.uri.startsWith('/')
              ? `file://${reel?.music?.uri}`
              : reel?.music?.uri,
            fileName: reel?.music?.fileName,
            fileSize: reel?.music?.fileSize,
            type: reel?.music?.type,
            height: reel?.music?.height,
            width: reel?.music?.width
          };

          const musicWithName = {
            ...musicFile,
            name: musicFile.fileName
          };

          formData.append('music_file', musicWithName);
          formData.append('music_data', JSON.stringify(musicData));
        } else {
          const musicData = {
            start_for_cut: null,
            end_for_cut: null,
            volume: null,
            start_time: null,
            end_time: null
          };

          formData.append('music_data', JSON.stringify(musicData));
        }

        const response = await addReel(formData);
        const newReelId = response.data?.data?.reel_id || response.data?.data?.id;

        const responseReel = response.data?.data;

      
        if (response.data.success) {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getMyReels] }),
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getFeedReels] })
          ]);

          // Force refetch active queries
          await queryClient.refetchQueries({
            queryKey: [QUERY_KEYS.getMyReels],
            type: 'active'
          });

          await queryClient.refetchQueries({
            queryKey: [QUERY_KEYS.getFeedReels],
            type: 'active'
          });

          if (status === 'DRAFT') {
            setIsVisibleNotice(true);

            setTimeout(() => {
              setIsVisibleNotice(false);
              navigation.goBack();
            }, 1000);
          } else {
            showSuccessToast('Reel published successfully');
            // Give backend time to process before MyReels refetch triggers
            await new Promise(resolve => setTimeout(resolve, 1000));
            try {
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [
                    {
                      name: 'BottomTabs',
                      params: {
                        screen: 'ReelsStack',
                        params: {
                          screen: 'MyReels',
                          params: { isRefetch: true, reelId: newReelId }
                        }
                      }
                    }
                  ]
                })
              );
            } catch (navError) {
              console.error('❌ Deep navigation reset failed:', navError);
              // Fallback to simpler navigate if reset fails
              navigation.navigate('BottomTabs' as any, {
                screen: 'ReelsStack',
                params: { screen: 'MyReels', params: { isRefetch: true, reelId: newReelId } }
              });
            }
          }
        } else {
          showErrorToast(response.data?.message || 'Failed to publish. API success: false');
        }
      }
    } catch (error: any) {
      // Handle specific error types
      if (error.response?.data?.error === 'VideoBiggerThan100MB') {
        showErrorToast(
          'Video file is too large. Maximum size is 100MB. Please compress your video or choose a smaller file.'
        );
      } else if (error.response?.status === 400) {
        showErrorToast(
          'Invalid file format or corrupted file. Please try with a different video.'
        );
      } else if (error.response?.status === 413) {
        showErrorToast('File too large. Please try with a smaller video.');
      } else if (
        error.message?.includes('Network Error') ||
        error.code === 'NETWORK_ERROR'
      ) {
        showErrorToast(
          'Network error. Please check your connection and try again.'
        );
      } else {
        console.error('❌ PublishingReel - Unknown Create Reel Error:', {
          message: error.message,
          response: error.response?.data,
          status: error.response?.status,
          error
        });
        showErrorToast(error.response?.data?.message || 'Failed to publish reel. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let isMounted = true;
    const generateThumbnails = async () => {
      setThumbnails([]);
      
      const step = Math.max(1, Math.floor(duration / 10)); // Generate ~10-12 frames
      const totalFrames = Math.min(Math.floor(duration / step), 12);
      
      const rawUri = reel.content.content.uri;
      const uri = Platform.OS === 'ios'
        ? decodeURIComponent(rawUri.startsWith('file://') ? rawUri.replace('file://', '') : rawUri)
        : rawUri.startsWith('file://') || rawUri.startsWith('content://')
          ? rawUri
          : rawUri.startsWith('/')
            ? `file://${rawUri}`
            : rawUri;
      for (let i = 0; i < totalFrames; i++) {
        try {
          const result = await createThumbnail({
            url: uri,
            timeStamp: i * step * 1000
          });
          if (!isMounted) return;

          const path = result.path.startsWith('/') ? `file://${result.path}` : result.path;
          setThumbnails(prev => [...prev, path]);

          // Small delay to prevent blocking
          await new Promise(r => setTimeout(r, 50));
        } catch (e) {
          console.warn('Thumbnail error at', i, e);
        }
      }
    };

    if (duration > 0) {
      generateThumbnails();
    }

    return () => {
      isMounted = false;
    };
  }, [duration]);

  useEffect(() => {
    // Only set default cover if one doesn't exist
    if (reel.cover) return;

    const setDefaultCover = async () => {
      if (isVideo) {
        if (thumbnails && thumbnails[0]) {
          let fileSize = 0;
          try {
            const RNFS = require('react-native-fs');
            const stat = await RNFS.stat(thumbnails[0].replace('file://', ''));
            fileSize = stat.size;
          } catch (e) {
            // ignore
          }

          const contentData = {
            id: generateUniqueId(),
            uri: thumbnails[0],
            height: 1280,
            width: 720,
            fileName: `${generateUniqueId()}.jpg`,
            fileSize: fileSize || 1024,
            type: 'image/jpeg'
          };

          setReel({
            ...reel,
            cover: contentData
          });
        }
      } else if (reel.content?.content) {
        const contentData = {
          id: reel.content.content.id,
          uri: reel.content.content.uri,
          height: reel.content.content.height,
          width: reel.content.content.width,
          fileName: reel.content.content.fileName,
          fileSize: reel.content.content.fileSize,
          type: reel.content.content.type
        };

        setReel({
          ...reel,
          cover: contentData
        });
      }
    };

    setDefaultCover();
  }, [reel.cover, isVideo, thumbnails, reel.content?.content]);

  const addLocationRef = useRef<BottomSheetModal>(null);

  return !isEditCover ? (
    <View className='flex-1'>
      <UploadProgressModal
        isVisible={isLoading}
        progress={uploadProgress}
        message={uploadMessage}
      />
      <View className='flex-row items-center justify-between px-[17px] py-2'>
        <IconButton onPress={() => setStep(2)}>
          <ArrowIcon
            width={30}
            height={30}
            color='white'
            style={{ transform: [{ rotate: '270deg' }] }}
          />
        </IconButton>
        <TextPrimary
          className='text-xl font-int-regular ml-3 bottom-[1px]'
          numberOfLines={1}
          ellipsizeMode='tail'>
          Publishing
        </TextPrimary>
        <View className='w-[45px]' />
      </View>
      <ScrollView>
        <View className='mt-5 items-center justify-center w-full'>
          <View className='rounded-xl relative' style={{ overflow: 'visible' }}>
            {renderReelContent(130, 232)}
            <IconButton
              className='absolute top-[10px] right-[10px] bg-[#6a6f7d] rounded-full w-6 h-6'
              onPress={() =>
                navigation.navigate('PreviewPublishReels', { reel: reel })
              }>
              <FullScreenIcon width={12} height={12} color='white' />
            </IconButton>
            <View className='absolute left-0 bottom-[10px] px-[10px] flex-1'>
              <TouchableOpacity
                className='bg-[#6a6f7d] rounded-full w-[110px] h-[20px] justify-center'
                onPress={() => setIsEditCover(true)}>
                <Text className='font-inter font-normal text-[10px] text-lm-primary text-center'>
                  Edit cover
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        <TouchableOpacity
          className='rounded-xl px-3 py-[10px] border border-gray-2 bg-dm-primary mx-4 mt-5 h-[120px]'
          onPress={handleOpenCaptionSheet}>
          <CaptionWithHashtags caption={reel.caption} />
        </TouchableOpacity>
        <View className='mt-[36px] mx-4'>
          <Text className='font-inter font-normal text-[13px] text-gray-22'>
            REEL OPTIONS
          </Text>
          <TouchableOpacity
            className='mt-[14px] rounded-t-xl border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'
            onPress={handleOpenSheet}>
            <View className='flex-row items-center'>
              <MarkerIcon width={20} height={20} color='white' />
              <View className='ml-3 '>
                <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                  Add location
                </Text>
                {reel?.location && (
                  <Text className='font-inter font-normal text-[13px] text-gray-20 ' numberOfLines={1}>
                    {reel?.location?.address?.city && reel?.location?.address?.country
                      ? `${reel?.location?.address?.city}, ${reel?.location?.address?.country}`
                      : reel?.location?.address?.country
                        ? reel?.location?.address?.country
                        : reel?.location?.display_name || 'Selected Location'}
                  </Text>
                )}
              </View>
            </View>
            {reel.location ? (
              <IconButton
                onPress={() => {
                  setReel({
                    ...reel,
                    location: null
                  });
                  setUserRemovedLocation(true);
                }}>
                <CloseIcon width={20} height={20} />
              </IconButton>
            ) : (
              <ArrowRightIcon width={20} height={20} color='#ffffff66' />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            className='border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'
            onPress={handleOpenPollSheet}>
            <View className='flex-row items-center'>
              <StatsReelsIcon />
              <View className='ml-3'>
                <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                  Add poll
                </Text>
                {reel.poll && (
                  <Text className='font-inter font-normal text-[13px] text-gray-20 '>
                    {reel.poll.question}
                  </Text>
                )}
              </View>
            </View>
            {reel.poll ? (
              <IconButton
                onPress={() => {
                  setReel({
                    ...reel,
                    poll: null
                  });
                  setLocation(null);
                }}>
                <CloseIcon width={20} height={20} />
              </IconButton>
            ) : (
              <ArrowRightIcon width={20} height={20} color='#ffffff66' />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            className='border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'
            onPress={handleOpenPeopleSheet}>
            <View className='flex-row items-center'>
              <GroupPeopleIcon width={20} height={20} color='white' />
              <View className='ml-3'>
                <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                  Add people
                </Text>
                {reel.people && (
                  <Text className='font-inter font-normal text-[13px] text-gray-20 '>
                    {reel.people.length === 1
                      ? `${reel.people.length} friend`
                      : `${reel.people.length} friends`}
                  </Text>
                )}
              </View>
            </View>
            {reel.people ? (
              <IconButton
                onPress={() => {
                  setReel({
                    ...reel,
                    people: null
                  });
                }}>
                <CloseIcon width={20} height={20} />
              </IconButton>
            ) : (
              <ArrowRightIcon width={20} height={20} color='#ffffff66' />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            className='border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'
            onPress={() => setIsOpenDatePicker(true)}>
            <View className='flex-row items-center'>
              <ClockIcon width={20} height={20} color='white' />
              <View className='ml-3 '>
                <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                  Publishing time
                </Text>
                <Text className='font-inter font-normal text-[13px] text-gray-20 '>
                  {reel.publishDate
                    ? formatReelPublishDate(reel.publishDate)
                    : 'Now'}
                </Text>
              </View>
            </View>
            {reel.publishDate ? (
              <IconButton
                onPress={() => {
                  setReel({
                    ...reel,
                    publishDate: null
                  });
                }}>
                <CloseIcon width={20} height={20} />
              </IconButton>
            ) : (
              <ArrowRightIcon width={20} height={20} color='#ffffff66' />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            className='rounded-b-xl py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'
            onPress={handleOpenWhoCanSeeSheet}>
            <View className='flex-row items-center'>
              <EyeIcon width={20} height={20} color='white' />
              <View className='ml-3 '>
                <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                  Who can see this reel
                </Text>
                <Text className='font-inter font-normal text-[13px] text-gray-20 '>
                  {formatWhoCanSeeReel(reel.whoCanSee) || 'Everyone'}
                </Text>
              </View>
            </View>
            <ArrowRightIcon width={20} height={20} color='#ffffff66' />
          </TouchableOpacity>
        </View>
        <View className='mt-[36px] mx-4'>
          <Text className='font-inter font-normal text-[13px] text-gray-22'>
            PUBLISHING SETTINGS
          </Text>
          <View className='mt-[14px] flex-col'>
            {publishingSettingsBtns.map((item, index) => (
              <View
                key={index}
                className={`flex-row items-center justify-between bg-dm-primary py-[10px] px-4 border-b border-gray-2 ${index === 0 && 'rounded-t-xl'
                  } ${index === publishingSettingsBtns.length - 1 &&
                  'rounded-b-xl border-transparent'
                  }`}>
                <View className='flex-row items-center flex-1 max-w-[75%]'>
                  {item.icon}
                  <View className='ml-3'>
                    <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                      {item.title}
                    </Text>
                    <Text className='font-inter font-normal text-[13px] text-gray-20'>
                      {item.descr}
                    </Text>
                  </View>
                </View>
                <ToggleSwitchReel
                  value={item.status}
                  index={index}
                  onToggle={togglePublishingSetting}
                />
              </View>
            ))}
          </View>
        </View>
        <View className='mt-[36px] mx-4'>
          <Text className='font-inter font-normal text-[13px] text-gray-22'>
            ACCESSIBILITY AND TRANSLATION
          </Text>
          <View className='mt-[14px] flex-col'>
            {accessibilityBtns.map((item, index) => (
              <View
                key={index}
                className={`flex-row items-center justify-between bg-dm-primary py-[10px] px-4 border-b border-gray-2 ${index === 0 && 'rounded-t-xl'
                  } ${index === accessibilityBtns.length - 1 &&
                  'rounded-b-xl border-transparent'
                  }`}>
                <View className='flex-row items-center flex-1 max-w-[75%]'>
                  {item.icon}
                  <View className='ml-3'>
                    <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                      {item.title}
                    </Text>
                    <Text className='font-inter font-normal text-[13px] text-gray-20'>
                      {item.descr}
                    </Text>
                  </View>
                </View>
                <ToggleSwitchReel
                  value={item.status}
                  index={index}
                  onToggle={toggleAccessibility}
                />
              </View>
            ))}
          </View>
        </View>
        <View className='h-[160px]' />
      </ScrollView>
      <View className='absolute bottom-0 left-0 right-0 bg-[#090a0a] pb-1 pt-2 flex-row items-center px-5'>
        <TouchableOpacity
          className='w-1/2 flex-1 py-3 rounded-xl bg-[#6a6f7d]'
          onPress={() => createReel('DRAFT')}>
          <Text className='text-center font-inter font-normal text-[15px] text-lm-primary'>
            Save to draft
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className='w-1/2 flex-1 py-3 rounded-xl bg-red-11 ml-3'
          onPress={() => createReel('PUBLISHED')}>
          <Text className='text-center font-inter font-normal text-[15px] text-lm-primary'>
            Publish
          </Text>
        </TouchableOpacity>
      </View>
      <DatePicker
        modal
        open={isOpenDatePicker}
        date={reel.publishDate || new Date()}
        mode='datetime'
        onConfirm={selectedDate => {
          setIsOpenDatePicker(false);
          setReel({
            ...reel,
            publishDate: selectedDate
          });
        }}
        onCancel={() => setIsOpenDatePicker(false)}
      />
      <PollReel sheetRef={pollRef as any} reel={reel} setReel={setReel} />
      <AddPeopleReel sheetRef={addPeopleRef as any} reel={reel} setReel={setReel} />
      <WhoCanSeeReel sheetRef={whoCanSeeRef as any} reel={reel} setReel={setReel} />
      <AddLocationSheet
        sheetRef={addLocationRef as any}
        setLocation={setLocation}
        location={location}
        activeLocation={reel.location}
        onLocationSave={locationData => {
          setReel({
            ...reel,
            location: locationData
          });
        }}
      />
      {isVisibleNotice && (
        <NoticeTimeHide
          isOpen={isVisibleNotice}
          setIsOpen={() => setIsVisibleNotice(false)}
          text='Saved to draft'
        />
      )}
    </View>
  ) : (
    <ChangeCoverReel
      setIsEditCover={setIsEditCover}
      renderReelContent={renderReelContent}
      thumbnails={thumbnails}
      reel={reel}
      isVideo={isVideo}
      setReel={setReel}
    />
  );
}

export default PublishingReel;