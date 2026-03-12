import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  PermissionsAndroid,
  Permission,
  TextInput,
  Image,
  StyleSheet,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';
import {
  CameraOptions,
  launchCamera,
  launchImageLibrary
} from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from '@react-native-documents/picker';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useNavigation } from '@react-navigation/native';

import UploadProgressModal from 'components/modals/upload-progress';
import ArrowDownIcon from 'assets/svgs/arrow-down.svg';
import GallerySelector, { MediaItem } from 'components/gallery-selector';
import ReanimatedCarousel from 'react-native-reanimated-carousel';
import { RenderGrid } from 'components/profile-posts/render-grid';
import MediaEditor from 'components/media-editor';
import CameraCapture from 'components/camera-capture';
import PopoverMenuModal from 'components/popover-menu-modal';

import { LocationDataResponse } from 'types/form/adv-form';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { fetchLocationData } from 'services/location';
import { requestCameraPermission } from 'lib/utils/camera';
import { IS_ANDROID } from 'lib/constants/platform';
import { bytesToKB } from 'lib/utils/bytes-to-kb';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import useCompression from 'hooks/useCompression';
import useUser from 'store/user';

import GalleryIcon from 'assets/svgs/gallery.svg';
import CloseIcon from 'assets/svgs/close.svg';
import AttachIcon from 'assets/svgs/attachment.svg';
import FileAttachIcon from 'assets/svgs/fileAttachIcon.svg';
import GridIcon from 'assets/svgs/grid.svg';
import FreeContentIcon from 'assets/svgs/freeContectIcon.svg'
import PaidContentIcon from 'assets/svgs/paidContentIcon.svg';
import SuccessIcon from 'assets/svgs/success-reels.svg';
import NoticeModal from 'components/NoticeModal';
import CancelPollReel from 'components/cancel-poll-reel';
import { RootStackScreenProps } from 'types/navigation';

export interface MediaFile {
  id: string;

  uri: string;
  fileName?: string;
  fileSize?: number;
  height: number;
  width: number;
  type?: string;
  duration?: number;

  brightness?: number;
  contrast?: number;
  saturation?: number;
  sharpness?: number;
  blur?: number;
  rotation?: number;
  shadow?: number;
  colorHue?: number;
}

export interface PostFileData {
  id: string;
  uri: string;
  fileName: string;
  fileSize: number;
  width: number;
  height: number;
  type: string;
}

interface FreeContentData {
  descr: string;
  hashtags: string[];
  allowComments: boolean;
  media: MediaFile[];
  file: PostFileData[];
  display_mode: 'grid' | 'carousel';
}

export interface PaidContentData {
  descr: string;
  media: MediaFile[];
  price: number;
  file: PostFileData[];
  display_mode: 'grid' | 'carousel';
}

const fileMargin = 12;
const screenHorizontalPadding = 20;
const width = Dimensions.get('screen').width;
const fileWidth = (width - screenHorizontalPadding * 2 - fileMargin) / 2;
const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;


