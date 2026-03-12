import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigation, CommonActions } from '@react-navigation/native';

import {
  View,
  TouchableOpacity,
  Text,
  PanResponder,
  Animated as AnimatedRN,
  ActivityIndicator
} from 'react-native';
import { Camera, useCameraDevices } from 'react-native-vision-camera';
import { launchImageLibrary } from 'react-native-image-picker';
import * as DocumentPicker from '@react-native-documents/picker';
import RNFS from 'react-native-fs';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
} from 'react-native-reanimated';
import FastImage from 'react-native-fast-image';
import { Circle } from 'react-native-svg';
import UploadProgressModal from 'components/modals/upload-progress';
import IconButton from 'components/icon-button';
import EditStory from '../edit-story';
import PreviewStory from 'components/preview-story';
import useUser from 'store/user';
import useFeedStories from 'services/stories/get-feed-stories';
import { addStory } from 'services/stories/add-story';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import uploadMedia from 'services/upload/uploadMedia';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import { IS_IOS } from 'lib/constants/platform';
import { getFileNameWithType, getImageFormat } from 'lib/utils/split-link';
import useCompression from 'hooks/useCompression';
import type { LocationDataResponse } from 'types/form/adv-form';
import FlashIcon from 'assets/svgs/flash-reels.svg';
import NotFlashIcon from 'assets/svgs/not-flash-reels.svg';
import CloseIcon from 'assets/svgs/close-reels.svg';
import GridIcon from 'assets/svgs/grid.svg';
import ActiveGridIcon from 'assets/svgs/active-grid.svg';
import GalleryIcon from 'assets/svgs/gallery-story.svg';
import SwitchCameraIcon from 'assets/svgs/switch-camera-reels.svg';
import TrackPlayer from 'react-native-track-player';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cssInterop } from 'nativewind';
import { EnergeticMusicItem } from 'services/music/stories/energetic-music';

const AnimatedView = cssInterop(AnimatedRN.View, {
  classNname: 'style'
});
export interface RecordStoryData {
  uri: string;
  height: number;
  width: number;
  duration: number;

  id: string;
  fileName: string;
  fileSize: number;
  type: string;
}
export interface UploadStoryData {
  uri: string;
  isRawPhoto: boolean;
  height: number;
  orientation: string;
  width: number;
  id: string;
  duration?: number;
  story_id?: string;
  fileName: string;
  fileSize: number;
  type: string;
}
export interface StoriesContentData {
  created: string;
  content: RecordStoryData | UploadStoryData;
  text:
  | {
    text: string;
    x: number;
    y: number;
  }[]
  | null;
  type: 'upload' | 'record';
  totalLikes?: number;
  totalComments?: number;
  isLiked?: boolean;
  location?: null | {
    name: string;
    city: string;
    state: string;
    country: string;
    latitude: number;
    longitude: number;
  };
  allow_comments?: boolean;
}
export interface StoriesData {
  id: string;
  content: StoriesContentData[];
  date: Date;
  file: {
    id: string;
    uri: string;
    height: number;
    width: number;
    fileName: string;
    fileSize: number;
    type: string;
  } | null;
  totalLikes?: number;
  totalComments?: number;
  isLiked?: boolean;
  location?: null | {
    name: string;
    city: string;
    state: string;
    country: string;
    latitude: number;
    longitude: number;
  };
  allow_comments?: boolean;
  story_music?: {
    id: number;
    music_url: string;
    created: string;
    status: string;
  }
}
export interface StoryMusic {
  id: string;
  fileCopyUri: string;
  fileSize: number;
  fileName: string;
  type: string;
  uri: string;
  height: number;
  width: number;
  musicInfo: EnergeticMusicItem,
}

const MAX_RECORDING_TIME = 60000;

