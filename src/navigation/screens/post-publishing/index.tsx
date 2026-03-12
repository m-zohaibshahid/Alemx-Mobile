import React, { useState, useRef, useCallback, useMemo, useEffect, memo } from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Image,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, CommonActions } from '@react-navigation/native';
import DatePicker from 'react-native-date-picker';

import { styles } from './styles';

// Icons
import CloseIcon from 'assets/svgs/close.svg';
import ArrowLeftIcon from 'assets/svgs/arrow-left.svg';
import LocationIcon from 'assets/svgs/location.svg';
import GroupPeopleIcon from 'assets/svgs/group-people-2.svg';
import ClockIcon from 'assets/svgs/clock-reels.svg';
import EyeIcon from 'assets/svgs/eye-reels.svg';
import CommentIcon from 'assets/svgs/turnOffCommentIcon.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import PollIcon from 'assets/svgs/pollIcon.svg';
import DollarIcon from 'assets/svgs/paiddollarIcon.svg';
import NoteIcon from 'assets/svgs/teaserIcon.svg';
import DollarIconText from 'assets/svgs/dollar-icon.svg';
import { RootStackScreenProps } from 'types/navigation';
import { MediaItem } from 'components/gallery-selector';
import { RenderGrid } from 'components/profile-posts/render-grid';
import ProfilePosts from 'components/profile-posts';
import type { PostData } from 'types/services/posts';
import PollReel from 'components/poll-reel';
import AddPeopleReel from 'components/add-people-reel';
import WhoCanSeeReel from 'components/who-can-see-reel';
import AddLocationSheet from 'components/add-location-reel';
import { uploadPostImage } from 'services/posts/upload-image';
import uploadMedia from 'services/upload/uploadMedia';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import type { EditPostDataSend, AddPostSendData } from 'types/services/post';
import type { MediaFile, PostFileData } from '../add-post';
import LoadingModal from 'components/modals/loading';
import UploadProgressModal from 'components/modals/upload-progress';
import useUser from 'store/user';
import useCompression from 'hooks/useCompression';
import useRefetchFeedStories from 'store/is-refetch-feed-stories';
import { formatReelPublishDate } from 'lib/utils/date';
import ToggleSwitch from 'components/toggle-switch';
import FileAttachIcon from 'assets/svgs/fileAttachIcon.svg';
import { useAddPostOptimistic } from 'services/posts/add-post';
import { useEditPostMutation } from 'services/posts/mutations';
import CustomTextInput from 'components/CustomTextInput';
import { bytesToKB } from 'lib/utils/bytes-to-kb';

interface NormalizedLocation {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  city: string;
  country: string;
  state: string;
  displayName?: string;
}

function normalizeLocation(raw: any | null | undefined): NormalizedLocation | undefined {
  if (!raw) {
    return undefined;
  }

  const rawAddress = raw.address;
  const rawMetadata = raw.__raw ?? {};

  const city =
    (typeof raw.city === 'string' && raw.city.trim()) ||
    (rawAddress && typeof rawAddress === 'object' && typeof rawAddress.city === 'string' && rawAddress.city.trim()) ||
    (typeof rawMetadata.city === 'string' && rawMetadata.city.trim()) ||
    '';

  const state =
    (typeof raw.state === 'string' && raw.state.trim()) ||
    (rawAddress && typeof rawAddress === 'object' && typeof rawAddress.state === 'string' && rawAddress.state.trim()) ||
    (typeof rawMetadata.state === 'string' && rawMetadata.state.trim()) ||
    '';

  const country =
    (typeof raw.country === 'string' && raw.country.trim()) ||
    (rawAddress && typeof rawAddress === 'object' && typeof rawAddress.country === 'string' && rawAddress.country.trim()) ||
    (typeof rawMetadata.country === 'string' && rawMetadata.country.trim()) ||
    '';

  let addressLine = '';
  if (typeof rawAddress === 'string' && rawAddress.trim()) {
    addressLine = rawAddress.trim();
  } else if (rawAddress && typeof rawAddress === 'object') {
    const addressParts = [
      typeof rawAddress.road === 'string' && rawAddress.road.trim() ? rawAddress.road.trim() : '',
      typeof rawAddress.city === 'string' && rawAddress.city.trim() ? rawAddress.city.trim() : '',
      typeof rawAddress.state === 'string' && rawAddress.state.trim() ? rawAddress.state.trim() : '',
      typeof rawAddress.country === 'string' && rawAddress.country.trim() ? rawAddress.country.trim() : ''
    ].filter(Boolean);
    addressLine = addressParts.join(', ');
  }

  const displayName = typeof raw.display_name === 'string' ? raw.display_name : '';
  const nameFromRaw = typeof raw.name === 'string' ? raw.name : '';
  const summaryParts = [city, state, country].filter(part => part && part.trim().length > 0);
  if (!addressLine) {
    addressLine = (displayName && displayName.trim()) || summaryParts.join(', ') || nameFromRaw || '';
  }

  const latitudeSource = raw.latitude ?? raw.lat ?? raw.latitude ?? rawAddress?.latitude ?? rawAddress?.lat;
  const longitudeSource = raw.longitude ?? raw.lon ?? raw.longitude ?? rawAddress?.longitude ?? rawAddress?.lon;

  const latitude = Number.parseFloat(
    typeof latitudeSource === 'number' ? latitudeSource.toString() : (latitudeSource ?? '').toString()
  );
  const longitude = Number.parseFloat(
    typeof longitudeSource === 'number' ? longitudeSource.toString() : (longitudeSource ?? '').toString()
  );

  const safeLatitude = Number.isFinite(latitude) ? latitude : 0;
  const safeLongitude = Number.isFinite(longitude) ? longitude : 0;

  const safeName = (nameFromRaw && nameFromRaw.trim()) || (displayName && displayName.trim()) || 'Selected Location';

  return {
    name: safeName,
    address: addressLine,
    latitude: safeLatitude,
    longitude: safeLongitude,
    city,
    country,
    state,
    displayName
  };
}

function formatLocationSubtitle(location: NormalizedLocation | undefined): string {
  if (!location) {
    return '';
  }

  const cityCountry = [location.city, location.country].filter(part => part && part.trim().length > 0);
  if (cityCountry.length >= 2) {
    return `${cityCountry[0]}, ${cityCountry[1]}`;
  }

  if (cityCountry.length === 1) {
    return cityCountry[0] as string;
  }

  if (location.address && location.address.trim()) {
    return location.address;
  }

  if (location.displayName && location.displayName.trim()) {
    return location.displayName;
  }

  if (location.name && location.name.trim()) {
    return location.name;
  }

  return 'Selected Location';
}

interface PostPublishingData {
  media: MediaItem[];
  files?: PostFileData[];
  description: string;
  hashtags: string[];
  location?: {
    name: string;
    address: string;
    latitude?: number;
    longitude?: number;
    city?: string;
    country?: string;
    state?: string;
  };
  allowComments: boolean;
  privacy: 'EVERYONE' | 'FOLLOWERS' | 'ONLY_ME';
  publishingTime: 'NOW' | 'SCHEDULED';
  scheduledTime?: Date;
  taggedPeople: string[];
  poll?: {
    question: string;
    variants: string[];
    anonymousPoll: boolean;
    multipleAnswers: boolean;
    disableVoteChange: boolean;
    endTime: Date | null;
  };
  postId?: number;
  editMode?: boolean;
  editPostData?: {
    post_images: MediaFile[];
    hashtags: string[];
    location: any;
    originalPost: any;
  };
  isPaid?: boolean;
  price?: number;
  asset?: string;
  teaser?: string;
}