function AddPostScreen({ route }: RootStackScreenProps<'AddPost'>) {
  const { showSuccess, showError } = useAppToast();
  const [activePlan, setActivePlan] = useState<'free' | 'paid'>('free');
  const [isFilters, setIsFilters] = useState(false);
  const [freeContent, setFreeContent] = useState<FreeContentData>({
    descr: '',
    hashtags: [],
    allowComments: true,
    media: [],
    file: [],
    display_mode: 'grid'
  });
  const [paidContent, setPaidContent] = useState<PaidContentData>({
    descr: '',
    media: [],
    price: 0,
    file: [],
    display_mode: 'grid'
  });
  const [location, setLocation] = useState<LocationDataResponse | null>(null);
  const [activePhoto, setActivePhoto] = useState<MediaFile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState('Uploading...');
  const uploadedImageIdsRef = useRef<number[]>([]);

  // Use compression hook
  const {
    isCompressing,
    compressionProgress,
    compressionStatus,
    compressMedia,
    compressMultipleMedia
  } = useCompression();
  const navigation = useNavigation();
  const ref = useRef<BottomSheetModal>(null);
  const setUser = useUser(state => state.setUser);
  const user = useUser(state => state.user);
  const locationParams = (route?.params as any)?.location;

  // New state for the new design
  const [isGalleryVisible, setIsGalleryVisible] = useState(false);
  const [isMediaEditorVisible, setIsMediaEditorVisible] = useState(false);
  const [isCameraVisible, setIsCameraVisible] = useState(false);
  const [gallerySelectedItems, setGallerySelectedItems] = useState<MediaItem[]>([]);
  const [selectedMediaItem, setSelectedMediaItem] = useState<MediaItem | null>(null);
  const [postDescription, setPostDescription] = useState('');
  const [isContentTypeDropdownVisible, setIsContentTypeDropdownVisible] = useState(false);
  const [selectedContentType, setSelectedContentType] = useState<'free' | 'paid'>('free');
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const [typeNotice, setTypeNotice] = useState<'delete' | 'hide' | 'discard' | null>(null);
  const isPaidSelected = selectedContentType === 'paid';

  // ✅ Fixed Next button logic:
  // Enabled if has media OR files OR description (for both free & paid)
  const isNextDisabled = useMemo(() => {
    if (isLoading) return true;

    if (isPaidSelected) {
      // For paid: enable if there is at least ONE of:
      // - media item
      // - file attachment
      // - description text
      return !(
        paidContent.media.length > 0 ||
        paidContent.file.length > 0 ||
        paidContent.descr.trim().length > 0
      );
    } else {
      // For free: enable if there is at least ONE of:
      // - media item
      // - file attachment
      // - description text
      return !(
        freeContent.media.length > 0 ||
        freeContent.file.length > 0 ||
        freeContent.descr.trim().length > 0
      );
    }
  }, [
    isLoading,
    isPaidSelected,
    paidContent.media.length,
    paidContent.file.length,
    paidContent.descr,
    freeContent.media.length,
    freeContent.file.length,
    freeContent.descr,
  ]);

  // ✅ Compute directly without useMemo for instant updates
  const activeDescription = isPaidSelected ? paidContent.descr : freeContent.descr;

  // ✅ Check if there's any text (including spaces) to hide placeholder immediately
  const hasDescription = (activeDescription?.length ?? 0) > 0;

  useEffect(() => {
    if (locationParams) {
      const fetchLocation = async () => {
        const data = await fetchLocationData(
          locationParams.latitude,
          locationParams.longitude
        );
        console.log('data', JSON.stringify(data, null, 2));
        setLocation(data);
      };
      fetchLocation();
    }
  }, [locationParams]);

  const handleChangeDescr = useCallback((newValue: string, isFree: boolean) => {
    if (newValue.length > 2200) return;

    if (isFree) {
      setFreeContent(prevContent => ({
        ...prevContent,
        descr: newValue
      }));
    } else {
      setPaidContent(prevContent => ({
        ...prevContent,
        descr: newValue
      }));
    }
  }, []);

  const handleAddHashtagToList = useCallback((value: string) => {
    setFreeContent(prevContent => ({
      ...prevContent,
      hashtags: [...prevContent.hashtags, value]
    }));
  }, []);

  const removeHashtagByIndex = useCallback((index: number) => {
    setFreeContent(prevContent => {
      const updatedHashtags = prevContent.hashtags.filter(
        (_, idx) => idx !== index
      );
      return { ...prevContent, hashtags: updatedHashtags };
    });
  }, []);

  const toggleAllowComments = useCallback(() => {
    setFreeContent(prevState => ({
      ...prevState,
      allowComments: !prevState.allowComments
    }));
  }, []);

  const toggleViewImage = useCallback((mode: 'grid' | 'carousel') => {
    setFreeContent(prevState => ({
      ...prevState,
      display_mode: mode
    }));
  }, []);
  // function handlePickImages(isFree: boolean) {
  //   launchImageLibrary(
  //     {
  //       mediaType: 'photo',
  //       selectionLimit: 0
  //     },
  //     response => {
  //       if (response.didCancel) {
  //         console.log('User cancelled image picker');
  //       } else if (response.errorCode) {
  //         console.error('Image picker error: ', response.errorMessage);
  //       } else {
  //         const selectedFiles = response.assets
  //           ? response.assets.map(asset => ({
  //               id: generateUniqueId(),
  //               uri: asset.uri,
  //               fileName: asset.fileName,
  //               fileSize: asset.fileSize,
  //               type: asset.type,
  //               width: asset.width,
  //               height: asset.height,
  //               brightness: 1,
  //               contrast: 1,
  //               saturation: 1,
  //               sharpness: 0,
  //               rotation: 0,
  //               colorHue: 0
  //             }))
  //           : [];

  //         if (isFree) {
  //           if (freeContent.media.length + freeContent.file.length + 1 <= 10) {
  //             setFreeContent(prevContent => ({
  //               ...prevContent,
  //               media: [...prevContent.media, ...(selectedFiles as MediaFile[])]
  //             }));
  //           } else {
  //             showError(
  //               'You have already selected the maximum amount of media in free content'
  //             );
  //           }
  //         } else {
  //           if (paidContent.media.length + paidContent.file.length + 1 <= 10) {
  //             setPaidContent(prevContent => ({
  //               ...prevContent,
  //               media: [...prevContent.media, ...(selectedFiles as MediaFile[])]
  //             }));
  //           } else {
  //             showError(
  //               'You have already selected the maximum amount of media in paid content'
  //             );
  //           }
  //         }
  //       }
  //     }
  //   );
  // }

  const handlePickImages = useCallback((isFree: boolean) => {
    launchImageLibrary(
      {
        mediaType: 'mixed',
        selectionLimit: 0
      },
      async response => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          console.error('Image picker error: ', response.errorMessage);
        } else {
          // Process each selected media with compression using hook
          const mediaFiles = (response.assets || []).map(asset => ({
            uri: asset.uri ?? '',
            fileName: asset.fileName ?? '',
            fileSize: asset.fileSize ?? 0,
            type: asset.type ?? '',
            width: asset.width,
            height: asset.height,
            duration: asset.duration
          }));

          const compressedMediaFiles = await compressMultipleMedia(mediaFiles, {
            thresholdMB: 2,
            mediaType: 'post',
            showProgress: false
          });

          let selectedFiles = compressedMediaFiles.map(compressedMedia => ({
            id: generateUniqueId(),
            uri: compressedMedia.uri,
            fileName: compressedMedia.fileName,
            fileSize: compressedMedia.compressedSize,
            type: compressedMedia.type,
            width: compressedMedia.width,
            height: compressedMedia.height,
            duration: compressedMedia.duration,
            brightness: 1,
            contrast: 1,
            saturation: 1,
            sharpness: 0,
            rotation: 0,
            colorHue: 0
          }));

          const MAX_VIDEO_SIZE_MB = 200;
          const MAX_VIDEO_DURATION_SEC = 5 * 60;
          const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024;

          const invalidVideos = selectedFiles.filter(
            file =>
              file.type?.startsWith('video') &&
              ((file.fileSize && file.fileSize > MAX_VIDEO_SIZE_BYTES) ||
                (file.duration && file.duration > MAX_VIDEO_DURATION_SEC))
          );

          if (invalidVideos.length > 0) {
            showError(
              `Some videos exceed the 200MB size or 5-minute duration limit and were not added.`
            );
            selectedFiles = selectedFiles.filter(
              file =>
                !(
                  file.type?.startsWith('video') &&
                  ((file.fileSize && file.fileSize > MAX_VIDEO_SIZE_BYTES) ||
                    (file.duration && file.duration > MAX_VIDEO_DURATION_SEC))
                )
            );
          }

          if (selectedFiles.length === 0) return;

          if (isFree) {
            if (
              freeContent.media.length +
              freeContent.file.length +
              selectedFiles.length <=
              10
            ) {
              setFreeContent(prevContent => ({
                ...prevContent,
                media: [...prevContent.media, ...(selectedFiles as MediaFile[])]
              }));
            } else {
              showError(
                'You have already selected the maximum amount of media in free content'
              );
            }
          } else {
            if (
              paidContent.media.length +
              paidContent.file.length +
              selectedFiles.length <=
              10
            ) {
              setPaidContent(prevContent => ({
                ...prevContent,
                media: [...prevContent.media, ...(selectedFiles as MediaFile[])]
              }));
            } else {
              showError(
                'You have already selected the maximum amount of media in paid content'
              );
            }
          }
        }
      }
    );
  }, [freeContent.media.length, freeContent.file.length, paidContent.media.length, paidContent.file.length, compressMultipleMedia]);

  const handleChangePrice = useCallback((newValue: string) => {
    const numericValue = parseFloat(newValue.replace(/[^0-9.]/g, ''));
    if (!isNaN(numericValue)) {
      setPaidContent(prevContent => ({
        ...prevContent,
        price: numericValue
      }));
    } else {
      setPaidContent(prevContent => ({
        ...prevContent,
        price: 0
      }));
    }
  }, []);

  const handlePlusOrMinus = useCallback((operation: '+' | '-') => {
    setPaidContent(prevContent => ({
      ...prevContent,
      price:
        operation === '+'
          ? prevContent.price + 5
          : operation === '-' && prevContent.price > 0
            ? prevContent.price - 5
            : prevContent.price
    }));
  }, []);

  const handlePhotoCLick = useCallback((value: MediaFile) => {
    if (value) {
      if (value.id === activePhoto?.id) {
        setActivePhoto(null);
      } else {
        setActivePhoto(value);
      }
    }
  }, [activePhoto?.id]);

  const handlePickFiles = useCallback(async (isFree: boolean) => {
    try {
      // Show all backend-supported MIME types in the Files picker:
      // Images, Videos, Documents, and Audio (where backend allows).
      const response = await DocumentPicker.pick({
        type: [
          // Images
          'image/jpeg',
          'image/jpg',
          'image/png',
          'image/webp',
          // Videos
          'video/mp4',
          'video/quicktime',        // .mov
          'video/x-msvideo',        // .avi
          'video/x-matroska',       // .mkv
          // Documents (posts resource)
          'application/pdf',
          'application/vnd.ms-powerpoint', // .ppt
          'application/vnd.ms-excel',      // .xls
          'application/msword',            // .doc
          // Audio (backend says only for musics, but user explicitly wants to pick them)
          // 'audio/mpeg',   // mp3
          // 'audio/wav',
        ],
        allowMultiSelection: true,
      });

      const SUPPORTED_MIME_TYPES = new Set<string>([
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'video/mp4',
        'video/quicktime',
        'video/x-msvideo',
        'video/x-matroska',
        'application/pdf',
        'application/vnd.ms-powerpoint',
        'application/vnd.ms-excel',
        'application/msword',
        // 'audio/mpeg',
        // 'audio/wav',
      ]);

      const filtered = response.filter(file =>
        SUPPORTED_MIME_TYPES.has(file.type || '')
      );

      if (filtered.length === 0) {
        return;
      }

      const oversizedFile = filtered.find(
        file => file.size && file.size > MAX_FILE_SIZE_BYTES
      );
      if (oversizedFile) {
        showError(`File "${oversizedFile.name}" exceeds the 10MB limit`);
        return;
      }

      const fileData = filtered.map(
        (file: DocumentPicker.DocumentPickerResponse) => ({
          id: file.name || generateUniqueId(),
          fileSize: file.size,
          fileName: file.name,
          type: file.type,
          uri: file.uri,
          height: 0,
          width: 0,
        })
      );

      const additionalCount = fileData.length;
      const isUnderLimit =
        (isFree
          ? freeContent.media.length + freeContent.file.length + additionalCount
          : paidContent.media.length + paidContent.file.length + additionalCount) <= 10;

      if (!isUnderLimit) {
        showError(
          `You have already selected the maximum amount of media in ${isFree ? 'free' : 'paid'
          } content`
        );
        return;
      }

      if (isFree) {
        setFreeContent(prevContent => ({
          ...prevContent,
          file: [...(prevContent.file ?? []), ...(fileData as PostFileData[])]
        }));
      } else {
        setPaidContent(prevContent => ({
          ...prevContent,
          file: [...(prevContent.file ?? []), ...(fileData as PostFileData[])]
        }));
      }
    } catch (err) {
      // @react-native-documents/picker does not expose isCancel helper;
      // just log and ignore user cancellation.
      console.error('File picker error: ', err);
    }
  }, [freeContent.media.length, freeContent.file.length, paidContent.media.length, paidContent.file.length]);

  const updatePhoto = useCallback((updatedPhoto: MediaFile) => {
    setFreeContent(prev => {
      if (prev.media.some(item => item.id === updatedPhoto.id)) {
        return {
          ...prev,
          media: prev.media.map(item =>
            item.id === updatedPhoto.id ? updatedPhoto : item
          )
        };
      }
      return prev;
    });

    setPaidContent(prev => {
      if (prev.media.some(item => item.id === updatedPhoto.id)) {
        return {
          ...prev,
          media: prev.media.map(item =>
            item.id === updatedPhoto.id ? updatedPhoto : item
          )
        };
      }
      return prev;
    });

    setActivePhoto(updatedPhoto);
    setIsFilters(false);
  }, []);

  const addLocationToPost = useCallback(async (latitude: number, longitude: number) => {
    try {
      const data = await fetchLocationData(latitude, longitude);
      console.log(
        'data sdjhciufshvidfhbvifhbvivbefihb',
        JSON.stringify(data, null, 2)
      );
      setLocation(data);

      navigation.goBack();

      showSuccess('Location added successfully');
    } catch (error) {
      showError('Failed to fetch location data');
    }
  }, [navigation]);

  const handleOpenSheet = useCallback(async () => {
    let hasPermission = false;

    if (IS_ANDROID) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION as Permission
      );

      hasPermission = granted === PermissionsAndroid.RESULTS.GRANTED;
    } else {
      hasPermission = true;
    }

    if (!hasPermission) {
      showError('Location permission not granted.');
      return;
    }

    navigation.navigate('AddLocation', {
      handleSaveLocation: addLocationToPost,
      location: location,
      screen: 'AddPost'
    });
  }, [navigation, location, addLocationToPost]);

  const createPost = useCallback(async () => {
    // Navigate to PostPublishing screen instead of directly creating the post
    const contentSource = isPaidSelected ? paidContent : freeContent;

    const mappedMedia = contentSource.media.map(media => ({
      id: media.id,
      uri: media.uri,
      mediaType: media.type?.startsWith('video') ? 'video' : 'photo',
      width: media.width,
      height: media.height,
      fileName: media.fileName,
      fileSize: media.fileSize,
      duration: media.duration,
      type: media.type
    }));

    const postPublishingData: any = {
      media: mappedMedia,
      description: contentSource.descr,
      hashtags: isPaidSelected ? [] : freeContent.hashtags,
      allowComments: isPaidSelected ? false : freeContent.allowComments,
      privacy: 'EVERYONE' as const,
      publishingTime: 'NOW' as const,
      taggedPeople: [],
      poll: undefined,
      // Pass attached files to PostPublishing so they can be uploaded & shown in preview
      files: isPaidSelected ? paidContent.file : freeContent.file,
    };

    if (isPaidSelected) {
      postPublishingData.isPaid = true;
      postPublishingData.price = paidContent.price;
      postPublishingData.asset = 'ALEM';
      postPublishingData.teaser = '';
    }

    navigation.navigate('PostPublishing', postPublishingData);
    return; // Exit early to prevent the old logic from running
  }, [isPaidSelected, paidContent, freeContent, navigation]);

  // if (activePlan === 'paid' && paidContent.price === 0) {
  //   showError('Price for paid content is not specified');
  // } else {
  //   if (
  //     (freeContent.descr && freeContent.descr.trim() !== '') ||
  //     freeContent.media.length > 0
  //   ) {
  //     try {
  //       setIsLoading(true);
  //       const postData: AddPostSendData = {
  //         is_paid: paidContent.price > 0,
  //         images: uploadedImageIdsRef.current,
  //         allow_comments: freeContent.allowComments,
  //         display_mode: freeContent.display_mode
  //       };

  //       if (freeContent.descr) {
  //         postData.caption = freeContent.descr;
  //       } else {
  //         postData.caption = '';
  //       }

  //       if (freeContent.hashtags?.length > 0) {
  //         postData.hashtags = freeContent.hashtags;
  //       }

  //       if (location?.display_name && location?.lat && location?.lon) {
  //         postData.location = {
  //           name: location.display_name || '',
  //           city: location.address?.city || '',
  //           state: location.address?.state || '',
  //           country: location.address?.country || '',
  //           latitude: parseFloat(location.lat) || 0,
  //           longitude: parseFloat(location.lon) || 0
  //         };
  //       }

  //       if (paidContent.price > 0) {
  //         postData.price = paidContent.price;
  //         postData.asset = 'ALEM';
  //       }

  //       if (paidContent.descr) {
  //         postData.paid_caption = paidContent.descr;
  //       }

  //       if (freeContent.display_mode === 'carousel') {
  //         // Handle multiple images
  //         if (freeContent.media.length > 0) {
  //           const uploadedImageIds = [];
  //           const totalImages = freeContent.media.length;

  //           for (let i = 0; i < freeContent.media.length; i++) {
  //             const image = freeContent.media[i];
  //             setUploadMessage(`Uploading image ${i + 1} of ${totalImages}...`);

  //             const imageResponse = await uploadMedia(
  //               image,
  //               'posts',
  //               false,
  //               {},
  //               {
  //                 onProgress: (progress: number) => {
  //                   // Calculate overall progress across all images
  //                   const overallProgress = ((i / totalImages) * 100) + (progress / totalImages);
  //                   setUploadProgress(overallProgress);
  //                 }
  //               }
  //             );

  //             console.log('Image Response Id:', imageResponse);
  //             if (imageResponse?.id) {
  //               uploadedImageIds.push(imageResponse.id);
  //             }
  //           }

  //           postData.images = uploadedImageIds;
  //         }
  //       } else {
  //         // Handle single image (using same loop but stop after first)
  //         if (freeContent.media.length > 0) {
  //           const uploadedImageIds = [];
  //           setUploadMessage('Uploading image...');

  //           for (const image of freeContent.media) {
  //             const imageResponse = await uploadMedia(image, 'posts', false, {}, {
  //               onProgress: (progress) => {
  //                 setUploadProgress(progress);
  //               }
  //             });

  //             console.log('Single Image Response Id:', imageResponse);
  //             if (imageResponse?.id) {
  //               uploadedImageIds.push(imageResponse.id);
  //             }
  //             break; // ✅ Stop after uploading the first image
  //           }

  //           postData.images = uploadedImageIds;
  //         }
  //       }

  //       if (paidContent.display_mode === 'carousel') {
  //         // Handle multiple paid images
  //         if (paidContent.media.length > 0) {
  //           const uploadedImageIds = [];
  //           const totalImages = paidContent.media.length;

  //           for (let i = 0; i < paidContent.media.length; i++) {
  //             const image = paidContent.media[i];
  //             setUploadMessage(`Uploading paid image ${i + 1} of ${totalImages}...`);

  //             const imageResponse = await uploadMedia(
  //               image,
  //               'posts',
  //               true,
  //               {
  //                 price: paidContent.price,
  //                 asset: 'ALEM'
  //               },
  //               {
  //                 onProgress: (progress: number) => {
  //                   const overallProgress = ((i / totalImages) * 100) + (progress / totalImages);
  //                   setUploadProgress(overallProgress);
  //                 }
  //               }
  //             );

  //             console.log('Paid Image Response Id:', imageResponse);
  //             if (imageResponse?.id) {
  //               uploadedImageIds.push(imageResponse.id);
  //             }
  //           }

  //           postData.images = uploadedImageIds;
  //         }
  //       } else {
  //         // Handle single paid image
  //         if (paidContent.media.length > 0) {
  //           const uploadedImageIds = [];
  //           setUploadMessage('Uploading paid image...');

  //           for (const image of paidContent.media) {
  //             const imageResponse = await uploadMedia(
  //               image,
  //               'posts',
  //               true,
  //               {
  //                 price: paidContent.price,
  //                 asset: 'ALEM'
  //               },
  //               {
  //                 onProgress: (progress: number) => {
  //                   setUploadProgress(progress);
  //                 }
  //               }
  //             );

  //             console.log('Paid Single Image Response Id:', imageResponse);
  //             if (imageResponse?.id) {
  //               uploadedImageIds.push(imageResponse.id);
  //             }
  //             break; // ✅ Stop after uploading the first image
  //           }

  //           postData.images = uploadedImageIds;
  //         }
  //       }

  //       if (freeContent.file.length > 0) {
  //         setUploadMessage('Uploading file...');
  //         for (const file of freeContent.file) {
  //           const fileResponse = await uploadMedia(
  //             file,
  //             'posts',
  //             false,
  //             {},
  //             {
  //               onProgress: (progress: number) => {
  //                 setUploadProgress(progress);
  //               }
  //             }
  //           );
  //           postData.images = fileResponse?.id ? [fileResponse?.id] : [];
  //         }
  //       }

  //       if (paidContent.file.length > 0) {
  //         setUploadMessage('Uploading paid file...');
  //         for (const file of paidContent.file) {
  //           const fileResponse = await uploadMedia(
  //             file,
  //             'posts',
  //             true,
  //             {
  //               price: paidContent.price,
  //               asset: 'ALEM'
  //             },
  //             {
  //               onProgress: (progress: number) => {
  //                 setUploadProgress(progress);
  //               }
  //             }
  //           );
  //           postData.images = fileResponse?.id ? [fileResponse?.id] : [];
  //         }
  //       }

  //       console.log('postData______: ' + JSON.stringify(postData, null, 2));
  //       const response = await addPost(postData as AddPostSendData);

  //       if (response.data.success) {
  //         navigation.goBack();

  //         if (user) {
  //           setUser({
  //             ...user,
  //             total_posts: user.total_posts + 1
  //           });
  //         }
  //       }

  //       showSuccess('The post is successfully creating');
  //     } catch (error) {
  //       console.log('error: ' + JSON.stringify(error, null, 2));
  //     } finally {
  //       setIsLoading(false);
  //     }
  //   } else {
  //     showError('The post should contain a description or picture');
  //   }
  // }

  const handleChooseCamera = useCallback(
    async (type: 'photo' | 'video', isFree: boolean) => {
      if (IS_ANDROID) {
        await requestCameraPermission();
      }

      try {
        const options = {
          mediaType: type === 'photo' ? 'photo' : 'video',
          presentationStyle: 'fullScreen'
        };

        const result = await launchCamera(options as CameraOptions);

        const allowedImageTypes = [
          'image/jpeg',
          'image/jpg',
          'image/png',
          'image/gif',
          'image/webp'
        ];

        // Process camera capture with compression using hook
        const mediaFiles = result?.assets?.map(asset => {
          const isImage = asset.type?.startsWith('image');
          const isVideo = asset.type?.startsWith('video');
          const fileSizeMB = (asset.fileSize ?? 0) / (1024 * 1024);
          const duration = asset.duration ?? 0;

          if (isImage) {
            if (!allowedImageTypes.includes(asset.type ?? '')) {
              showError(
                'Unsupported image type. Allowed: JPG, PNG, GIF, WEBP'
              );
              return null;
            }
            if (fileSizeMB > 30) {
              showError('Maximum photo size — 30MB');
              return null;
            }
          }

          if (isVideo) {
            if (fileSizeMB > 4096) {
              showError('Maximum video size — 4GB');
              return null;
            }
            if (duration > 60) {
              showError('Maximum video duration — 60 seconds');
              return null;
            }
          }

          return {
            uri: asset.uri ?? '',
            fileName: asset.fileName ?? '',
            fileSize: asset.fileSize ?? 0,
            type: asset.type ?? '',
            width: asset.width,
            height: asset.height,
            duration: asset.duration
          };
        }).filter(Boolean) || [];

        const validMediaFiles = mediaFiles.filter(file => file !== null);
        const compressedMediaFiles = await compressMultipleMedia(validMediaFiles, {
          thresholdMB: 2,
          mediaType: 'post',
          showProgress: false
        });

        const selectedFiles = compressedMediaFiles.map(compressedMedia => ({
          id: generateUniqueId(),
          uri: compressedMedia.uri,
          fileName: compressedMedia.fileName,
          fileSize: compressedMedia.compressedSize,
          type: compressedMedia.type,
          width: compressedMedia.width,
          height: compressedMedia.height,
          brightness: 1,
          contrast: 1,
          saturation: 1,
          sharpness: 0,
          rotation: 0,
          colorHue: 0
        }));

        if (selectedFiles.length > 0) {
          if (isFree) {
            setFreeContent(prevContent => ({
              ...prevContent,
              media: [...prevContent.media, ...(selectedFiles as MediaFile[])]
            }));
          } else {
            setPaidContent(prevContent => ({
              ...prevContent,
              media: [...prevContent.media, ...(selectedFiles as MediaFile[])]
            }));
          }
        } else {
          if (!result.didCancel) {
            showError(
              type === 'photo'
                ? 'This photo cannot be selected'
                : 'This video cannot be selected'
            );
          }
        }

        if (result.errorCode) {
          showError('Camera cannot be used on this device');
        }
      } catch (err) {
        console.warn(err);
      }
    },
    [compressMultipleMedia]
  );

  const handleSheetPresent = useCallback(() => {
    ref.current?.present();
  }, []);

  const handleSheetDismiss = useCallback(() => {
    ref.current?.dismiss();
  }, []);

  const handleSheetItemPress = useCallback((type: 'photo' | 'gallery' | 'video') => {
    handleSheetDismiss();

    type === 'gallery' && handlePickImages(activePlan === 'free');
    type === 'photo' && handleChooseCamera('photo', activePlan === 'free');
    type === 'video' && handleChooseCamera('video', activePlan === 'free');
  }, [activePlan, handleSheetDismiss, handlePickImages, handleChooseCamera]);

  const handleRemoveFreeImage = useCallback((id: string) => {
    // Remove from free media shown in summary
    setFreeContent(prevData => ({
      ...prevData,
      media: prevData.media.filter(image => image.id !== id)
    }));

    // Also remove from gallery selection so it doesn't appear pre‑selected next time
    setGallerySelectedItems(prev =>
      prev.filter(item => item.id !== id)
    );

    if (id === activePhoto?.id) {
      setActivePhoto(null);
    }
  }, [activePhoto?.id]);

  const handleRemovePaidImage = useCallback((id: string) => {
    // Remove from paid media shown in summary
    setPaidContent(prevData => ({
      ...prevData,
      media: prevData.media.filter(image => image.id !== id)
    }));

    // Also keep gallery selection in sync
    setGallerySelectedItems(prev =>
      prev.filter(item => item.id !== id)
    );

    if (id === activePhoto?.id) {
      setActivePhoto(null);
    }
  }, [activePhoto?.id]);

  const handleRemoveFiles = useCallback((id: string, isFree: boolean) => {
    if (isFree) {
      setFreeContent(prevData => ({
        ...prevData,
        file: prevData.file.filter(file => file.id !== id)
      }));
    } else {
      setPaidContent(prevData => ({
        ...prevData,
        file: prevData.file.filter(file => file.id !== id)
      }));
    }
  }, []);

  const handleClickPaidContent = useCallback(() => {
    if (!freeContent.allowComments) {
      toggleAllowComments();
    }

    setActivePlan('paid');
  }, [freeContent.allowComments, toggleAllowComments]);

  // function handleUserSelect(user: string) {
  //   setFreeContent(prevContent => ({
  //     ...prevContent,
  //     descr: prevContent.descr.replace(/@\w*$/, `@${user} `)
  //   }));
  // }

  const handleUserSelect = useCallback((user: string) => {
    setFreeContent(prevContent => {
      const currentMentions = [...prevContent.descr.matchAll(/@(\w+)/g)].map(
        match => match[1]
      );
      const uniqueMentions = Array.from(new Set(currentMentions));

      if (uniqueMentions.length >= 21) {
        showError('You can mention up to 20 users only.');
        return prevContent;
      }

      return {
        ...prevContent,
        descr: prevContent.descr.replace(/@\w*$/, `@${user} `)
      };
    });
  }, []);

  // New handlers for the new design
  const handleOpenGallery = useCallback(() => {
    setIsGalleryVisible(true);
  }, []);

  const handleCloseGallery = useCallback(() => {
    setIsGalleryVisible(false);
    setGallerySelectedItems([]);
  }, []);

  const handleGallerySelect = useCallback((selectedItems: MediaItem[]) => {
    // Store selected items for MediaEditor
    setGallerySelectedItems(selectedItems);
    // Don't close gallery yet, let MediaEditor handle the flow
  }, []);

  const handleOpenCamera = useCallback(() => {
    setIsCameraVisible(true);
  }, []);

  const handleCloseCamera = useCallback(() => {
    setIsCameraVisible(false);
  }, []);

  // Camera capture is now handled entirely through GallerySelector
  // This callback is no longer needed but kept for backward compatibility
  const handleCameraCapture = useCallback((uri: string, type: 'photo' | 'video') => {
    // Media from camera will be handled through the GallerySelector -> MediaEditor -> handleSaveEditedMedia flow
    // This prevents duplicate additions
  }, []);

  const handleOpenMediaEditor = useCallback((mediaItem: MediaItem) => {
    // Find the index of the selected media item in gallery selected items
    const index = gallerySelectedItems.findIndex(item => item.id === mediaItem.id);
    setCurrentMediaIndex(index);
    setSelectedMediaItem(mediaItem);
    setIsMediaEditorVisible(true);
  }, [gallerySelectedItems]);

  const handleCloseMediaEditor = useCallback(() => {
    setIsMediaEditorVisible(false);
    setSelectedMediaItem(null);
  }, []);

  const handleSaveEditedMedia = useCallback(async (editedMedia: MediaItem | MediaItem[]) => {
    // Handle both single item and array of items
    const mediaItems = Array.isArray(editedMedia) ? editedMedia : [editedMedia];

    // Ensure all items have proper metadata before adding
    const mediaFiles: MediaFile[] = await Promise.all(
      mediaItems.map(async (item) => {
        // If metadata is missing, try to get it
        let width = item.width || 0;
        let height = item.height || 0;
        let fileSize = item.fileSize || 0;

        // Get file size if missing
        if (fileSize === 0 && item.uri) {
          try {
            const RNFS = require('react-native-fs');
            const filePath = item.uri.replace('file://', '');
            const fileExists = await RNFS.exists(filePath);
            if (!fileExists) {
              console.warn('File does not exist:', filePath);
              fileSize = 0;
            } else {
              const fileStats = await RNFS.stat(filePath);
              fileSize = fileStats.size || 0;
            }
          } catch (error: any) {
            if (error.code = 'ENOENT') {
              console.warn('File Not Found:', item.uri);
              fileSize = 0;
            } else if (error.code === 'EACCES') {
              console.warn('Permission denied:', item.uri);
              fileSize = 0;
            } else {
              console.warn('Failed to get file size for', item.uri, error);
              fileSize = 0;
            }
          }
        }

        // Get image dimensions if missing and it's a photo
        if ((width === 0 || height === 0) && item.mediaType === 'photo' && item.uri) {
          try {
            const dimensions = await new Promise<{ width: number; height: number }>((resolve, reject) => {
              const timeout = setTimeout(() => {
                reject(new Error('Image.getSize timeout'));
              }, 5000);
              Image.getSize(
                item.uri,
                (w, h) => {
                  clearTimeout(timeout);
                  resolve({ width: w, height: h });
                },
                (error) => {
                  clearTimeout(timeout);
                  reject(error);
                }
              );
            });
            width = dimensions.width;
            height = dimensions.height;
          } catch (error) {
            console.warn('Failed to get image dimensions for', item.uri, error);
            // Set defaults
            width = width || 1080;
            height = height || 1920;
          }
        }

        return {
          id: item.id || generateUniqueId(),
          uri: item.uri,
          fileName: item.fileName || `media_${Date.now()}.${item.mediaType === 'photo' ? 'jpg' : 'mp4'}`,
          fileSize: fileSize > 0 ? fileSize : 0,
          width: width > 0 ? width : 1080,
          height: height > 0 ? height : 1920,
          type: item.type || (item.mediaType === 'photo' ? 'image/jpeg' : 'video/mp4'),
          duration: item.duration,
          brightness: 1,
          contrast: 1,
          saturation: 1,
          sharpness: 0,
          rotation: 0,
          colorHue: 0
        };
      })
    );

    // Filter out any items with zero file size (invalid files)
    const validMediaFiles = mediaFiles.filter(file => (file.fileSize || 0) > 0);

    if (validMediaFiles.length === 0) {
      showError('Could not process media. Please try again.');
      return;
    }

    if (selectedContentType === 'paid') {
      setPaidContent(prevContent => {
        const existing = prevContent.media;
        const seen = new Set(
          existing.map(file => `${file.uri}|${file.type}`)
        );
        const uniqueNew = validMediaFiles.filter(file => {
          const key = `${file.uri}|${file.type}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });

        return {
        ...prevContent,
          media: [...existing, ...uniqueNew]
        };
      });
    } else {
      setFreeContent(prevContent => {
        const existing = prevContent.media;
        const seen = new Set(
          existing.map(file => `${file.uri}|${file.type}`)
        );
        const uniqueNew = validMediaFiles.filter(file => {
          const key = `${file.uri}|${file.type}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });

        return {
        ...prevContent,
          media: [...existing, ...uniqueNew]
        };
      });
    }

    // Close both gallery and media editor
    setIsGalleryVisible(false);
    setIsMediaEditorVisible(false);
    setGallerySelectedItems([]);
    setSelectedMediaItem(null);
  }, [selectedContentType]);

  // Content type dropdown handlers
  const handleContentTypeDropdown = useCallback(() => {
    setIsContentTypeDropdownVisible(true);
  }, []);

  const handleCloseContentTypeDropdown = useCallback(() => {
    setIsContentTypeDropdownVisible(false);
  }, []);

  const handleContentTypeSelect = useCallback((type: 'free' | 'paid') => {
    setSelectedContentType(type);
    setActivePlan(type);
    setIsContentTypeDropdownVisible(false);
  }, []);

  const handleEditMediaFromGallery = useCallback((mediaItems: MediaItem[]) => {
    console.log('✅ [ADD_POST] handleEditMediaFromGallery called with', mediaItems.length, 'items');

    if (!mediaItems || mediaItems.length === 0) {
      console.warn('⚠️ [ADD_POST] No media items provided to handleEditMediaFromGallery');
      return;
    }

    // Store the selected items and open MediaEditor
    setGallerySelectedItems(mediaItems);
    setCurrentMediaIndex(0);
    setSelectedMediaItem(mediaItems[0] || null);

    // Close gallery first, then open editor
    setIsGalleryVisible(false);

    // Small delay to ensure gallery closes before editor opens
    setTimeout(() => {
      setIsMediaEditorVisible(true);
      console.log('✅ [ADD_POST] MediaEditor opened');
    }, 100);
  }, []);

  // Hashtag functionality - simple approach
  const handleOpenHashtagModal = useCallback(() => {
    // Insert "#" into the currently active description (free or paid)
    const updater = (current: string) => {
      const needsSpace =
        current.length > 0 &&
        !current.endsWith(' ') &&
        !current.endsWith('\n');
      return needsSpace ? `${current} #` : `${current}#`;
    };

    if (isPaidSelected) {
      setPaidContent(prev => ({
        ...prev,
        descr: updater(prev.descr || '')
      }));
    } else {
      setFreeContent(prev => ({
        ...prev,
        descr: updater(prev.descr || '')
      }));
    }
  }, [isPaidSelected]);


  const handleNextMedia = useCallback(() => {
    if (currentMediaIndex < gallerySelectedItems.length - 1) {
      const nextIndex = currentMediaIndex + 1;
      setCurrentMediaIndex(nextIndex);
      // Update the selected media item to the next one
      const nextMedia = gallerySelectedItems[nextIndex];
      if (nextMedia) {
        setSelectedMediaItem(nextMedia);
      }
    }
  }, [currentMediaIndex, gallerySelectedItems]);

  const handlePreviousMedia = useCallback(() => {
    if (currentMediaIndex > 0) {
      const prevIndex = currentMediaIndex - 1;
      setCurrentMediaIndex(prevIndex);
      // Update the selected media item to the previous one
      const prevMedia = gallerySelectedItems[prevIndex];
      if (prevMedia) {
        setSelectedMediaItem(prevMedia);
      }
    }
  }, [currentMediaIndex, gallerySelectedItems]);

  // Memoize navigation callbacks
  const handleGoBack = useCallback(() => {
    if (!isNextDisabled) {
      setTypeNotice('discard');
      setIsVisibleNotice(true);
    } else {
      navigation.goBack();
    }
  }, [navigation, isNextDisabled]);

  // Memoize carousel navigation handlers
  const handleCarouselPrevious = useCallback(() => {
    setCurrentMediaIndex(Math.max(0, currentMediaIndex - 1));
  }, [currentMediaIndex]);

  const handleCarouselNext = useCallback(() => {
    setCurrentMediaIndex(Math.min(freeContent.media.length - 1, currentMediaIndex + 1));
  }, [currentMediaIndex, freeContent.media.length]);

  // Memoize PopoverMenuModal items
  const contentTypeDropdownItems = useMemo(() => [
    {
      icon: <FreeContentIcon />,
      text: 'Free content',
      textColor: '#FFFFFF',
      onPress: () => handleContentTypeSelect('free'),
      showIndicator: selectedContentType === 'free',
      indicatorColor: selectedContentType === 'free' ? '#4CAF50' : '#717171'
    },
    {
      icon: <PaidContentIcon />,
      text: 'Paid content',
      textColor: '#FFFFFF',
      onPress: () => handleContentTypeSelect('paid'),
      showIndicator: selectedContentType === 'paid',
      indicatorColor: selectedContentType === 'paid' ? '#4CAF50' : '#717171'
    }
  ], [selectedContentType, handleContentTypeSelect]);

  const styles = StyleSheet.create({
    carouselItem: {
      width: width - 32,
      height: 240,
      borderRadius: 16,
      overflow: 'hidden',
      backgroundColor: '#1f2933',
    },
    carouselImage: {
      width: '100%',
      height: '100%',
      borderRadius: 16,
    },
  });

  return (
    <View className='flex-1 bg-dm-primary'>
      <UploadProgressModal
        isVisible={isLoading}
        progress={uploadProgress}
        message={uploadMessage}
      />

      {typeNotice === 'discard' ? (
        <CancelPollReel
          isOpen={isVisibleNotice}
          setIsOpen={() => setIsVisibleNotice(false)}
          handleDelete={() => {
            setIsVisibleNotice(false);
            navigation.goBack();
          }}
          title="Discard changes?"
          descr="If you return, changes will not be saved."
          btnText="Discard"
        />
      ) : (
        <NoticeModal
          isOpen={isVisibleNotice}
          setIsOpen={(open: boolean) => setIsVisibleNotice(open)}
          title={
            typeNotice === 'delete'
              ? 'You are going to delete your story. Are you sure?'
              : 'You are going to hide this story. Are you sure?'
          }
          btnText={typeNotice === 'delete' ? 'DELETE' : 'HIDE'}
          handleBtnClick={() => { }} // Existing ones don't seem used here but keeping for safety
          type='bad'
        />
      )}

      {/* Header */}
      <SafeAreaView className='flex-1' edges={['top', 'left', 'right']}>
        <View className='flex-row items-center justify-between px-4  py-3'>
          <TouchableOpacity onPress={handleGoBack}>
            <CloseIcon width={18} height={18} color="#FFFFFF" />
          </TouchableOpacity>
          <Text className='text-xl relative left-4 font-int-medium font-medium text-white'>
            {selectedContentType === 'free' ? 'New post' : 'New paid post'}
          </Text>
          <TouchableOpacity
            onPress={createPost}
            disabled={isNextDisabled}
            className='px-4 py-2 rounded-lg relative left-3'
            activeOpacity={isNextDisabled ? 1 : 0.7}
          >
            <Text className={`text-base font-normal ${isNextDisabled ? 'text-gray-1-alpha' : 'text-white'}`}>
              Next
            </Text>
          </TouchableOpacity>
        </View>

        {/* Scrollable Content */}
        <ScrollView
          className='flex-1'
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* User Profile Section */}
          <View className='flex-row items-center px-4 py-3'>
            <FastImage
              source={{ uri: user?.profile_photo || 'https://via.placeholder.com/50' }}
              className='w-12 h-12 rounded-full'
              resizeMode={FastImage.resizeMode.cover}
            />
            <View className='ml-3 flex-1'>
              <Text className='text-base font-int-medium font-medium text-white'>
                {user?.nickname || 'User'}
              </Text>
              <TouchableOpacity className='ml-1' onPress={handleContentTypeDropdown}>
                <View className='flex-row items-center mt-1'>
                  <Text className='text-sm font-normal font-int-regular text-gray-20'>
                    {selectedContentType === 'free' ? 'Free content' : 'Paid content'}
                  </Text>
                  <ArrowDownIcon width={14} height={14} color='rgba(255, 255, 255, 0.6)' />
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Dynamic Layout: Images first if available, then text */}
          {isPaidSelected
            ? paidContent.media.length > 0 && (
              <View className='px-4 py-2'>
                <View className='bg-gray-800 rounded-lg p-4'>
                  {(() => {
                    const mediaItems = paidContent.media.slice(0, 5);
                    const topRow = mediaItems.slice(0, 2);
                    const bottomRow = mediaItems.slice(2, 5);

                    return (
                      <View>
                        {/* Top Row - 2 images */}
                        <View className='flex-row justify-between mb-3' style={{ gap: 12 }}>
                          {topRow.map(media => (
                            <TouchableOpacity
                              key={media.id}
                              className='flex-1'
                              style={{ aspectRatio: 1 }}
                            >
                              <View className='relative rounded-2xl overflow-hidden' style={{ width: '100%', height: '100%' }}>
                                {media.type?.startsWith('video') ? (
                                  <Video
                                    source={{ uri: media.uri }}
                                    style={{ width: '100%', height: '100%' }}
                                    resizeMode="cover"
                                    paused={true}
                                    muted={true}
                                  />
                                ) : media.uri?.startsWith('ph://') ? (
                                  <Image
                                    source={{ uri: media.uri }}
                                    className='rounded-2xl'
                                    style={{ width: '100%', height: '100%' }}
                                    resizeMode="cover"
                                  />
                                ) : (
                                  <FastImage
                                    source={{ uri: media.uri }}
                                    className='rounded-2xl'
                                    style={{ width: '100%', height: '100%' }}
                                    resizeMode={FastImage.resizeMode.cover}
                                  />
                                )}
                                {media.type?.startsWith('video') && (
                                  <View className='absolute bottom-2 right-2 bg-black bg-opacity-70 px-2 py-1 rounded'>
                                    <Text className='text-white text-xs'>
                                      {media.duration
                                        ? `${Math.floor(media.duration / 60)}:${Math.floor(
                                          media.duration % 60
                                        )
                                          .toString()
                                          .padStart(2, '0')}`
                                        : '0:00'}
                                    </Text>
                                  </View>
                                )}
                                <TouchableOpacity
                                  className='absolute top-2 right-2 bg-black bg-opacity-70 rounded-full p-1'
                                  onPress={() => handleRemovePaidImage(media.id)}
                                >
                                  <CloseIcon width={16} height={16} color="#FFFFFF" />
                                </TouchableOpacity>
                              </View>
                            </TouchableOpacity>
                          ))}
                        </View>

                        {/* Bottom Row - 3 images */}
                        {bottomRow.length > 0 && (
                          <View className='flex-row justify-between' style={{ gap: 12 }}>
                            {bottomRow.map(media => (
                              <TouchableOpacity
                                key={media.id}
                                className='flex-1'
                                style={{ aspectRatio: 1 }}
                              >
                                <View className='relative rounded-xl overflow-hidden' style={{ width: '100%', height: '100%' }}>
                                  {media.type?.startsWith('video') ? (
                                    <Video
                                      source={{ uri: media.uri }}
                                      style={{ width: '100%', height: '100%' }}
                                      resizeMode="cover"
                                      paused={true}
                                      muted={true}
                                    />
                                  ) : media.uri?.startsWith('ph://') ? (
                                    <Image
                                      source={{ uri: media.uri }}
                                      className='rounded-xl'
                                      style={{ width: '100%', height: '100%' }}
                                      resizeMode="cover"
                                    />
                                  ) : (
                                    <FastImage
                                      source={{ uri: media.uri }}
                                      className='rounded-xl'
                                      style={{ width: '100%', height: '100%' }}
                                      resizeMode={FastImage.resizeMode.cover}
                                    />
                                  )}
                                  {media.type?.startsWith('video') && (
                                    <View className='absolute bottom-2 right-2 bg-black bg-opacity-70 px-2 py-1 rounded'>
                                      <Text className='text-white text-xs'>
                                        {media.duration
                                          ? `${Math.floor(media.duration / 60)}:${Math.floor(
                                            media.duration % 60
                                          )
                                            .toString()
                                            .padStart(2, '0')}`
                                          : '0:00'}
                                      </Text>
                                    </View>
                                  )}
                                  <TouchableOpacity
                                    className='absolute top-2 right-2 bg-black bg-opacity-70 rounded-full p-1'
                                    onPress={() => handleRemovePaidImage(media.id)}
                                  >
                                    <CloseIcon width={16} height={16} color="#FFFFFF" />
                                  </TouchableOpacity>
                                </View>
                              </TouchableOpacity>
                            ))}
                          </View>
                        )}
                      </View>
                    );
                  })()}
                </View>
              </View>
            )
            : freeContent.media.length > 0 && (
              <View className='px-4 py-2'>
                <View className='bg-gray-800 rounded-lg p-4'>
                  {freeContent.display_mode === 'grid' ? (
                    // Grid View – reuse feed grid styling
                    <View style={{ paddingHorizontal: 0, paddingVertical: 0, marginTop: 0 }}>
                      <RenderGrid
                        customWidth={Dimensions.get('window').width - 64}
                        freeImages={freeContent.media.map(m => ({
                          id: m.id,
                          images: { 
                            image_url: m.uri,
                            type: m.type
                          }
                        }) as any)}
                        onRemoveMedia={(id) => handleRemoveFreeImage(String(id))}
                        disableVideoAutoPlay={true}
                        // Grid summary view: tapping image should NOT reopen editor,
                        // only the cross icon is used to remove media.
                        handleOpenMediaPopup={() => {}}
                      />
                    </View>
                  ) : (
                    // Carousel View – use ReanimatedCarousel with swipe
                    <View style={{ height: 260, alignItems: 'center' }}>
                      <ReanimatedCarousel
                        data={freeContent.media}
                        width={Dimensions.get('screen').width - 32}
                        height={240}
                        loop={false}
                        scrollAnimationDuration={120}
                        renderItem={({ item }) => (
                          <TouchableOpacity
                            activeOpacity={0.9}
                            style={styles.carouselItem}
                            // In carousel summary view, tapping should NOT reopen editor.
                            // Only the X button in the corner is used to remove media.
                            onPress={() => {}}
                          >
                            {item.type?.startsWith('video') ? (
                              <Video
                                source={{ uri: item.uri }}
                                style={styles.carouselImage}
                                resizeMode="cover"
                                paused={true}
                                muted={true}
                              />
                            ) : item.uri?.startsWith('ph://') ? (
                              <Image
                                source={{ uri: item.uri }}
                                style={styles.carouselImage}
                                resizeMode="cover"
                              />
                            ) : (
                              <FastImage
                                source={{ uri: item.uri }}
                                style={styles.carouselImage}
                                resizeMode={FastImage.resizeMode.cover}
                              />
                            )}
                            {item.type?.startsWith('video') && (
                              <View className='absolute bottom-2 right-2 bg-black bg-opacity-70 px-2 py-1 rounded'>
                                <Text className='text-white text-xs'>
                                  {item.duration
                                    ? `${Math.floor(item.duration / 60)}:${Math.floor(item.duration % 60)
                                      .toString()
                                      .padStart(2, '0')}`
                                    : '0:00'}
                                </Text>
                              </View>
                            )}
                            <TouchableOpacity
                              className='absolute top-2 right-2 bg-black bg-opacity-70 rounded-full p-1'
                              onPress={() => handleRemoveFreeImage(item.id)}
                            >
                              <CloseIcon width={16} height={16} color="#FFFFFF" />
                            </TouchableOpacity>
                          </TouchableOpacity>
                        )}
                      />
                    </View>
                  )}

                  {/* View Toggle */}
                  {freeContent.media.length > 1 && (
                    <TouchableOpacity
                      className='flex-row items-center mt-3'
                      onPress={() => toggleViewImage(freeContent.display_mode === 'grid' ? 'carousel' : 'grid')}
                    >
                      <GridIcon width={16} height={16} color="#9CA3AF" />
                      <Text className='text-gray-300 text-sm ml-2'>
                        {freeContent.display_mode === 'grid' ? 'Carousel' : 'Grid'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            )}

          {/* Text Input Area - Always present, position depends on media */}
          <View className={`px-4 py-2 ${freeContent.media.length > 0 ? 'flex-1' : 'flex-1'}`}>
            <View className='relative h-[200px] rounded-lg overflow-hidden'>
              <ScrollView showsVerticalScrollIndicator={true} nestedScrollEnabled={true}>
                <View className='relative'>
              {/* Background text with hashtag highlighting - always render for instant display */}
              <View
                    className='p-4'
                pointerEvents="none"
              >
                {hasDescription ? (
                  <Text
                    style={{
                      lineHeight: 24,
                      fontSize: 18,
                    }}
                    accessible={false}
                  >
                    {activeDescription
                      .split(/(#[\w\s]+)/g)
                      .filter(part => part !== '')
                      .map((part, index) =>
                        part.startsWith('#') ? (
                          <Text key={`tag-${index}`} style={{ color: '#EF4444', fontWeight: '500' }}>
                            {part}
                          </Text>
                        ) : (
                          <Text key={`txt-${index}`} style={{ color: '#FFFFFF' }}>
                            {part}
                          </Text>
                        )
                      )}
                  </Text>
                ) : (
                  <Text
                    style={{
                      lineHeight: 24,
                      fontSize: 18,
                      color: '#9CA3AF',
                    }}
                    accessible={false}
                  >
                    What's new?
                  </Text>
                )}
              </View>

              {/* TextInput - transparent when showing highlighted text, visible when empty */}
              <TextInput
                    className='absolute inset-0 bg-transparent p-4'
                placeholder=""
                value={activeDescription}
                onChangeText={(text) => handleChangeDescr(text, !isPaidSelected)}
                multiline
                textAlignVertical="top"
                    scrollEnabled={false}
                style={{
                  fontSize: 18,
                  lineHeight: 24,
                  color: 'rgba(255, 255, 255, 0)', // Always transparent - background text shows through
                }}
                selectionColor="#EF4444" // Red cursor to match hashtag color
              />
                </View>
              </ScrollView>
            </View>
          </View>



          {/* Attached Files Display */}
          {freeContent.file.length > 0 && (
            <View className='px-4 py-2'>
              {freeContent.file.map((file) => {
                const name = file.fileName || 'Unknown file';
                const baseName = name.includes('.')
                  ? name.substring(0, name.lastIndexOf('.'))
                  : name;
                const ext = name.includes('.')
                  ? name.substring(name.lastIndexOf('.') + 1).toUpperCase()
                  : (file.type?.split('/')[1] || 'FILE').toUpperCase();

                const sizeInMB = file.fileSize
                  ? file.fileSize / (1024 * 1024)
                  : 0;
                const sizeKB = Number(bytesToKB(file.fileSize || 0));
                const sizeLabel =
                  sizeInMB >= 1
                    ? `${sizeInMB.toFixed(1)} MB`
                    : `${sizeKB.toFixed(1)} KB`;

                return (
                  <View
                    key={file.id}
                    className='flex-row items-center justify-between bg-gray-800 rounded-lg p-3 mb-2'
                  >
                  <View className='flex-row items-center flex-1'>
                    <AttachIcon width={20} height={20} color="#FFFFFF" />
                    <View className='ml-3 flex-1'>
                        <Text
                          className='text-white font-medium'
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {baseName}
                        </Text>
                        <Text className='text-gray-400 text-sm'>
                          {ext} • {sizeLabel}
                        </Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => handleRemoveFiles(file.id, true)}>
                    <CloseIcon width={20} height={20} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
                );
              })}
            </View>
          )}

        </ScrollView>

        {/* Action Bar */}
        <View className="border-t border-gray-700 pt-4 pb-10">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
          >
            <TouchableOpacity
              className="flex-row items-center px-4 py-3 bg-dark-greyish rounded-xl"
              onPress={handleOpenGallery}
            >
              <GalleryIcon width={20} height={20} color="#FFFFFF" />
              <Text className="text-white ml-2 font-medium">Media</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center px-4 py-2 bg-dark-greyish rounded-xl"
              onPress={handleOpenHashtagModal}
            >
              <Text className="text-white text-lg font-bold">#</Text>
              <Text className="text-white ml-2 font-medium">Hashtag</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center px-4 py-3 bg-dark-greyish rounded-xl"
              onPress={() => handlePickFiles(true)}
            >
              <FileAttachIcon width={16} height={16} color="#FFFFFF" />
              <Text className="text-white ml-2 font-medium">File</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </SafeAreaView>
      {/* Modals */}
      <GallerySelector
        visible={isGalleryVisible}
        onClose={handleCloseGallery}
        onSelect={handleGallerySelect}
        preSelectedItems={gallerySelectedItems}
        onCameraCapture={handleCameraCapture}
        onEditMedia={handleEditMediaFromGallery}
      />

      <MediaEditor
        visible={isMediaEditorVisible}
        onClose={handleCloseMediaEditor}
        onSave={(media: any) => handleSaveEditedMedia(media)}
        mediaItem={selectedMediaItem}
        mediaItems={gallerySelectedItems}
        currentIndex={currentMediaIndex}
        onNext={handleNextMedia}
        onPrevious={handlePreviousMedia}
      />

      <CameraCapture
        visible={isCameraVisible}
        onClose={handleCloseCamera}
        onCapture={handleCameraCapture}
        initialMode="photo"
      />

      {/* Content Type Dropdown */}
      <PopoverMenuModal
        visible={isContentTypeDropdownVisible}
        onClose={handleCloseContentTypeDropdown}
        items={contentTypeDropdownItems}
        anchor={{ top: 200, left: 30 }}
        minWidth={200}
      />


    </View>
  );
}

export default AddPostScreen;