const formatRecordingTime = (milliseconds: number): string => {
  const limitedTime = Math.min(milliseconds, MAX_RECORDING_TIME);
  const totalSeconds = Math.floor(limitedTime / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};
// const zoomLevels = [1, 2, 3];

function AddStoryScreen({
  route,
  navigation: navigationProp
}: {
  route: { params?: { storyId?: string; storiesUser?: StoriesData; reel?: any; step?: number; postData?: { mediaUrls: string[]; description: string; postLink: string } } };
  navigation?: any;
}) {
  const { showSuccess, showError } = useAppToast();
  const navigation = useNavigation();
  const { storyId } = route.params || { storyId: undefined };
  const { storiesUser } = route.params || { storiesUser: undefined };
  const { postData } = route.params || { postData: undefined };
  const { reel } = route.params || { reel: undefined };
  // If postData or reel exists, skip camera and go directly to PreviewStory (step 2)
  const currentStep = (postData || reel) ? 2 : ((route.params as any)?.step || 1);
  const AnimatedCircle = Animated.createAnimatedComponent(Circle);
  const cameraRef = useRef<Camera>(null);
  const devices = useCameraDevices();
  const [cameraPosition, setCameraPosition] = useState<'front' | 'back'>(
    'back'
  );
  const device = devices?.find(d => d.position === cameraPosition);
  const [isRecording, setIsRecording] = useState(false);
  const [stories, setStories] = useState<StoriesData>();
  const storiesRef = useRef<StoriesData | undefined>(stories);

  // Wrapper to update both state and ref for stories
  const setStoriesWithRef = useCallback((value: React.SetStateAction<StoriesData | undefined>) => {
    setStories(prev => {
      const newValue = typeof value === 'function' ? value(prev) : value;
      storiesRef.current = newValue;
      return newValue;
    });
  }, []);

  const progress = useSharedValue(0);
  // const navigation = useNavigation();
  const [flashOn, setFlashOn] = useState(false);
  const [zoom, setZoom] = useState(1);
  let pressTimeout: NodeJS.Timeout;
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState('Uploading...');
  const uploadedImageIdsRef = useRef<number[]>([]);
  const [location, setLocation] = useState<LocationDataResponse | null>(null);
  const user = useUser(state => state.user);
  const [music, setMusic] = useState<StoryMusic | null>(null);
  const musicRef = useRef<StoryMusic | null>(null);
  // Wrapper to update both state and ref synchronously
  const setMusicWithRef = useCallback((value: StoryMusic | null) => {
    musicRef.current = value;
    setMusic(value);
  }, []);
  const { refetch } = useFeedStories();
  const queryClient = useQueryClient();
  const [allowComments, setAllowComments] = useState(true);
  const [cameraReady, setCameraReady] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [recording, setRecording] = useState(false);
  const [activeType, setActiveType] = useState<'PHOTO' | 'VIDEO'>('VIDEO');
  const [recordingTime, setRecordingTime] = useState(0);
  const recordingInterval = useRef<NodeJS.Timeout | null>(null);
  // const [isPlaying, setIsPlaying] = useState(false); // Removed as per edit hint
  const [storyPrivacy, setStoryPrivacy] = useState<{
    view_privacy?: string;
    reply_privacy?: string;
    repost_privacy?: string;
    share_privacy?: string;
    save_to_device?: boolean;
  } | null>({});

  console.log('Stroy Privacy-------->', storyPrivacy)

  // Use compression hook
  const {
    isCompressing,
    compressionProgress,
    compressionStatus,
    compressMedia,
    compressMultipleMedia
  } = useCompression();

  useEffect(() => {
    if (currentStep !== undefined) {
      setStep(currentStep);
    }
  }, [currentStep]);
  // Debug: Track music state changes
  useEffect(() => {
    console.log('🎵 Music state changed:', {
      hasMusic: !!music,
      uri: music?.uri,
      fileCopyUri: music?.fileCopyUri,
      fileName: music?.fileName,
      fileSize: music?.fileSize,
      type: music?.type,
      refValue: musicRef.current
    });
  }, [music]);

  useEffect(() => {
    if (storiesUser) {
      // Take the first story only
      setStoriesWithRef(storiesUser);
    } else if (postData && postData.mediaUrls.length > 0) {
      // Create a minimal stories object for post data
      // This allows PreviewStory to render even without actual story content
      // Process ALL media URLs, not just the first one

      const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv', '.wmv', '.m4v'];
      const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];

      // Create content items for each media URL
      const contentItems = postData.mediaUrls.map((mediaUrl) => {
        const urlWithoutParams = mediaUrl.split('?')[0].split('#')[0];

        // Check if URL ends with image extension - if yes, it's definitely an image, not video
        const isImageExtension = imageExtensions.some(ext => urlWithoutParams.toLowerCase().endsWith(ext));
        const isVideoExtension = videoExtensions.some(ext => urlWithoutParams.toLowerCase().endsWith(ext));

        // If URL has image extension, it's definitely an image (even if post has video, this is thumbnail)
        // Only treat as video if URL explicitly has video extension
        const isVideo = isVideoExtension && !isImageExtension;

        // Determine MIME type and other properties
        const mimeType = isVideo ? 'video/mp4' : 'image/jpeg';
        const fileName = getFileNameWithType(mediaUrl) || `post-media.${isVideo ? 'mp4' : 'jpg'}`;

        return {
          created: new Date().toISOString(),
          content: {
            id: generateUniqueId(),
            uri: mediaUrl,
            isRawPhoto: !isVideo, // false for video, true for image
            height: 0,
            orientation: 'portrait',
            width: 0,
            fileName: fileName,
            fileSize: 1, // Minimum file size (API requires >= 1)
            type: mimeType
          },
          text: null,
          type: 'upload' as const,
          allow_comments: true
        };
      });

      const dummyStories: StoriesData = {
        id: generateUniqueId(),
        content: contentItems,
        date: new Date(),
        file: null,
        allow_comments: true
      };
      setStoriesWithRef(dummyStories);
    } else if (reel && reel.reel_images && reel.reel_images.length > 0) {
      const firstReelImage = reel.reel_images[0];
      const mediaUrl = firstReelImage?.images?.image_url;

      if (mediaUrl) {
        // Detect media type from URL
        const urlWithoutParams = mediaUrl.split('?')[0].split('#')[0];
        const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv', '.wmv'];
        const isVideo = videoExtensions.some(ext => urlWithoutParams.toLowerCase().endsWith(ext));

        // Determine MIME type and other properties
        const mimeType = isVideo ? 'video/mp4' : 'image/jpeg';
        const fileName = getFileNameWithType(mediaUrl) || `reel-media.${isVideo ? 'mp4' : 'jpg'}`;

        const dummyStories: StoriesData = {
          id: generateUniqueId(),
          content: [{
            created: new Date().toISOString(),
            content: {
              id: generateUniqueId(),
              uri: mediaUrl,
              isRawPhoto: !isVideo, // false for video, true for image
              height: 0,
              orientation: 'portrait',
              width: 0,
              fileName: fileName,
              fileSize: 1, // Minimum file size (API requires >= 1)
              type: mimeType
            },
            text: null,
            type: 'upload',
            allow_comments: reel.allow_comments ?? true
          }],
          date: new Date(),
          file: null,
          allow_comments: reel.allow_comments ?? true
        };
        setStoriesWithRef(dummyStories);
      }
    }
  }, [storiesUser, postData, reel]);

  const toUpperCase = (value: unknown): string => {
    return (value == null ? '' : String(value)).toUpperCase();
  };

  const privacyToAPI = {
    everyone: "EVERYONE",
    followers: "FOLLOWERS",
    close: "CLOSE_FRIENDS",
    selected: "SELECTED_FRIENDS",
    nobody: "NOBODY",
  } as const;

  type PrivacyKey = keyof typeof privacyToAPI;

  const mapPrivacyToAPI = (input: any): string => {
    console.log('input-----', input, 'type:', typeof input);

    // Handle all nullish values: null, undefined
    if (input == null) {
      console.log('Input is null/undefined, returning EVERYONE');
      return "EVERYONE";
    }

    // Handle empty object: {}
    if (typeof input === 'object' && Object.keys(input).length === 0) {
      console.log('Input is empty object, returning EVERYONE');
      return "EVERYONE";
    }

    // Handle non-string types (numbers, booleans, arrays, functions, etc.)
    if (typeof input !== 'string') {
      console.log('Input is non-string type:', typeof input, 'returning EVERYONE');
      return "EVERYONE";
    }

    // Handle empty string
    const trimmed = input.trim();
    if (trimmed === "") {
      console.log('Input is empty string, returning EVERYONE');
      return "EVERYONE";
    }

    const normalized = trimmed.toLowerCase();
    console.log('Normalized input:', normalized);

    // Check if the normalized value is a valid key in privacyToAPI
    if (normalized in privacyToAPI) {
      const result = privacyToAPI[normalized as PrivacyKey];
      console.log('Found matching privacy:', result);
      return result;
    }

    console.log('No matching privacy found, defaulting to EVERYONE');
    return "EVERYONE";
  };

  const createStory = useCallback(async () => {
    // Clear previous upload IDs to prevent cumulative errors
    uploadedImageIdsRef.current = [];

    // Use refs to get latest values (avoids stale closures)
    const currentStories = storiesRef.current;
    const currentMusic = musicRef.current;

    console.log('🎬 createStory called - State Check:', {
      hasStories: !!currentStories,
      storiesCount: currentStories?.content?.length || 0,
      hasMusic: !!currentMusic,
      musicUri: currentMusic?.uri,
      fullMusic: currentMusic
    });
    try {
      setIsLoading(true);
      const uploadImage = async (
        image: {
          uri: string;
          fileName: string;
          fileSize: number;
          type: string;
          height: number;
          width: number;
        },
        texts: { text: string; x: number; y: number }[] | null,
        onProgress?: (progress: number) => void
      ) => {
        const isVideo = image.type?.toLowerCase().startsWith('video/');

        // ✅ If ph:// URI, copy to temp file first for upload
        let uploadUri = image.uri;
        let actualFileSize = image.fileSize;
        console.log('🔍 Upload Image - Original URI:', image.uri);
        console.log('🔍 Is Video:', isVideo);
        console.log('🔍 Original file size:', image.fileSize);

        if (image.uri.startsWith('ph://')) {
          console.log('📹 Detected ph:// URI - Copying asset to temp for upload...');
          try {
            const extension = isVideo ? 'mp4' : 'jpg';
            const destPath = `${RNFS.TemporaryDirectoryPath}upload_${Date.now()}.${extension}`;
            console.log('📹 Destination path:', destPath);
            console.log('📹 Image dimensions:', image.width, 'x', image.height);

            // For videos, first copy then check if compression needed
            if (isVideo) {
              await RNFS.copyAssetsVideoIOS(image.uri, destPath);
              console.log('✅ Video copied using copyAssetsVideoIOS');

              // Check file size after copy
              const stat = await RNFS.stat(destPath);
              const copiedSize = stat.size;
              console.log('📊 Copied file size:', copiedSize, `(${(copiedSize / 1024 / 1024).toFixed(2)}MB)`);

              // If file is larger than 100MB, we need to compress it
              const MAX_SIZE_BYTES = 100 * 1024 * 1024; // 100MB
              if (copiedSize > MAX_SIZE_BYTES) {
                console.log('⚠️ File too large for backend, compressing...');

                // Compress the video
                const compressResult = await compressMedia({
                  uri: destPath,
                  fileName: image.fileName,
                  fileSize: copiedSize,
                  type: 'video/mp4',
                  height: image.height,
                  width: image.width
                }, { mediaType: 'story', thresholdMB: 100 }); // 100MB threshold

                if (compressResult && compressResult.uri) {
                  uploadUri = compressResult.uri;
                  actualFileSize = compressResult.compressedSize || copiedSize;
                  console.log('✅ Video compressed:', `${(copiedSize / 1024 / 1024).toFixed(2)}MB -> ${(actualFileSize / 1024 / 1024).toFixed(2)}MB`);
                } else {
                  uploadUri = destPath;
                  actualFileSize = copiedSize;
                  console.log('⚠️ Compression failed or not needed, using original');
                }
              } else {
                uploadUri = destPath;
                actualFileSize = copiedSize;
                console.log('✅ File size acceptable, no compression needed');
              }
            } else {
              await RNFS.copyAssetsFileIOS(image.uri, destPath, 0, 0);
              console.log('✅ Image copied using copyAssetsFileIOS');

              const stat = await RNFS.stat(destPath);
              actualFileSize = stat.size;
              uploadUri = destPath;
            }

            // Verify file was copied
            const exists = await RNFS.exists(uploadUri);
            console.log('✅ File exists after copy:', exists);

            if (exists) {
              console.log('✅ Final file size:', actualFileSize);
              console.log('✅ Size difference:', `${(image.fileSize / 1024 / 1024).toFixed(2)}MB -> ${(actualFileSize / 1024 / 1024).toFixed(2)}MB`);

              // Additional check: file should not be empty
              if (actualFileSize === 0) {
                throw new Error('Copied file is empty (0 bytes)');
              }
            } else {
              throw new Error('File was not created after copy operation');
            }

            console.log('✅ Asset ready for upload:', uploadUri);
          } catch (error) {
            console.error('❌ Failed to process ph:// file:', error);
            console.error('❌ Error details:', JSON.stringify(error, null, 2));
            throw error;
          }
        } else {
          console.log('✅ Using original URI (not ph://):', uploadUri);
        }

        console.log('📤 Final upload URI:', uploadUri);
        console.log('📤 Final file size:', actualFileSize);

        const contentFile = {
          uri: uploadUri.startsWith('/') ? `file://${uploadUri}` : uploadUri,
          fileName: image.fileName,
          fileSize: actualFileSize, // ✅ Use actual file size
          type: isVideo ? 'video/mp4' : image.type === 'image' ? "image/png" : image.type,
          height: image.height,
          width: image.width
        };

        console.log('📤 Content file prepared:', contentFile);
        // Format texts for upload
        let formattedTexts: any[] = [];
        if (texts) {
          formattedTexts = texts.map(textItem => ({
            text: textItem.text,
            x_align:
              typeof textItem.x === 'number'
                ? parseFloat(textItem.x.toFixed(1))
                : (textItem as any).x_align,
            y_align:
              typeof textItem.y === 'number'
                ? parseFloat(textItem.y.toFixed(1))
                : (textItem as any).y_align
          }));
        }
        // Use uploadMedia service with S3 pre-signed URLs
        const response = await uploadMedia(
          contentFile,
          'stories',
          false,
          {
            filters: {},
            texts: formattedTexts
          },
          {
            onProgress: (progress: number) => {
              onProgress?.(progress);
            }
          }
        );
        if (response?.id) {
          uploadedImageIdsRef.current.push(response.id);
        }
      };

      if (currentStories && currentStories?.content.length > 0) {
        const totalStories = currentStories.content.length;
        const uploadProgressMap = new Map<number, number>();

        for (let i = 0; i < totalStories; i++) {
          const story = currentStories.content[i];
          if (!story) continue;
          const isVideo = story.content?.type?.includes("video");
          const mediaType = isVideo ? "video" : "image";
          setUploadMessage(
            `Uploading ${mediaType} story ${i + 1} of ${totalStories}...`
          );
          try {
            if (story.content) {
              await uploadImage(story.content as any, story.text, (p: number) => {
                uploadProgressMap.set(i, p);
                let totalProgress = 0;
                uploadProgressMap.forEach((val) => {
                  totalProgress += val;
                });
                const overallProgress = totalProgress / totalStories;
                setUploadProgress(overallProgress);
              });
            }
          } catch (error) {
            console.error(`Failed to upload story ${i + 1}:`, error);
            setUploadMessage(`Failed to upload ${mediaType} ${i + 1}. Skipping...`);
            // Set 100% for failed one to keep aggregate moving
            uploadProgressMap.set(i, 100);
          }
        }
      }

      if (uploadedImageIdsRef.current.length > 0) {
        const formData = new FormData();
        console.log('storyPrivacy--->', storyPrivacy)
        const storyPrivacyUpper = mapPrivacyToAPI(storyPrivacy);

        const dataToSend = {
          contents: uploadedImageIdsRef.current.map(id => id.toString()),
          location: location
            ? {
              name: location.name,
              city: location.address.city,
              state: location.address.state,
              country: location.address.country,
              latitude: parseFloat(location.lat as string),
              longitude: parseFloat(location.lon as string),
              date: new Date
            }
            : null,
          allow_comments: allowComments,
          use_custom_privacy: true,
          view_privacy: storyPrivacyUpper,
          reply_privacy: storyPrivacyUpper,
          repost_privacy: storyPrivacyUpper,
          share_privacy: storyPrivacyUpper,
          save_to_device: true

        };
        formData.append('data', JSON.stringify(dataToSend));

        // Add music - use ref to get latest value (avoids stale closure)
        console.log('🔍 Music check before publish:', {
          musicExists: !!currentMusic,
          musicUri: currentMusic?.uri,
          fileCopyUri: currentMusic?.fileCopyUri,
          fileName: currentMusic?.fileName,
          fullMusic: currentMusic
        });

        if (currentMusic && (currentMusic.uri || currentMusic.fileCopyUri)) {
          // Use fileCopyUri if available, otherwise use uri
          let musicUri = currentMusic.fileCopyUri || currentMusic.uri;

          console.log('🎵 Processing music file:', {
            originalUri: currentMusic.uri,
            fileCopyUri: currentMusic.fileCopyUri,
            selectedUri: musicUri,
            fileName: currentMusic.fileName
          });

          // If it's a remote URL, download it first
          if (musicUri && (musicUri.startsWith('http://') || musicUri.startsWith('https://'))) {
            try {
              console.log('📥 Downloading remote music file...');
              const fileName = currentMusic.fileName || `music_${Date.now()}.mp3`;
              const downloadDest = `${RNFS.TemporaryDirectoryPath}/${fileName}`;
              const downloadResult = await RNFS.downloadFile({
                fromUrl: musicUri,
                toFile: downloadDest
              }).promise;

              if (downloadResult.statusCode === 200) {
                musicUri = downloadDest;
                console.log('✅ Music downloaded successfully to:', musicUri);
              } else {
                console.error('❌ Download failed with status:', downloadResult.statusCode);
              }
            } catch (e) {
              console.error('❌ Failed to download music:', e);
            }
          }

          // Ensure proper file:// prefix for local files
          if (musicUri && !musicUri.startsWith('file://') && !musicUri.startsWith('http')) {
            musicUri = musicUri.startsWith('/') ? `file://${musicUri}` : `file://${musicUri}`;
          }

          const musicFile = {
            uri: musicUri,
            fileName: currentMusic.fileName || 'music.mp3',
            fileSize: currentMusic.fileSize || 0,
            type: currentMusic.type || 'audio/mpeg',
            height: currentMusic.height || 1080,
            width: currentMusic.width || 1920
          };

          const musicWithName = {
            ...musicFile,
            name: musicFile.fileName
          };

          formData.append('music_file', musicWithName);
          console.log('✅ Music file appended to formData:', {
            uri: musicWithName.uri,
            fileName: musicWithName.fileName,
            fileSize: musicWithName.fileSize,
            type: musicWithName.type
          });
        } else {
          console.warn('⚠️ Music not added - check:', {
            hasMusic: !!currentMusic,
            hasUri: !!(currentMusic?.uri),
            hasFileCopyUri: !!(currentMusic?.fileCopyUri)
          });
        }
        console.log('FormData prepared for addStory:', formData);
        const response = await addStory(formData);
        if (response.data.success) {
          // Immediately invalidate and refetch story queries
          queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedStories] });
          queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getStories] });
          queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getCurrentStories] });

          // Force refetch ALL queries (even if backgrounded) immediately
          await queryClient.refetchQueries({ queryKey: [QUERY_KEYS.feedStories], type: 'all' });
          await queryClient.refetchQueries({ queryKey: [QUERY_KEYS.getStories], type: 'all' });
          await queryClient.refetchQueries({ queryKey: [QUERY_KEYS.getCurrentStories], type: 'all' });

          // Wait for refetch to complete and ensure data is ready
          const refetchResult = await refetch();
          // Small delay to ensure data is processed and cached
          await new Promise(resolve => setTimeout(resolve, 300));
          // Reset stack so back never returns to add-story/publish screens
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [
                {
                  name: 'BottomTabs',
                  params: { screen: 'HomeStack', params: { screen: 'Home' } }
                }
              ]
            })
          );
        }
      } else {
        showError(`The story should include a content`);
        return;
      }
      showSuccess('The story is successfully created');
    } catch (error) {
      console.log('Create Story Error:', error);
      showError('Failed to create the story');
    } finally {
      setIsLoading(false);
    }
  }, [location, allowComments, storyPrivacy, navigation, refetch, setIsLoading]);
  useEffect(() => {
    async function fetchStory() { }
    if (storyId) {
      fetchStory();
    }
  }, [storyId]);

  useEffect(() => {
    TrackPlayer.setupPlayer();
    return () => {
      TrackPlayer.reset();
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCameraReady(true);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  // useEffect(() => {

  //   async function playMusic() {
  //     await TrackPlayer.reset();
  //     if (music?.uri) {
  //       await TrackPlayer.add({
  //         id: music.id,
  //         url: music.uri,
  //         title: 'Story Music',
  //         artist: ''
  //       });
  //       await TrackPlayer.play();
  //       setIsPlaying(true);
  //     } else {
  //       setIsPlaying(false);
  //     }
  //   }
  //   playMusic();
  //   return () => {
  //     TrackPlayer.stop();
  //     setIsPlaying(false);
  //   };
  // }, [music]); // Removed as per edit hint

  // useTrackPlayerEvents([Event.PlaybackQueueEnded], async event => {
  //   if (event.type === Event.PlaybackQueueEnded && music?.uri) {
  //     await TrackPlayer.seekTo(0);
  //     await TrackPlayer.play();
  //   }
  // }); // Removed as per edit hint

  // function handlePauseMusic() { // Removed as per edit hint
  //   setIsPlaying(false);
  //   TrackPlayer.getState().then(state => {
  //     if (state === State.Playing) {
  //       TrackPlayer.pause();
  //     }
  //   });
  // }

  // function handlePlayMusic() { // Removed as per edit hint
  //   setIsPlaying(true);
  //   TrackPlayer.getState().then(state => {
  //     if (state !== State.Playing) {
  //       TrackPlayer.play();
  //     }
  //   });
  // }

  const animatedProps = useAnimatedProps(() => {
    const strokeDashoffset = 2 * Math.PI * 75 * (1 - progress.value);
    return {
      strokeDashoffset
    };
  });


  const requestPermissions = async () => {
    const cameraPermission = await Camera.requestCameraPermission();
    const microphonePermission = await Camera.requestMicrophonePermission();

    if (cameraPermission === 'denied' || microphonePermission === 'denied') {
      showError('Camera or Microphone permission not granted.');
    }
  };

  // Helper function to handle media selection from launchImageLibrary (iOS)
  async function handleGalleryMediaSelection(selectedMedia: any, skipNavigate: boolean = false) {
    const isVideo = selectedMedia.type?.startsWith('video');
    const isImage = selectedMedia.type?.startsWith('image');

    // Get file size
    let fileSize = selectedMedia.fileSize ?? 0;
    if (fileSize === 0 && selectedMedia.uri) {
      try {
        const filePath = selectedMedia.uri.startsWith('file://')
          ? selectedMedia.uri.replace('file://', '')
          : selectedMedia.uri;
        const fileStats = await RNFS.stat(filePath);
        fileSize = fileStats.size;
      } catch (error) {
        console.error('Failed to get file size:', error);
      }
    }

    const fileSizeMB = fileSize / (1024 * 1024);
    const duration = (selectedMedia.duration ?? 0) / 1000;

    // Validate image
    if (isImage && fileSizeMB > 30) {
      showError('Maximum photo size — 30MB');
      return;
    }

    // Validate video
    if (isVideo) {
      const fileExtension = selectedMedia.fileName?.split('.').pop()?.toLowerCase() ?? '';
      const allowedVideoExtensions = ['mp4', 'mov', 'mkv', 'avi'];
      if (!allowedVideoExtensions.includes(fileExtension)) {
        showError('Unsupported video format. Allowed: MP4, MOV, MKV, AVI');
        return;
      }
      if (fileSizeMB > 4096) {
        showError('Maximum video size — 4GB');
        return;
      }
      if (duration > 60) {
        showError('Maximum video duration — 60 seconds');
        return;
      }
    }

    try {
      // Compress the media
      const compressedMedia = await compressMedia({
        uri: selectedMedia.uri ?? '',
        fileName: selectedMedia.fileName ?? '',
        fileSize: fileSize,
        type: selectedMedia.type ?? '',
        width: selectedMedia.width ?? 0,
        height: selectedMedia.height ?? 0,
        duration: isVideo ? duration : undefined
      }, {
        thresholdMB: isVideo ? 50 : 3,
        mediaType: 'story'
      });

      const newContent: StoriesContentData = {
        created: new Date().toISOString(),
        content: {
          id: generateUniqueId(),
          uri: compressedMedia.uri,
          isRawPhoto: isImage,
          height: compressedMedia.height ?? selectedMedia.height ?? 0,
          orientation: 'portrait',
          width: compressedMedia.width ?? selectedMedia.width ?? 0,
          fileSize: compressedMedia.compressedSize,
          fileName: compressedMedia.fileName,
          type: compressedMedia.type,
          duration: isVideo ? duration : 0
        },
        text: null,
        type: 'upload',
        allow_comments: true
      };

      const newStory: StoriesData = {
        id: Date.now().toString(),
        content: [newContent],
        date: new Date(),
        file: null
      };

      setStoriesWithRef((prevStories: StoriesData | undefined) => {
        if (prevStories) {
          return {
            ...prevStories,
            content: [...prevStories.content, newContent] as StoriesContentData[]
          };
        } else {
          return newStory;
        }
      });

      if (!skipNavigate) {
        setStep(2);
      }
    } catch (error) {
      console.error('Media compression error:', error);
      showError('Failed to process media');
    }
  }

  async function openGallery() {
    // On iOS, use launchImageLibrary which shows camera/gallery options
    if (IS_IOS) {
      try {
        const result = await launchImageLibrary({
          mediaType: 'mixed',
          selectionLimit: 0,
          videoQuality: 'high',
          presentationStyle: 'fullScreen'
        });

        if (result.didCancel) {
          return;
        }

        if (result.assets && result.assets.length > 0) {
          for (let i = 0; i < result.assets.length; i++) {
            const selectedMedia = result.assets[i];
            // Only navigate on the last item
            const isLast = i === result.assets.length - 1;
            await handleGalleryMediaSelection(selectedMedia, !isLast);
          }
        }
      } catch (error) {
        console.error('Error opening gallery via launchImageLibrary:', error);
        showError('Failed to open gallery.');
      }
      return;
    }

    // Android: Keep existing DocumentPicker logic
    try {
      // Use DocumentPicker to reliably obtain readable file paths on Android/iOS
      const picked = await DocumentPicker.pick({
        type: [DocumentPicker.types.images, DocumentPicker.types.video],
        allowMultiSelection: true,
        copyTo: 'documentDirectory'
      });

      const pickedArray = Array.isArray(picked) ? picked : [picked];
      if (pickedArray.length === 0) return;

      // Validate picked items similar to previous validation
      const allowedImageTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/gif',
        'image/webp'
      ];

      const validPicked = pickedArray.filter(asset => {
        const a: any = asset;
        const isImage = (a.type ?? '').startsWith('image');
        const isVideo = (a.type ?? '').startsWith('video');
        const fileSizeMB = (a.size ?? 0) / (1024 * 1024);
        const duration = a.duration ?? 0;

        if (isImage) {
          if (!allowedImageTypes.includes(asset.type ?? '')) {
            showError(`Unsupported image type: ${asset.type}`);
            return false;
          }
          if (fileSizeMB > 30) {
            showError('Maximum photo size — 30MB');
            return false;
          }
        }

        if (isVideo) {
          const fileExtension = asset.name?.split('.').pop()?.toLowerCase() ?? '';
          const allowedVideoExtensions = ['mp4', 'mov', 'mkv', 'avi'];
          if (!allowedVideoExtensions.includes(fileExtension)) {
            showError(`Unsupported video format: .${fileExtension.toUpperCase()}`);
            return false;
          }
          if (fileSizeMB > 4096) {
            showError('Maximum video size — 4GB');
            return false;
          }
          if (duration > 60) {
            showError('Maximum video duration — 60 seconds');
            return false;
          }
        }

        return true;
      });

      if (validPicked.length === 0) return;

      // Create local copies to ensure we have file:// paths for upload
      const filesToCopy = validPicked.map(item => ({ uri: (item as any).uri, fileName: (item as any).name ?? `file_${Date.now()}` }));
      let localCopies: any[] = [];
      try {
        localCopies = await DocumentPicker.keepLocalCopy({ files: filesToCopy as any, destination: 'documentDirectory' });
      } catch (keepErr) {
        console.warn('AddStory -> keepLocalCopy failed, falling back to picked URIs', keepErr);
        localCopies = [];
      }

      const mediaFiles = (localCopies && localCopies.length > 0 ? localCopies : validPicked).map((localOrPicked: any, index: number) => {
        // localCopies items usually contain sourceUri/localUri; picked items contain uri/name etc.
        const pickedItem = validPicked[index] as any;
        const uri = (localOrPicked && (localOrPicked.sourceUri || localOrPicked.localUri)) || pickedItem?.uri || '';
        const fileName = pickedItem?.name || localOrPicked?.fileName || `file_${Date.now()}`;
        return {
          uri,
          fileName,
          fileSize: pickedItem?.size ?? 0,
          type: pickedItem?.type ?? '',
          width: pickedItem?.width ?? 0,
          height: pickedItem?.height ?? 0,
          duration: pickedItem?.duration ?? 0
        };
      });

      const compressedMediaFiles = await compressMultipleMedia(mediaFiles, {
        thresholdMB: 3,
        mediaType: 'story',
        showProgress: false
      });

      const newContents = compressedMediaFiles.map((compressedMedia, index) => {
        // Get original duration from mediaFiles before compression
        const originalMedia = mediaFiles[index];
        const videoDuration = originalMedia?.duration || compressedMedia.duration || 0;

        console.log('📹 Creating story content:', {
          index,
          originalDuration: originalMedia?.duration,
          compressedDuration: compressedMedia.duration,
          finalDuration: videoDuration,
          isVideo: compressedMedia.type.startsWith('video')
        });

        return {
          content: {
            id: generateUniqueId(),
            uri: compressedMedia.uri,
            isRawPhoto: compressedMedia.type.startsWith('image'),
            height: compressedMedia.height || 0,
            orientation: 'portrait',
            width: compressedMedia.width || 0,
            duration: videoDuration,
            fileName: compressedMedia.fileName,
            fileSize: compressedMedia.compressedSize,
            type: compressedMedia.type
          },
          text: null,
          type: 'upload'
        };
      });

      setStoriesWithRef((prevStories: StoriesData | undefined) => {
        if (prevStories) {
          return {
            ...prevStories,
            content: [
              ...prevStories.content,
              ...newContents
            ] as StoriesContentData[]
          };
        } else {
          return {
            id: generateUniqueId(),
            content: newContents as StoriesContentData[],
            date: new Date(),
            file: null
          };
        }
      });

      setStep(2);
    } catch (error) {
      const e: any = error;
      if (e?.code === 'DOCUMENT_PICKER_CANCELED' || (e?.message && e.message.toLowerCase().includes('cancel'))) {
        // user cancelled
        return;
      }
      console.error('Error opening gallery via DocumentPicker:', error);
      showError('Failed to open gallery.');
    }
  }

  async function takePhoto() {
    if (!cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takePhoto({
        flash: flashOn ? 'on' : 'off'
      });

      console.log('📸 Photo captured, starting compression...');

      // Compress the photo using hook
      const compressedPhoto = await compressMedia({
        uri: photo.path,
        fileName: getFileNameWithType(photo.path),
        fileSize: 1,
        type: `image/${getImageFormat(photo.path)}`,
        width: photo.width,
        height: photo.height
      }, {
        thresholdMB: 3,
        mediaType: 'story',
        showProgress: false
      });

      const newContent: StoriesContentData = {
        created: new Date().toISOString(),
        content: {
          id: generateUniqueId(),
          uri: compressedPhoto.uri,
          isRawPhoto: true,
          height: compressedPhoto.height || photo.height,
          orientation: 'portrait',
          width: compressedPhoto.width || photo.width,
          fileSize: compressedPhoto.compressedSize,
          fileName: compressedPhoto.fileName,
          type: compressedPhoto.type
        },
        text: null,
        type: 'record',
        allow_comments: true
      };

      const newStory: StoriesData = {
        id: Date.now().toString(),
        content: [newContent],
        date: new Date(),
        file: music
      };

      setStoriesWithRef(prevStories => {
        if (prevStories) {
          return {
            ...prevStories,
            content: [...prevStories.content, newContent]
          };
        } else {
          return newStory;
        }
      });

      setStep(2);
    } catch (error) {
      console.error('Photo capture error:', error);
      showError('Failed to capture photo');
    }
  }

  const startRecording = async () => {
    if (!cameraRef.current || !cameraReady) return;

    try {
      setIsRecording(true);
      setRecording(true);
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

      await cameraRef.current.startRecording({
        onRecordingFinished: async (video: { path: string }) => {
          try {
            console.log('🎥 Video recorded, starting compression...');

            // Compress the video using hook
            const compressedVideo = await compressMedia({
              uri: video.path,
              fileName: getFileNameWithType(video.path),
              fileSize: 1, // Will be calculated by compression service
              type: `video/${getImageFormat(video.path)}`,
              width: 1920,
              height: 1080,
              duration: MAX_RECORDING_TIME / 1000
            }, {
              thresholdMB: 3,
              mediaType: 'story',
              showProgress: false
            });

            const newContent: StoriesContentData = {
              created: new Date().toISOString(),
              content: {
                id: generateUniqueId(),
                uri: compressedVideo.uri,
                height: compressedVideo.height || 1080,
                width: compressedVideo.width || 1920,
                duration: MAX_RECORDING_TIME / 1000,
                fileSize: compressedVideo.compressedSize,
                fileName: compressedVideo.fileName,
                type: compressedVideo.type
              },
              text: null,
              type: 'record'
            };

            const newStory: StoriesData = {
              id: Date.now().toString(),
              content: [newContent],
              date: new Date(),
              file: null
            };

            setStoriesWithRef(prevStories => {
              if (prevStories) {
                return {
                  ...prevStories,
                  content: [...prevStories.content, newContent]
                };
              } else {
                return newStory;
              }
            });

            setIsRecording(false);
            setRecording(false);
            if (recordingInterval.current) {
              clearInterval(recordingInterval.current);
              recordingInterval.current = null;
            }
            recordingStartTime.current = null;
            progress.value = withTiming(0, { duration: 300 });
            setStep(2);
          } catch (error) {
            console.error('Video compression error:', error);
            showError('Failed to process video');
            setIsRecording(false);
            setRecording(false);
            if (recordingInterval.current) {
              clearInterval(recordingInterval.current);
              recordingInterval.current = null;
            }
            recordingStartTime.current = null;
            progress.value = withTiming(0, { duration: 300 });
          }
        },
        onRecordingError: (error: Error) => {
          console.error('Recording error:', error);
          setIsRecording(false);
          setRecording(false);
          if (recordingInterval.current) {
            clearInterval(recordingInterval.current);
            recordingInterval.current = null;
          }
          recordingStartTime.current = null;
          progress.value = withTiming(0, { duration: 300 });
        }
      });
    } catch (error) {
      console.error('Start recording error:', error);
      setIsRecording(false);
      setRecording(false);
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
        recordingInterval.current = null;
      }
      recordingStartTime.current = null;
    }
  };

  const stopRecording = async () => {
    if (!cameraRef.current || !isRecording) return;

    try {
      setIsRecording(false);
      setRecording(false);
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
        recordingInterval.current = null;
      }
      recordingStartTime.current = null;
      await cameraRef.current.stopRecording();
      progress.value = withTiming(0, { duration: 300 });
    } catch (error: any) {
      console.error('Stop recording error:', error);
      setIsRecording(false);
      setRecording(false);
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
        recordingInterval.current = null;
      }
      recordingStartTime.current = null;
      progress.value = withTiming(0, { duration: 300 });
    }
  };

  const handleRecordPress = async () => {
    if (!cameraRef.current || !cameraReady) return;

    if (isRecording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  };


  const renderItem = useCallback((item: StoriesContentData) => {
    if (!item || !item.content || !item.content.uri) return null;

    const pan = new AnimatedRN.ValueXY();

    const panResponder = PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dy) > 5,
      onPanResponderMove: (_, gesture) => {
        if (gesture.dy < 0) {
          AnimatedRN.event([null, { dy: pan.y }], { useNativeDriver: false })(
            _,
            gesture
          );
        }
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy < -50) {
          handleRemoveStory(item.content.uri);
        } else {
          AnimatedRN.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false
          }).start();
        }
      }
    });

    const uri = item.content.uri.startsWith('/')
      ? `file://${item.content.uri}`
      : item.content.uri;

    return (
      <AnimatedRN.View
        key={item.content.uri}
        style={{ transform: [{ translateY: pan.y }] }}
        {...panResponder.panHandlers}
        className='w-[60px] h-[100px] mr-4 rounded-xl '>
        <TouchableOpacity onPress={() => setStep(3)}>
          <FastImage
            className='w-full h-full rounded-xl'
            source={{
              uri,
              priority: FastImage.priority.normal
            }}
            resizeMode={FastImage.resizeMode.cover}
          />
        </TouchableOpacity>
      </AnimatedRN.View>
    );
  }, []);

  function handleRemoveStory(uri: string) {
    setStoriesWithRef((prev: StoriesData | undefined) => {
      if (prev) {
        const updatedStories = prev.content.filter(
          (story: StoriesContentData) => story.content.uri !== uri
        );
        return {
          ...prev,
          content: updatedStories,
          id: prev.id || generateUniqueId()
        } as StoriesData;
      } else {
        return {
          content: [],
          id: generateUniqueId(),
          date: new Date(),
          file: null
        } as StoriesData;
      }
    });
  }

  function toggleAllowComments() {
    setAllowComments(!allowComments);
  }

  useEffect(() => {
    requestPermissions();
  }, []);

  // Removed duplicate stopRecording call - animation callback already handles it
  // useEffect(() => {
  //   if (isRecording) {
  //     const timeout = setTimeout(() => {
  //       stopRecording();
  //       setStep(2);
  //     }, MAX_RECORDING_TIME);
  //     return () => clearTimeout(timeout);
  //   }
  // }, [isRecording, stopRecording]);

  const handleBack = useCallback(() => {
    console.log('handleClose>>>>>>>>>>>>>');
    if (navigationProp) {
      navigationProp.goBack();
    } else {
      navigation.goBack();
    }
  }, [navigation, navigationProp]);
  function handleClose() {
    // handlePauseMusic(); // Removed as per edit hint
    setStep(3);
  }
  const recordingStartTime = useRef<number | null>(null);

  return (
    <>
      <UploadProgressModal
        isVisible={isLoading}
        progress={uploadProgress}
        message={uploadMessage}
      />
      {step === 1 && (
        <SafeAreaView className="flex-1 bg-black-10" edges={['top', 'bottom']}>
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
                    console.log('[AddStory] Camera initialized');
                    setCameraReady(true);
                  }}
                  onError={(error) => {
                    console.error('[AddStory] Camera error:', error);
                  }}
                />
              ) : (
                <View className='absolute top-0 left-0 right-0 bottom-0 items-center justify-center bg-black'>
                  <ActivityIndicator size='large' color='#FFFFFF' />
                </View>
              )}

              <View className='absolute top-[16px] left-0 flex-row items-center justify-between px-[17px] z-10 w-full'>
                <IconButton onPress={handleBack}>
                  <CloseIcon width={30} height={30} />
                </IconButton>
                {cameraPosition === 'back' && (
                  <IconButton onPress={() => setFlashOn(!flashOn)}>
                    {flashOn ? <FlashIcon /> : <NotFlashIcon />}
                  </IconButton>
                )}
                <IconButton onPress={() => setShowGrid(!showGrid)}>
                  {showGrid ? <ActiveGridIcon /> : <GridIcon />}
                </IconButton>
              </View>

              {showGrid && (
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
            </View>
          </View>
        </SafeAreaView>

      )}
      {step === 2 && (stories || reel) && (
        <PreviewStory
          key={stories?.id || reel?.reel_id}
          stories={stories as StoriesData}
          setStories={setStoriesWithRef as any}
          onLikePress={() => { }}
          onDeletePress={(index) => {
            setStoriesWithRef((prev: any) => {
              if (!prev || !prev.content) return prev;
              const updatedContent = prev.content.filter((_: any, i: number) => i !== index);
              if (updatedContent.length === 0) {
                setTimeout(() => {
                  handleBack();
                }, 400);
                return undefined;
              }
              return {
                ...prev,
                content: updatedContent
              };
            });
          }}
          handleClose={handleClose}
          handleBack={handleBack}
          createStory={createStory}
          user={user}
          music={music}
          setMusic={setMusicWithRef}
          previewLocation={location}
          storyPrivacy={storyPrivacy}
          setStoryPrivacy={setStoryPrivacy}
          postData={postData}
          refetchStories={refetch}
        />
      )}
      {step === 3 && (
        <EditStory
          handleBack={handleBack}
          stories={stories as StoriesData}
          setStories={setStoriesWithRef as any}
          setStep={setStep}
          createStory={createStory}
          location={location}
          setLocation={setLocation}
          music={music}
          setMusic={setMusicWithRef}
          allowComments={allowComments}
          toggleAllowComments={toggleAllowComments}
          reel={route?.params?.reel}
        />
      )}
    </>
  );
}

export default AddStoryScreen;