// ✅ Helper to extract hashtags from text and return clean text + hashtag array
const extractHashtags = (text: string): { cleanText: string; hashtags: string[] } => {
  if (!text) {
    return { cleanText: '', hashtags: [] };
  }

  // Match hashtags like #tag, #Tag123, #tag_name
  const hashtagMatches = text.match(/#[A-Za-z0-9_]+/g) || [];
  const hashtags = hashtagMatches.map(tag => tag.slice(1)); // remove leading #

  // Remove hashtags from caption text
  let cleanText = text.replace(/#[A-Za-z0-9_]+/g, '').replace(/\s+/g, ' ').trim();

  return { cleanText, hashtags };
};

function PostPublishingScreen({ route }: RootStackScreenProps<'PostPublishing'>) {
  const { showSuccess, showError } = useAppToast();
  const navigation = useNavigation();
  const postData = route.params as PostPublishingData;
  const isEditMode = postData?.postId !== undefined || postData?.editMode === true;
  const postId = postData?.postId;
  const isPaidPost = postData?.isPaid ?? false;

  const [caption, setCaption] = useState(postData?.description || '');
  const [teaser, setTeaser] = useState(isPaidPost ? (postData?.teaser ?? '') : '');
  const [allowComments, setAllowComments] = useState(
    postData?.allowComments ?? !isPaidPost
  );
  const [unlockPrice, setUnlockPrice] = useState<number>(Number(postData?.price ?? 0));
  const [paymentAsset, setPaymentAsset] = useState<string>(postData?.asset ?? 'ALEM');
  const [privacy, setPrivacy] = useState<'EVERYONE' | 'FOLLOWERS' | 'ONLY_ME'>(postData?.privacy || 'EVERYONE');
  const [publishingTime, setPublishingTime] = useState<'NOW' | 'SCHEDULED'>(postData?.publishingTime || 'NOW');
  const [scheduledDate, setScheduledDate] = useState<Date | null>(postData?.scheduledTime || null);
  const [isOpenDatePicker, setIsOpenDatePicker] = useState(false);
  const [location, setLocation] = useState<NormalizedLocation | undefined>(() =>
    normalizeLocation(postData?.location)
  );
  const [taggedPeople, setTaggedPeople] = useState<string[]>(postData?.taggedPeople || []);
  const [poll, setPoll] = useState(postData?.poll);
  const [isLoading, setIsLoading] = useState(false);
  const [isPriceModalVisible, setIsPriceModalVisible] = useState(false);
  const [isTeaserModalVisible, setIsTeaserModalVisible] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [pendingPrice, setPendingPrice] = useState<string>('');
  const [pendingAsset, setPendingAsset] = useState<string>(paymentAsset);
  const [pendingTeaser, setPendingTeaser] = useState<string>(teaser);
  const [editPostData, setEditPostData] = useState<any>(postData?.editPostData || null);
  const uploadedImageIdsRef = useRef<number[]>([]);
  const descriptionInputRef = useRef<TextInput>(null);

  const formatUnlockPrice = useMemo(() => {
    if (!isPaidPost || !unlockPrice) {
      return 'Set price';
    }

    const normalizedAsset = (paymentAsset || '').toUpperCase();
    const formattedPrice = Number.isInteger(unlockPrice)
      ? `${unlockPrice}`
      : unlockPrice.toFixed(2);

    if (normalizedAsset === 'USD' || normalizedAsset === 'USDT') {
      return `$${formattedPrice}`;
    }

    if (!normalizedAsset) {
      return formattedPrice;
    }

    return `${formattedPrice} ${normalizedAsset}`;
  }, [isPaidPost, paymentAsset, unlockPrice]);

  const teaserSummary = useMemo(() => {
    if (!isPaidPost) {
      return '';
    }

    const trimmed = teaser.trim();
    if (!trimmed) {
      return 'Short description visible to everyone.';
    }

    return trimmed.length > 80 ? `${trimmed.slice(0, 77)}...` : trimmed;
  }, [teaser, isPaidPost]);
  
  const user = useUser(state => state.user);
  const setUser = useUser(state => state.setUser);
  const { compressMultipleMedia } = useCompression();
  const [isPublishing, setIsPublishing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState('Uploading...');
  const toggleIsRefetchFeedStories = useRefetchFeedStories(state => state.toggleIsRefetchFeedStories);
  
  // ✅ TanStack Query mutations
  const createPostMutation = useAddPostOptimistic();
  const editPostMutation = useEditPostMutation();
  
  // Create a reel-like data structure for the components
  const [reelData, setReelData] = useState<any>({
    id: 'post-publishing',
    content: {
      content: {
        id: 'temp',
        uri: '',
        isRawPhoto: true,
        height: 0,
        orientation: 'portrait',
        width: 0,
        fileName: '',
        fileSize: 0,
        type: ''
      },
      type: 'upload' as const,
      texts: [],
      filter: null,
      intensity: null,
      stickers: []
    },
    date: new Date(),
    location: location ? {
      id: '1',
      name: location.name,
      address: location.address,
      latitude: location.latitude ?? 0,
      longitude: location.longitude ?? 0,
      city: location.city ?? '',
      country: location.country ?? ''
    } : null,
    publishDate: publishingTime === 'SCHEDULED' ? new Date() : null,
    caption: caption,
    poll: poll || null,
    people: taggedPeople.length > 0 ? taggedPeople.map(id => ({
      id: id,
      nickname: '',  // We only store IDs now
      profile_photo: ''
    })) : null,
    whoCanSee: privacy === 'EVERYONE' ? 'EVERYONE' as const : 
               privacy === 'FOLLOWERS' ? 'FOLLOWERS' as const : 'CLOSE_FRIENDS' as const,
    allow_comments: allowComments,
    blockPeople: null,
    cover: null,
    music: null
  });

  // Refs for the components
  const pollRef = useRef<any>(null);
  const peopleRef = useRef<any>(null);
  const privacyRef = useRef<any>(null);
  const locationRef = useRef<any>(null);

  const handlePreview = useCallback(() => {
    setShowPreviewModal(true);
  }, []);

  const handleClosePreview = useCallback(() => {
    setShowPreviewModal(false);
  }, []);

  const closePriceModal = useCallback(() => {
    setIsPriceModalVisible(false);
  }, []);

  const handleSavePrice = useCallback(() => {
    const parsedPrice = parseFloat(pendingPrice || '0');
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      showError('Please enter a valid unlock price greater than zero');
      return;
    }

    setUnlockPrice(parsedPrice);
    setPaymentAsset((pendingAsset || 'ALEM').toUpperCase());
    setIsPriceModalVisible(false);
  }, [pendingPrice, pendingAsset]);

  const closeTeaserModal = useCallback(() => {
    setIsTeaserModalVisible(false);
  }, []);

  const handleSaveTeaser = useCallback(() => {
    setTeaser(pendingTeaser);
    setIsTeaserModalVisible(false);
  }, [pendingTeaser]);

  const handleSaveEdit = async () => {
    if (!postId || !editPostData) {
      showError('Missing post data');
      return;
    }

    // ✅ Prevent multiple submissions
    if (editPostMutation.isPending || isLoading) {
      return;
    }

    try {
      setIsLoading(true);
      setUploadMessage('Saving post...');
      const newImages: MediaFile[] = [];
      const originalPost = editPostData.originalPost;

      // Map post images to API format
      const postImages = editPostData.post_images.map((postImage: MediaFile) => {
        const matchingImage = originalPost && originalPost.post_images.
        find((tempImage: any) => tempImage.id === parseFloat(postImage.id));

        if (matchingImage) {
          return {
            id: matchingImage.id,
            image_id: matchingImage.image_id,
            post_id: matchingImage.post_id,
            images: {
              id: matchingImage.images.id,
              is_paid: matchingImage.images.is_paid ?? false,
              filter: matchingImage.images.filter ?? null,
              image_url: matchingImage.images.image_url ?? '',
              payment_data: {
                price: matchingImage.images.payment_data?.price ?? null,
                asset: matchingImage.images.payment_data?.asset ?? null
              }
            }
          };
        } else {
          newImages.push({
            id: postImage.id,
            uri: postImage.uri,
            fileName: postImage.fileName,
            fileSize: postImage.fileSize,
            height: postImage.height,
            width: postImage.width,
            type: postImage.type,
            brightness: postImage.brightness ?? 1,
            contrast: postImage.contrast ?? 1,
            saturation: postImage.saturation ?? 1,
            sharpness: postImage.sharpness ?? 0,
            rotation: postImage.rotation ?? 0,
            shadow: postImage.shadow,
            colorHue: postImage.colorHue ?? 0
          });

          return {
            images: {
              id: postImage.id
            }
          };
        }
      });

      // Upload new images
      const uploadImage = async (
        image: MediaFile,
        isPaid: boolean,
        additionalData = {}
      ) => {
        const wallpaperFile = {
          uri: image.uri,
          fileName: image.fileName,
          fileSize: image.fileSize,
          type: image.type,
          height: image.height,
          width: image.width
        };

        const filters = {
          brightness: image.brightness ?? 1,
          contrast: image.contrast ?? 1,
          saturation: image.saturation ?? 1,
          sharpness: image.sharpness ?? 0,
          rotation: image.rotation ?? 0,
          colorHue: image.colorHue ?? 0
        };

        const formData = new FormData();
        formData.append(
          'data',
          JSON.stringify({ is_paid: isPaid, ...additionalData })
        );

        const fileWithName = {
          ...wallpaperFile,
          name: wallpaperFile.fileName
        };

        formData.append('image', fileWithName);
        formData.append('filters', JSON.stringify(filters));

        const response = await uploadPostImage(formData);

        if (response.data.success) {
          uploadedImageIdsRef.current.push(response.data.data.id);
        }
      };

      if (newImages.length > 0) {
        for (const image of newImages) {
          await uploadImage(image, false);
        }
      }

      // Update post images with uploaded IDs
      const finalPostImages = postImages.map((postImage: any) => {
        if (
          postImage.images &&
          newImages.find(image => image.id === postImage.images.id)
        ) {
          const newImageId = uploadedImageIdsRef.current.shift();
          postImage.images.id = newImageId as number;
        }
        return postImage;
      });

      const { cleanText: cleanedCaption, hashtags: captionHashtags } = extractHashtags(caption);

      const finalPost: EditPostDataSend = {
        caption: cleanedCaption,
        allow_comments: allowComments,
        post_images: finalPostImages,
        hashtags: Array.from(new Set([...(editPostData.hashtags || []), ...captionHashtags])),
        location: location
          ? {
              name: location.name,
              city: location.city || '',
              state: location.state || '',
              country: location.country || '',
              latitude: location.latitude,
              longitude: location.longitude
            }
          : null,
        is_paid: false,
        people: taggedPeople,
        display_mode: 'carousel'
      };

      // ✅ TanStack Query: Optimistic update with feed cache update
      editPostMutation.mutate({ data: finalPost, postId }, {
        onSuccess: () => {
          toggleIsRefetchFeedStories();
          showSuccess('Post updated successfully!');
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
        },
        onError: (error) => {
          showError('Failed to edit post. Please try again.');
          console.log('error editing post:', error);
        }
      });
    } catch (error) {
      showError('Error when uploading images or editing post');
      console.log('error editing post: ' + JSON.stringify(error, null, 2));
    } finally {
      setIsLoading(false);
      setUploadMessage('Uploading...');
    }
  };

  const handlePublish = async () => {
    if (isPublishing) return;

    try {
      setIsPublishing(true);
      setUploadProgress(0);

      // Validate scheduled publish time if user selected scheduling
      if (publishingTime === 'SCHEDULED') {
        if (!scheduledDate) {
          showError('Please select a date and time to schedule the post');
          setIsPublishing(false);
          return;
        }
        const now = new Date();
        if (scheduledDate.getTime() <= now.getTime()) {
          showError('Scheduled time must be in the future');
          setIsPublishing(false);
          return;
        }
      }

      if (isPaidPost) {
        if (!unlockPrice || unlockPrice <= 0) {
          showError('Please set an unlock price for this paid post');
          setIsPublishing(false);
          return;
        }

        if (!teaser.trim()) {
          showError('Post teaser is required for paid posts');
          setIsPublishing(false);
          return;
        }
      }

      if (
        !caption.trim() &&
        (!postData?.media || postData.media.length === 0) &&
        (!postData?.files || postData.files.length === 0)
      ) {
        showError('Post must contain a caption, media or file');
        setIsPublishing(false);
        return;
      }

      // ✅ Extract hashtags from caption (and teaser for paid posts)
      const { cleanText: cleanedCaption, hashtags: captionHashtags } = extractHashtags(caption);

      let cleanedTeaser = teaser;
      let teaserHashtags: string[] = [];

      if (isPaidPost && teaser) {
        const extractedFromTeaser = extractHashtags(teaser);
        cleanedTeaser = extractedFromTeaser.cleanText;
        teaserHashtags = extractedFromTeaser.hashtags;
      }

      // Merge hashtags coming from AddPost screen params + extracted from caption/teaser
      const combinedHashtags = Array.from(
        new Set([
          ...(postData.hashtags || []),
          ...captionHashtags,
          ...teaserHashtags
        ])
      );

      // Separate arrays for images (media) and files (documents)
      const imageIds: number[] = [];
      const imageUrls: string[] = []; // ✅ Store uploaded image URLs for immediate display
      const fileIds: number[] = [];
      const fileUrls: string[] = [];

      // Only process media if it exists
      let compressed: any[] = [];
      if (postData?.media && postData.media.length > 0) {
        // Compress media before upload
        const mediaFilesToCompress = postData.media.map((m) => ({
          uri: m.uri,
          fileName: m.fileName ?? '',
          fileSize: m.fileSize ?? 0,
          type: m.type ?? '',
          width: m.width,
          height: m.height,
          duration: m.duration
        }));

        setUploadMessage('Compressing media...');
        try {
          compressed = await compressMultipleMedia(mediaFilesToCompress, {
            thresholdMB: 2,
            mediaType: 'post'
          });
        } catch (compressionError: any) {
          console.error('❌ Compression failed:', compressionError);
          showError('Failed to compress media. Please try again.');
          setIsPublishing(false);
          return;
        }

        // Validate compression results
        if (!compressed || compressed.length === 0) {
          console.error('❌ No compressed media available');
          showError('No media files to upload. Please try again.');
          setIsPublishing(false);
          return;
        }
      }

      // Only proceed with uploads if we have media
      if (compressed.length > 0) {
        // ✅ Upload all compressed media in parallel for faster uploads
        setUploadMessage(`Uploading ${compressed.length} media files...`);
        
        // Track progress for each upload
        const uploadProgressMap = new Map<number, number>();
        const totalUploads = compressed.length;
        
        // Create upload promises with progress tracking and error handling
        const uploadPromises = compressed.map((media, index) => {
          if (!media) {
            console.warn(`⚠️ Media at index ${index} is null/undefined`);
            return Promise.resolve({ success: false, index, error: 'Media is null' });
          }

        const mediaFile = {
          uri: media.uri,
          fileName: media.fileName,
          fileSize: media.compressedSize,
          width: media.width,
          height: media.height,
          type: media.type,
          duration: media.duration
        } as any;

        return uploadMedia(
          mediaFile,
          'posts',
          false,
          {},
          {
            onProgress: (progress: number) => {
              // Update progress for this specific upload
              uploadProgressMap.set(index, progress);
              
              // Calculate overall progress across all uploads
              let totalProgress = 0;
              uploadProgressMap.forEach((p) => {
                totalProgress += p;
              });
              const overallProgress = totalProgress / totalUploads;
              setUploadProgress(overallProgress);
            }
          }
        )
        .then((uploadResponse) => {
          // Return both the response and the original index to maintain order
          return { success: true, response: uploadResponse, index, media };
        })
        .catch((error) => {
          // Handle individual upload failures gracefully
          console.error(`❌ Upload failed for media ${index}:`, error);
          return { success: false, index, error, media };
        });
      });

        // ✅ Use Promise.allSettled to handle partial failures gracefully
        const uploadResults = await Promise.allSettled(uploadPromises);
        
        // Process results and collect successful uploads
        const successfulUploads: any[] = [];
        const failedUploads: any[] = [];
        
        uploadResults.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            const uploadResult = result.value;
            if (uploadResult.success && 'response' in uploadResult && uploadResult.response) {
              successfulUploads.push(uploadResult);
            } else {
              const errorMsg = 'error' in uploadResult ? uploadResult.error : 'Unknown error';
              failedUploads.push({ index, error: errorMsg });
            }
          } else {
            // Promise was rejected
            failedUploads.push({ index, error: result.reason?.message || 'Upload failed' });
          }
        });

        successfulUploads
          .sort((a, b) => (a?.index || 0) - (b?.index || 0))
          .forEach((result) => {
            const { response, media } = result;
            
            if (response?.id) {
              imageIds.push(response.id);
              // ✅ Store the uploaded image URL for immediate display
              if (response?.url) {
                imageUrls.push(response.url);
              } else {
                // Fallback: use local URI temporarily until API provides URL
                imageUrls.push(media.uri);
              }
            }
          });

        // ✅ Validate that we have at least one successful upload (only if media was provided)
        if (imageIds.length === 0) {
          console.error('❌ All uploads failed:', failedUploads);
          const errorMessage = failedUploads.length > 0 
            ? `Failed to upload ${failedUploads.length} media file(s). Please check your connection and try again.`
            : 'Failed to upload media. Please try again.';
          showError(errorMessage);
          setIsPublishing(false);
          return;
        }

        // ✅ Log partial failures as warnings (but continue if at least one succeeded)
        if (failedUploads.length > 0) {
          console.warn(`⚠️ ${failedUploads.length} out of ${totalUploads} uploads failed:`, failedUploads);
          // Optionally show a warning toast for partial failures
          // showError(`${failedUploads.length} media file(s) failed to upload, but post will be created with ${imageIds.length} file(s).`);
        }
      }

      // Upload attached document/audio/text files (if any) using presigned URLs
      const attachedFiles: PostFileData[] = (postData?.files ?? []).filter(
        (f) => f && f.uri
      );

      if (attachedFiles.length > 0) {
        setUploadMessage(`Uploading ${attachedFiles.length} file(s)...`);

        for (let i = 0; i < attachedFiles.length; i++) {
          const file = attachedFiles[i];
          try {
            const mediaFile: any = {
              uri: file.uri,
              fileName: file.fileName,
              fileSize: file.fileSize ?? 0,
              // Keep original MIME type for backend so it can correctly classify
              // pdf / txt / audio / image as needed. Only fallback if missing.
              type: file.type || 'application/octet-stream',
              width: 0,
              height: 0,
            };

            const response = await uploadMedia(
              mediaFile,
              'posts',
              isPaidPost,
              isPaidPost
                ? { price: Number(unlockPrice), asset: paymentAsset || 'ALEM' }
                : {},
              {
                onProgress: (progress: number) => {
                  // Map document upload progress into the tail of the bar
                  setUploadProgress(Math.max(85, progress));
                },
              }
            );

            if (response?.id) {
              // Backend now expects files in separate "file" array
              fileIds.push(response.id);
              if (response?.url) {
                fileUrls.push(response.url);
              }
            }
          } catch (error) {
            console.error('❌ Document file upload failed:', {
              index: i,
              name: file.fileName,
              error,
            });
            // Continue with other files, don't block whole post on one failed doc
          }
        }
      }

      // Build request body
      const payload: AddPostSendData = {
        is_paid: isPaidPost,
        images: imageIds,
        file: fileIds,
        allow_comments: allowComments,
        display_mode: 'grid',
        people: taggedPeople,  // Already an array of string IDs
        // ✅ Pass image URLs for optimistic post creation
        _imageUrls: imageUrls
      } as any;

      // ✅ Use cleaned caption text (without hashtags) for both caption and paid_caption
      payload.caption = cleanedCaption || '';

      if (isPaidPost) {
        payload.price = Number(unlockPrice);
        payload.asset = (paymentAsset || 'ALEM').toUpperCase();
        payload.paid_caption = cleanedCaption || '';
        payload.teaser = cleanedTeaser || '';
      }
      // ✅ Store hashtags only in the hashtags array (no hashtags in caption/paid_caption)
      if (combinedHashtags.length) {
        payload.hashtags = combinedHashtags;
      }
      // Map poll from UI state to API shape if present
      if (poll && poll.question && poll.variants && poll.variants.length >= 2) {
        payload.poll = {
          question: poll.question,
          options: poll.variants.map(v => ({ option_text: v })),
          anonymous: !!poll.anonymousPoll,
          multiple_choice: !!poll.multipleAnswers,
          vote_change: !!poll.disableVoteChange,
          end_time: poll.endTime ? new Date(poll.endTime).toISOString() : null
        } as any;
      }
      if (location?.name) {
        payload.location = {
          name: location.name,
          city: location.city ?? '',
          state: location.state ?? '',
          country: location.country ?? '',
          latitude:  location.latitude ?? 0,
          longitude: location.longitude ?? 0
        } as any;
      }
      
      // Add scheduled publish time if set
      if (scheduledDate && publishingTime === 'SCHEDULED') {
        payload.schedule_publish = scheduledDate.toISOString();
      }

      setUploadMessage(publishingTime === 'SCHEDULED' ? 'Scheduling post...' : 'Creating post...');
      
      // ✅ Update user post count optimistically
      if (user && setUser) {
        setUser({ ...user, total_posts: (user.total_posts ?? 0) + 1 });
      }
      
      // ✅ Call optimistic mutation FIRST (adds post to feed cache immediately)
      createPostMutation.mutate(payload, {
        onSuccess: () => {
          // Post successfully created on server
          toggleIsRefetchFeedStories();
          setReelData((prev: any)=>({
            ...prev,
            content: {
              ...prev.content,
              id: 'temp',
              uri: '',
              isRawPhoto: true,
              height: 0,
              orientation: 'portrait',
              width: 0,
              fileName: '',
              fileSize: 0,
              type: ''
            },
          } as any));

        },
        onError: (error) => {
          // ✅ Rollback user post count on error
          if (user && setUser) {
            setUser({ ...user, total_posts: Math.max(0, user.total_posts - 1) });
          }
          showError('Failed to create post. Please try again.');
          console.log('create post error', error);
        }
      });
      
      // ✅ Reset stack so back never returns to publish screen
      showSuccess('Post created! Appearing in your feed...');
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
    } catch (e: any) {
      console.error('❌ handlePublish error:', {
        error: e,
        message: e?.message,
        response: e?.response?.data,
        status: e?.response?.status,
        stack: e?.stack
      });

      // Provide specific error messages based on error type
      let errorMessage = 'Failed to upload media. Please try again.';
      
      if (e?.message?.includes('Network') || e?.code === 'NETWORK_ERROR') {
        errorMessage = 'Network error. Please check your connection and try again.';
      } else if (e?.message?.includes('timeout') || e?.code === 'ECONNABORTED') {
        errorMessage = 'Upload timed out. Please try again.';
      } else if (e?.response?.status === 401 || e?.response?.status === 403) {
        errorMessage = 'Authentication failed. Please log in again.';
      } else if (e?.response?.status >= 500) {
        errorMessage = 'Server error. Please try again later.';
      } else if (e?.response?.data?.error) {
        errorMessage = e.response.data.error;
      } else if (e?.message) {
        errorMessage = e.message;
      }

      showError(errorMessage);
      
      // ✅ Rollback user post count on error
      if (user && setUser) {
        setUser({ ...user, total_posts: Math.max(0, (user.total_posts ?? 1) - 1) });
      }
    } finally {
      setIsPublishing(false);
      setUploadProgress(0);
      setUploadMessage('Uploading...');
    }
  };

  const handlePublishFromPreview = useCallback(() => {
    setShowPreviewModal(false);
    handlePublish();
  }, [handlePublish]);

  const handleLocationPress = useCallback(() => {
    locationRef.current?.present();
  }, []);

  const handlePollPress = useCallback(() => {
    pollRef.current?.present();
  }, []);

  const handlePeoplePress = useCallback(() => {
    peopleRef.current?.present();
  }, []);

  const handlePrivacyPress = useCallback(() => {
    privacyRef.current?.present();
  }, []);

  const removeLocation = useCallback(() => {
    setLocation(undefined);
    setReelData((prev: any) => ({ ...prev, location: null }));
  }, []);

  const handleToggleComments = useCallback(() => {
    setAllowComments((prevAllowComments) => !prevAllowComments);
  }, []);

  // ✅ Memoize child component callbacks to prevent re-renders
  const handlePollReelChange = useCallback((newReel: any) => {
    setReelData(newReel);
    if (newReel.poll) {
      setPoll(newReel.poll);
    }
  }, []);

  const handlePeopleReelChange = useCallback((newReel: any) => {
    setReelData(newReel);
    // Sync taggedPeople with IDs from the reel component, or empty array if none
    const ids = newReel.people ? newReel.people.map((p: any) => p.id) : [];
    setTaggedPeople(ids);
  }, []);

  const handlePrivacyReelChange = useCallback((newReel: any) => {
    setReelData(newReel);
    setPrivacy(newReel.whoCanSee === 'EVERYONE' ? 'EVERYONE' : 
              newReel.whoCanSee === 'FOLLOWERS' ? 'FOLLOWERS' : 'ONLY_ME');
  }, []);

  const handleLocationSet = useCallback((locationData: any | null) => {
    try {
      const normalized = normalizeLocation(locationData);
      if (normalized) {
        setReelData((prev: any) => ({
          ...prev,
          location: {
            id: '1',
            name: normalized.name,
            address: normalized.address,
            latitude: normalized.latitude ?? 0,
            longitude: normalized.longitude ?? 0,
            city: normalized.city ?? '',
            country: normalized.country ?? ''
          }
        }));
        setLocation(normalized);
      }
    } catch (error) {
      console.error('Error setting location:', error);
    }
  }, []);

  const handleLocationSave = useCallback((locationData: any) => {
    try {
      if (!locationData) return;
      const saved = {
        name: locationData.name || '',
        address: locationData.display_name ?? '',
        latitude: parseFloat(locationData.latitude ?? locationData.lat ?? 0),
        longitude: parseFloat(locationData.longitude ?? locationData.lon ?? 0),
        city: locationData?.city ?? locationData.address?.city ?? '',
        country: locationData?.country ?? locationData.address?.country ?? '',
        state: locationData?.state ?? locationData.address?.state ?? ''
      };
      setReelData((prev: any) => ({ ...prev, location: {
        id: '1',
        name: saved.name,
        address: saved.address,
        secondary_text: saved.address,
        display_name: saved.address,
        latitude: saved.latitude ?? 0,
        longitude: saved.longitude ?? 0,
        city: saved.city ?? '',
        country: saved.country ?? ''
      }}));
      setLocation(saved);
    } catch (error) {
      console.error('Error saving location:', error);
    }
  }, []);

  // ✅ Memoize location prop to prevent unnecessary re-renders
  const memoizedLocation = useMemo(() => {
    return reelData.location ? { latitude: reelData.location.latitude, longitude: reelData.location.longitude } : null;
  }, [reelData.location?.latitude, reelData.location?.longitude]);

  // ✅ Memoize DatePicker callbacks
  const handleDateConfirm = useCallback((selectedDate: Date) => {
    setIsOpenDatePicker(false);
    setScheduledDate(selectedDate);
    setPublishingTime('SCHEDULED');
    setReelData((prev: any) => ({ ...prev, publishDate: selectedDate }));
  }, []);

  const handleDateCancel = useCallback(() => {
    setIsOpenDatePicker(false);
  }, []);

  // ✅ Memoize inline callbacks for removing items
  const handleRemovePoll = useCallback(() => {
    setPoll(undefined);
    setReelData((prev: any) => ({ ...prev, poll: null }));
  }, []);

  const handleRemoveTaggedPeople = useCallback(() => {
    setTaggedPeople([]);
    setReelData((prev: any) => ({ ...prev, people: null }));
  }, []);

  const handleRemoveScheduledDate = useCallback(() => {
    setScheduledDate(null);
    setPublishingTime('NOW');
    setReelData((prev: any) => ({ ...prev, publishDate: null }));
  }, []);

  const handleOpenDatePicker = useCallback(() => {
    setIsOpenDatePicker(true);
  }, []);

  // ✅ Memoize price modal handlers
  const handleOpenPriceModal = useCallback(() => {
    setPendingPrice(unlockPrice ? unlockPrice.toString() : '');
    setPendingAsset(paymentAsset);
    setIsPriceModalVisible(true);
  }, [unlockPrice, paymentAsset]);

  // ✅ Memoize teaser modal handlers
  const handleOpenTeaserModal = useCallback(() => {
    setPendingTeaser(teaser);
    setIsTeaserModalVisible(true);
  }, [teaser]);

  // ✅ Memoize navigation goBack
  const handleGoBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // ✅ Memoize header title
  const headerTitle = useMemo(() => {
    if (isEditMode) return 'Edit post';
    if (isPaidPost) return 'Paid post publishing';
    return 'Post publishing';
  }, [isEditMode, isPaidPost]);

  // ✅ Memoize privacy display text
  const privacyDisplayText = useMemo(() => {
    if (reelData.whoCanSee === 'EVERYONE') return 'Everyone';
    if (reelData.whoCanSee === 'FOLLOWERS') return 'Followers';
    return 'Close friends';
  }, [reelData.whoCanSee]);

  // ✅ Memoize tagged people count text
  const taggedPeopleText = useMemo(() => {
    if (!reelData.people || reelData.people.length === 0) return '';
    return `${reelData.people.length} ${reelData.people.length === 1 ? 'friend' : 'friends'}`;
  }, [reelData.people?.length]);

  // ✅ Memoize reel data updates to prevent unnecessary re-renders
  const updateReelData = useCallback(() => {
    setReelData((prev: any) => ({
      ...prev,
      location: location ? {
        id: '1',
        name: location.name,
        address: location.address,
        latitude: location.latitude ?? 0,
        longitude: location.longitude ?? 0,
        city: location.city ?? '',
        country: location.country ?? ''
      } : null,
      caption: caption,
      poll: poll || null,
      people: taggedPeople.length > 0 ? taggedPeople.map((name, index) => ({
        id: index.toString(),
        nickname: name,
        profile_photo: ''
      })) : null,
      whoCanSee: privacy === 'EVERYONE' ? 'EVERYONE' as const : 
                 privacy === 'FOLLOWERS' ? 'FOLLOWERS' as const : 'CLOSE_FRIENDS' as const,
      allow_comments: allowComments
    }));
  }, [location, caption, poll, taggedPeople, privacy, allowComments]);

  // Update reel data when dependencies change
  useEffect(() => {
    updateReelData();
  }, [updateReelData]);

  // ✅ Media preview grid using shared RenderGrid layout (read-only here)
  const handleMediaGridPress = useCallback((url: string) => {
    // For now we don't need a separate popup on this screen; keep for future preview.
    // console.log('PostPublishing media tapped:', url);
  }, []);

  const renderMediaGrid = useMemo(() => {
    if (!postData?.media || postData.media.length === 0) return null;

    const freeImages = postData.media.map(m => ({
      id: m.id,
      images: { image_url: m.uri, type: m.type }
    }) as any);

    return (
      <View style={styles.mediaContainer}>
        <RenderGrid
          freeImages={freeImages}
          handleOpenMediaPopup={handleMediaGridPress}
          disableVideoAutoPlay={true}
        />
      </View>
    );
  }, [postData?.media, handleMediaGridPress]);

  const locationSubtitle = useMemo(() => formatLocationSubtitle(location), [location]);

  const previewPostItem = useMemo((): PostData | null => {
    if (!user) return null;
    const { hashtags } = extractHashtags(caption);
    const now = new Date().toISOString();

    // Map media (images/videos) to PostData.post_images
    const mediaImages = (postData?.media ?? []).map((m, i) => ({
      id: i + 1,
      image_id: 0,
      post_id: 0,
      // Match backend: media coming from `images` array
      source: 'images' as const,
      images: {
        id: 0,
        is_paid: false,
        filters: null,
        image_url: m.uri,
        payment_data: { price: null, asset: null }
      }
    }));
    const fileImages = (postData?.files ?? []).map((f, idx) => ({
      id: (postData.media?.length || 0) + idx + 1,
      image_id: 0,
      post_id: 0,
      // Match backend: attachments coming from `file` array
      source: 'file' as const,
      images: {
        id: 0,
        is_paid: false,
        filters: null,
        image_url: f.fileName
          ? `file://${encodeURIComponent(f.fileName)}`
          : f.uri,
        payment_data: { price: null, asset: null }
      }
    }));

    const postImages = [...mediaImages, ...fileImages];

    return {
      id: 0,
      caption,
      hashtags,
      paid_caption: null,
      allow_comments: allowComments,
      created: now,
      status: 'ACTIVE',
      post_id: 'preview',
      user_id: 0,
      view_count: 0,
      total_likes: 0,
      total_comments: 0,
      total_reposts: 0,
      is_liked: false,
      is_archive: false,
      location: location
        ? {
            name: location.name,
            city: location.city ?? '',
            state: location.state ?? '',
            country: location.country ?? '',
            latitude: location.latitude ?? 0,
            longitude: location.longitude ?? 0
          }
        : null,
      is_saved: false,
      is_ads: false,
      is_rec: false,
      is_pin: false,
      updated: now,
      profile_data: {
        user_id: user.user_id ?? user.id ?? '',
        username: user.username ?? '',
        nickname: user.nickname ?? user.username ?? 'You',
        profile_photo: user.profile_photo ?? null,
        is_stared: false,
        is_followed: false
      },
      post_images: postImages,
      poll: null
    };
  }, [user, caption, allowComments, location, postData?.media, postData?.files]);

  // ✅ Memoize renderPostOption to prevent recreation on every render
  const renderPostOption = useCallback((
    icon: React.ReactNode,
    title: string,
    subtitle?: string,
    onPress?: () => void,
    rightElement?: React.ReactNode,
    showArrow: boolean = true,
    isLast: boolean = false
  ) => (
    <TouchableOpacity
      style={[styles.postOptionItem, isLast && styles.postOptionItemLast]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.postOptionLeft}>
        <View style={styles.postOptionIcon}>
          {icon}
        </View>
        <View style={styles.postOptionContent}>
          <Text style={styles.postOptionTitle}>{title}</Text>
          {subtitle && (
            <Text style={styles.postOptionSubtitle}>{subtitle}</Text>
          )}
        </View>
      </View>
      <View style={styles.postOptionRight}>
        {rightElement}
        {showArrow && onPress && (
          <ArrowRightIcon width={16} height={16} color="#9CA3AF" />
        )}
      </View>
    </TouchableOpacity>
  ), []);

  return (
    <View style={styles.container}>
      {/* Header */}
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleGoBack}>
            <ArrowLeftIcon width={20} height={20} color='rgba(255, 255, 255, 1)' />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {headerTitle}
          </Text>
          <View></View>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* For new post we show media + caption; for edit we only show POST OPTIONS like Figma */}
          {!isEditMode && (
            <>
              {/* Media Display */}
              {renderMediaGrid}

              {/* Text Input */}
              <View style={styles.textInputContainer}>
                <TextInput
                  ref={descriptionInputRef}
                  style={styles.textInput}
                  placeholder="The next billion users won't care about blockchains. They'll care about apps that just work..."
                  placeholderTextColor="#9CA3AF"
                  value={caption}
                  onChangeText={setCaption}
                  multiline
                  textAlignVertical="top"
                />
              </View>

              {/* Attached Files (documents) */}
              {postData?.files && postData.files.length > 0 && (
                <View style={{ paddingHorizontal: 16, marginTop: 8, marginBottom: 8 }}>
                  {postData.files.map((file) => {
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
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          backgroundColor: '#111827',
                          borderRadius: 12,
                          paddingHorizontal: 12,
                          paddingVertical: 8,
                          marginBottom: 8,
                        }}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                          <FileAttachIcon width={18} height={18} color="#FFFFFF" />
                          <View style={{ marginLeft: 12, flex: 1 }}>
                            <Text
                              style={{ color: '#FFFFFF', fontWeight: '500' }}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              {baseName}
                            </Text>
                            <Text style={{ color: '#9CA3AF', fontSize: 12 }}>
                              {ext} • {sizeLabel}
                            </Text>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </>
          )}

          {/* Post Options */}
          {isPaidPost && !isEditMode && (
            <>
              <Text style={styles.sectionTitle}>PAY-TO-VIEW SETTINGS</Text>
              <View style={styles.sectionContainer}>
                {renderPostOption(
                  <DollarIcon width={20} height={20} color='rgba(255, 255, 255, 1)' />,
                  'Unlock price',
                  undefined,
                  handleOpenPriceModal,
                  <Text
                    style={[
                      styles.postOptionValue,
                      formatUnlockPrice === 'Set price' && styles.postOptionValuePlaceholder
                    ]}
                  >
                    {formatUnlockPrice}
                  </Text>,
                  true
                )}
                {renderPostOption(
                  <NoteIcon width={20} height={20} color="#FFFFFF" />,
                  'Post teaser (required)',
                  teaserSummary,
                  handleOpenTeaserModal,
                  undefined,
                  true,
                  true
                )}
              </View>
            </>
          )}
            <Text style={styles.postOptionsTitle}>POST OPTIONS</Text>
          <View style={styles.postOptionsContainer}>
            
            {/* Location */}
            {location ? (
              <View style={styles.postOptionItem}>
                <View style={styles.postOptionLeft}>
                  <View style={styles.postOptionIcon}>
                    <LocationIcon width={20} height={20} color="#FFFFFF" />
                  </View>
                  <View style={styles.postOptionContent}>
                    <Text style={styles.postOptionTitle}>{location.name}</Text>
                    {locationSubtitle ? (
                      <Text style={styles.postOptionSubtitle}>{locationSubtitle}</Text>
                    ) : null}
                  </View>
                </View>
                <TouchableOpacity onPress={removeLocation}>
                  <CloseIcon width={16} height={16} color="#9CA3AF" />
                </TouchableOpacity>
              </View>
            ) : (
              renderPostOption(
                <LocationIcon width={20} height={20} color="#FFFFFF" />,
                'Location',
                undefined,
                handleLocationPress
              )
            )}

            {/* Add Poll */}
            {poll ? (
              <View style={styles.postOptionItem}>
                <View style={styles.postOptionLeft}>
                  <View style={styles.postOptionIcon}>
                    <PollIcon width={18} height={18} color="#FFFFFF" />
                  </View>
                  <View style={styles.postOptionContent}>
                    <Text style={styles.postOptionTitle}>Poll</Text>
                    <Text style={styles.postOptionSubtitle}>{poll.question}</Text>
                  </View>
                </View>
                {!isEditMode && (
                  <TouchableOpacity onPress={handleRemovePoll}>
                    <CloseIcon width={16} height={16} color="#9CA3AF" />
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.postOptionItem, isEditMode && { opacity: 0.6 }]}
                disabled={isEditMode}
                onPress={handlePollPress}
              >
                <View style={styles.postOptionLeft}>
                  <View style={styles.postOptionIcon}>
                    <PollIcon width={18} height={18} color={isEditMode ? "#6B7280" : "#FFFFFF"} />
                  </View>
                  <View style={styles.postOptionContent}>
                    <Text style={[styles.postOptionTitle, isEditMode && { color: '#6B7280' }]}>Add poll</Text>
                  </View>
                </View>
                {!isEditMode && (
                  <View style={styles.postOptionRight}>
                    <ArrowRightIcon width={16} height={16} color="#9CA3AF" />
                  </View>
                )}
              </TouchableOpacity>
            )}

            {/* Add People */}
            {reelData.people && reelData.people.length > 0 ? (
              <View style={styles.postOptionItem}>
                <View style={styles.postOptionLeft}>
                  <View style={styles.postOptionIcon}>
                    <GroupPeopleIcon width={20} height={20} color="#FFFFFF" />
                  </View>
                  <View style={styles.postOptionContent}>
                    <Text style={styles.postOptionTitle}>Tagged People</Text>
                    <Text style={styles.postOptionSubtitle}>
                      {taggedPeopleText}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity onPress={handleRemoveTaggedPeople}>
                  <CloseIcon width={16} height={16} color="#9CA3AF" />
                </TouchableOpacity>
              </View>
            ) : (
              renderPostOption(
                <GroupPeopleIcon width={20} height={20} color="#FFFFFF" />,
                'Add people',
                undefined,
                handlePeoplePress
              )
            )}

            {/* Publishing Time */}
            {scheduledDate ? (
              <View style={[styles.postOptionItem, isEditMode && { opacity: 0.6 }]}>
                <View style={styles.postOptionLeft}>
                  <View style={styles.postOptionIcon}>
                    <ClockIcon width={20} height={20} color='rgba(255, 255, 255, 1)' />
                  </View>
                  <View style={styles.postOptionContent}>
                    <Text style={styles.postOptionTitle}>Publishing time</Text>
                    <Text style={styles.postOptionSubtitle}>
                      {formatReelPublishDate(scheduledDate)}
                    </Text>
                  </View>
                </View>
                {!isEditMode && (
                  <TouchableOpacity onPress={handleRemoveScheduledDate}>
                    <CloseIcon width={16} height={16} color="#9CA3AF" />
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.postOptionItem, isEditMode && { opacity: 0.6 }]}
                onPress={isEditMode ? undefined : handleOpenDatePicker}
                disabled={isEditMode}
              >
                <View style={styles.postOptionLeft}>
                  <View style={styles.postOptionIcon}>
                    <ClockIcon width={20} height={20} color={isEditMode ? "#6B7280" : 'rgba(255, 255, 255, 1)'} />
                  </View>
                  <View style={styles.postOptionContent}>
                    <Text style={[styles.postOptionTitle, isEditMode && { color: '#6B7280' }]}>Publishing time</Text>
                    <Text style={[styles.postOptionSubtitle, isEditMode && { color: '#4B5563' }]}>Now</Text>
                  </View>
                </View>
                {!isEditMode && (
                  <View style={styles.postOptionRight}>
                    <ArrowRightIcon width={16} height={16} color="#9CA3AF" />
                  </View>
                )}
              </TouchableOpacity>
            )}

            {/* Privacy */}
            {renderPostOption(
              <EyeIcon width={20} height={20} color="#FFFFFF" />,
              'Who can see this post',
              privacyDisplayText,
              handlePrivacyPress
            )}

            {/* Allow Comments */}
            <View style={styles.switchContainer}>
              <View style={styles.switchLeft}>
                <View style={styles.postOptionIcon}>
                  <CommentIcon width={20} height={20} color="#FFFFFF" />
                </View>
                <Text style={styles.switchText}>Allow commenting</Text>
              </View>
              {/* <Switch
                value={allowComments}
                onValueChange={setAllowComments}
                trackColor={{ false: '#374151', true: '#3B82F6' }}
                thumbColor={allowComments ? '#FFFFFF' : '#9CA3AF'}
              /> */}
              {/* <ToggleSwitchReel value={allowComments} onToggle={handleToggleComments} /> */}
              <ToggleSwitch value={allowComments} isLight={allowComments} onToggle={handleToggleComments} />
            </View>
          </View>
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.actionButtonsContainer}>
          {isEditMode ? (
            <TouchableOpacity
              style={[
                styles.actionButton, 
                styles.publishButton, 
                { flex: 1 },
                (isLoading || editPostMutation.isPending) && styles.disabledButton
              ]}
              onPress={handleSaveEdit}
              disabled={isLoading || editPostMutation.isPending}
            >
              {isLoading || editPostMutation.isPending ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                  <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
                  <Text style={styles.actionButtonText}>Saving...</Text>
                </View>
              ) : (
                <Text style={styles.actionButtonText}>Save</Text>
              )}
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity
                style={[styles.actionButton, styles.previewButton]}
                onPress={handlePreview}
              >
                <Text style={styles.actionButtonText}>Preview</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.publishButton]}
                onPress={handlePublish}
              >
                <Text style={styles.actionButtonText}>Publish</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
        
        {(isLoading || editPostMutation.isPending) && <LoadingModal />}
      </SafeAreaView>

      {/* Reusable Components - Memoized callbacks */}
      <PollReel 
        sheetRef={pollRef} 
        reel={reelData} 
        setReel={handlePollReelChange} 
      />
      
      <AddPeopleReel 
        sheetRef={peopleRef} 
        reel={reelData} 
        setReel={handlePeopleReelChange} 
      />
      
      <WhoCanSeeReel 
        sheetRef={privacyRef} 
        reel={reelData} 
        setReel={handlePrivacyReelChange} 
      />
      
      <AddLocationSheet
        sheetRef={locationRef}
        setLocation={handleLocationSet}
        location={memoizedLocation}
        activeLocation={reelData.location}
        onLocationSave={handleLocationSave}
      />
      {/* Date Picker for Publishing Time */}
      <DatePicker
        modal
        open={isOpenDatePicker}
        date={scheduledDate || new Date()}
        mode='datetime'
        onConfirm={handleDateConfirm}
        onCancel={handleDateCancel}
      />
      {/* Upload / Create progress */}
      <UploadProgressModal
        isVisible={isPublishing}
        progress={uploadProgress}
        message={uploadMessage}
      />
      {isPaidPost && (
        <>
          <Modal
            visible={isPriceModalVisible}
            animationType="slide"
            transparent
            onRequestClose={closePriceModal}
          >
            <View style={styles.modalBackdrop}>
              <View style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                  <TouchableOpacity onPress={closePriceModal}>
                    <CloseIcon width={20} height={20} color="#9CA3AF" />
                  </TouchableOpacity>
                  <Text style={styles.modalTitle}>Set unlock price</Text>
                  <TouchableOpacity onPress={handleSavePrice}>
                    <Text style={styles.modalAction}>Set</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.modalBody}>
                  <Text style={styles.modalLabel}>Choose how much users must pay to unlock this post.</Text>
                  <CustomTextInput
                  keyboardType="decimal-pad"
                  leftIcon={<DollarIconText width={20} height={20} color='rgba(255, 255, 255, 1)' />}
                  value={pendingPrice}
                  onChangeText={setPendingPrice}
                  placeholder="0"
                  placeholderTextColor="#9CA3AF"
                  />
                 
                 
                </View>
              </View>
            </View>
          </Modal>

          <Modal
            visible={isTeaserModalVisible}
            animationType="slide"
            transparent
            onRequestClose={closeTeaserModal}
          >
            <View style={styles.modalBackdrop}>
              <View style={[styles.modalContainer, styles.teaserModalContainer]}>
                <View style={styles.modalHeader}>
                  <TouchableOpacity onPress={closeTeaserModal}>
                    <CloseIcon width={20} height={20} color="#9CA3AF" />
                  </TouchableOpacity>
                  <Text style={styles.modalTitle}>Add teaser</Text>
                  <TouchableOpacity onPress={handleSaveTeaser}>
                    <Text style={styles.modalAction}>Done</Text>
                  </TouchableOpacity>
                </View>
                <View style={[styles.modalBody, { flex: 1 }]}>
                  <TextInput
                    style={styles.teaserInput}
                    value={pendingTeaser}
                    onChangeText={setPendingTeaser}
                    placeholder="Write a caption..."
                    placeholderTextColor="#6B7280"
                    multiline
                    textAlignVertical="top"
                  />
                </View>
                {/* <View className='1px border-t border-brdr-primary-lm'></View>
                <View style={styles.modalActionsRow}>
                  <TouchableOpacity style={styles.modalActionButton}>
                    <GalleryIcon width={20} height={20} color="#FFFFFF" />
                    <Text style={styles.modalActionButtonText}>Media</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.modalActionButton}>
                    <Text style={styles.modalActionButtonHash}>#</Text>
                    <Text style={styles.modalActionButtonText}>Hashtag</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.modalActionButton}>
                    <FileAttachIcon width={18} height={18} color="#FFFFFF" />
                    <Text style={styles.modalActionButtonText}>File</Text>
                  </TouchableOpacity>
                </View> */}
              </View>
            </View>
          </Modal>
        </>
      )}

      {/* Post Preview Modal - card view like profile post with carousel */}
      <Modal
        visible={showPreviewModal}
        animationType="slide"
        onRequestClose={handleClosePreview}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: '#1F2937' }} edges={['top', 'left', 'right']}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleClosePreview}>
              <ArrowLeftIcon width={20} height={20} color="rgba(255, 255, 255, 1)" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Preview</Text>
            <View />
          </View>

          <ScrollView
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 24 }}
          >
            {/* Profile post card - same component as profile/feed.
                Files are already rendered inside this card via ProfilePosts. */}
            {previewPostItem ? (
              <ProfilePosts
                item={previewPostItem}
                refetchPosts={() => {}}
                toggleFeedLike={() => {}}
                toggleFeedSavePost={() => {}}
                toggleFeedFollow={() => {}}
                toggleFeedComents={() => {}}
                toggleFeedRepost={() => {}}
                isInView={true}
                isPreview={true} // Disable interactions for preview
              />
            ) : null}

            {/* Bottom buttons */}
            <View style={[styles.actionButtonsContainer, { marginTop: 24, paddingHorizontal: 16 }]}>
              <TouchableOpacity
                style={[styles.actionButton, styles.previewButton, { flex: 1, marginRight: 8 }]}
                onPress={handleClosePreview}
              >
                <Text style={styles.actionButtonText}>Continue Editing</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.publishButton, { flex: 1, marginLeft: 8 }]}
                onPress={handlePublishFromPreview}
                disabled={isPublishing}
              >
                <Text style={styles.actionButtonText}>Publish</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

export default PostPublishingScreen;