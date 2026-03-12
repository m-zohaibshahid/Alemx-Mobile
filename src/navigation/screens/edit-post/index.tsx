import React, { useCallback, useEffect, useRef, useState, useMemo, memo } from 'react';

import {
  Dimensions,
  Permission,
  PermissionsAndroid,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CameraOptions,
  launchCamera,
  launchImageLibrary
} from 'react-native-image-picker';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import {pick,DocumentPickerResponse, types} from '@react-native-documents/picker';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import LoadingModal from 'components/modals/loading';
import PostGallery from 'components/post-gallery';
import ScreenHeader from 'components/screen-header';
import ToggleSwitch from 'components/toggle-switch';
import TextPrimary from 'components/typography/text-primary';
import IconButton from 'components/icon-button';
import DropdownTagUsers from 'components/dropdown-tag-users';
import GallerySelector, { MediaItem } from 'components/gallery-selector';
import MediaEditor from 'components/media-editor';
import CameraCapture from 'components/camera-capture';
import type { RootStackScreenProps } from 'types/navigation';
import type { LocationDataResponse } from 'types/form/adv-form';
import type { EditPostDataSend } from 'types/services/post';
import type { MediaFile } from '../add-post';
import { IS_ANDROID } from 'lib/constants/platform';
import { requestCameraPermission } from 'lib/utils/camera';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import { isMedia } from 'lib/utils/is-media';
import { isFile } from 'lib/utils/is-file';
import { fetchLocationData } from 'services/location';
import { getOnePost } from 'services/posts/get-one-post';
import { uploadPostImage } from 'services/posts/upload-image';
import { useEditPostMutation } from 'services/posts/mutations';
import useRefetchFeedStories from 'store/is-refetch-feed-stories';
import CameraIcon from 'assets/svgs/camera.svg';
import GalleryIcon from 'assets/svgs/gallery.svg';
import CloseIcon from 'assets/svgs/close.svg';
import AttachIcon from 'assets/svgs/attachment.svg';
import LocationIcon from 'assets/svgs/location.svg';
import FileAttachIcon from 'assets/svgs/fileAttachIcon.svg';
import useUser from 'store/user';
import { bytesToKB } from 'lib/utils/bytes-to-kb';

interface PostData {
  caption: string;
  allow_comments: boolean;
  hashtags: string[];
  post_images: {
    id: number;
    image_id: number;
    post_id: number;
    images: {
      id: number;
      is_paid?: boolean;
      filter?: string | null;
      image_url?: string;
      payment_data?: {
        price: number | null;
        asset: string | null;
      };
    };
  }[];
}

interface PostCustomData {
  caption: string;
  allow_comments: boolean;
  hashtags: string[];
  post_images: MediaFile[];
}

const fileMargin = 12;
const screenHorizontalPadding = 20;
const width = Dimensions.get('screen').width;
const fileWidth = (width - screenHorizontalPadding * 2 - fileMargin) / 2;

function EditPostScreen({
  navigation,
  route
}: RootStackScreenProps<'EditPost'>) {
  const { showSuccess, showError } = useAppToast();
  const postId = route?.params?.postId;
  const [isLoading, setIsLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState<MediaFile | null>(null);
  const ref = useRef<BottomSheetModal>(null);
  const [location, setLocation] = useState<LocationDataResponse | null>(null);
  const [isFilters, setIsFilters] = useState(false);
  const uploadedImageIdsRef = useRef<number[]>([]);
  const [post, setPost] = useState<PostData>();
  const postIDS: number[] =
    post?.post_images.map(postImage => postImage.id) || [];

  const editPostMutation = useEditPostMutation();
  const toggleIsRefetchFeedStories = useRefetchFeedStories(state => state.toggleIsRefetchFeedStories);
  const [isGalleryVisible, setIsGalleryVisible] = useState(false);
  const [isMediaEditorVisible, setIsMediaEditorVisible] = useState(false);
  const [isCameraVisible, setIsCameraVisible] = useState(false);
  const [gallerySelectedItems, setGallerySelectedItems] = useState<MediaItem[]>([]);
  const [selectedMediaItem, setSelectedMediaItem] = useState<MediaItem | null>(null);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [displayMode, setDisplayMode] = useState<'grid' | 'carousel'>('grid');

  const user = useUser(state => state.user);

  const [postData, setPostData] = useState<PostCustomData>({
    caption: '',
    allow_comments: true,
    hashtags: [],
    // file: [],
    post_images: []
  });

  const handleChangeDescr = (value: string) => {
    if (value.length > 2200) return;
    if (postData) {
      setPostData({
        ...postData,
        caption: value
      });
    }
  };

  // ✅ Helper function to extract hashtags from text (matching add-post pattern)
  const extractHashtags = (text: string): string[] => {
    if (!text) return [];
    // Use same pattern as add-post for consistency: match # followed by word chars and spaces
    const hashtagMatches = text.match(/#[\w\s]+/g) || [];
    // Filter out matches that are just "#" or "# " and extract clean hashtag text
    return hashtagMatches
      .map(tag => tag.trim())
      .filter(tag => tag.length > 1) // Must have at least "#" + one character
      .map(tag => tag.slice(1).trim()); // remove leading # and trim spaces
  };

  const toggleAllowComments = () => {
    setPostData(prevState => ({
      ...prevState,
      allow_comments: !prevState.allow_comments
    }));
  };

  const handleSheetPresent = useCallback(() => {
    ref.current?.present();
  }, []);

  const handleSheetDismiss = useCallback(() => {
    ref.current?.dismiss();
  }, []);

  // const handlePickImages = () => {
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

  //         if (postData.post_images.length < 10) {
  //           setPostData(prevContent => ({
  //             ...prevContent,
  //             post_images: [
  //               ...prevContent.post_images,
  //               ...(selectedFiles.map(file => ({
  //                 ...file,
  //                 height: file.height ?? 0,
  //                 width: file.width ?? 0
  //               })) as MediaFile[])
  //             ]
  //           }));
  //         } else {
  //           showError(
  //             'You have already selected the maximum amount of media content'
  //           );
  //         }
  //       }
  //     }
  //   );
  // };

  const handlePickImages = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        selectionLimit: 0
      },
      response => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
          return;
        }

        if (response.errorCode) {
          console.error('Image picker error: ', response.errorMessage);
          return;
        }

        const allowedImageTypes = [
          'image/jpeg',
          'image/jpg',
          'image/png',
          'image/gif',
          'image/webp'
        ];

        const validAssets = (response.assets ?? []).filter(asset => {
          const fileSizeMB = (asset.fileSize ?? 0) / (1024 * 1024);

          if (!allowedImageTypes.includes(asset.type ?? '')) {
            showError(`Unsupported image type: ${asset.type}`);
            return false;
          }

          if (fileSizeMB > 30) {
            showError('Maximum photo size — 30MB');
            return false;
          }

          return true;
        });

        if (validAssets.length === 0) return;

        const selectedFiles = validAssets.map(asset => ({
          id: generateUniqueId(),
          uri: asset.uri,
          fileName: asset.fileName,
          fileSize: asset.fileSize,
          type: asset.type,
          width: asset.width ?? 0,
          height: asset.height ?? 0,
          brightness: 1,
          contrast: 1,
          saturation: 1,
          sharpness: 0,
          rotation: 0,
          colorHue: 0
        }));

        const totalImages = postData.post_images.length + selectedFiles.length;

        if (totalImages <= 10) {
          setPostData(prevContent => ({
            ...prevContent,
            post_images: [
              ...prevContent.post_images,
              ...(selectedFiles as MediaFile[])
            ]
          }));
        } else {
          showError(
            'You have already selected the maximum amount of media content'
          );
        }
      }
    );
  };

  const handleChooseCamera = useCallback(async (type: 'photo' | 'video') => {
    if (IS_ANDROID) {
      await requestCameraPermission();
    }

    try {
      const options = {
        mediaType: type === 'photo' ? 'photo' : 'video',
        presentationStyle: 'fullScreen'
      };

      const result = await launchCamera(options as CameraOptions);
      const selectedFiles = result?.assets
        ? result.assets.map(asset => ({
            id: generateUniqueId(),
            uri: asset.uri,
            fileName: asset.fileName,
            fileSize: asset.fileSize,
            type: asset.type,
            width: asset.width,
            height: asset.height,
            brightness: 1,
            contrast: 1,
            saturation: 1,
            sharpness: 0,
            rotation: 0,
            colorHue: 0
          }))
        : [];

      if (selectedFiles.length > 0) {
        setPostData(prevContent => ({
          ...prevContent,
          post_images: [
            ...prevContent.post_images,
            ...(selectedFiles.map(file => ({
              ...file,
              height: file.height ?? 0,
              width: file.width ?? 0
            })) as MediaFile[])
          ]
        }));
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
  }, []);

  function handleSheetItemPress(type: 'photo' | 'gallery' | 'video') {
    handleSheetDismiss();

    type === 'gallery' && handlePickImages();
    type === 'photo' && handleChooseCamera('photo');
    type === 'video' && handleChooseCamera('video');
  }

  const handlePhotoCLick = (value: MediaFile) => {
    if (value) {
      if (value.id === activePhoto?.id) {
        setActivePhoto(null);
      } else {
        setActivePhoto(value);
      }
    }
  };

  const handlePickFiles = async (isFree: boolean) => {
    try {
      const response = await pick({
        type: [types.allFiles],
        allowMultiSelection: true
      });

      const fileData = response.map(
        (file: DocumentPickerResponse) => ({
          id: generateUniqueId(),
          fileSize: file.size,
          fileName: file.name,
          type: file.type,
          uri: file.uri,
          height: 0,
          width: 0,

          brightness: 1,
          contrast: 1,
          saturation: 1,
          sharpness: 0,
          rotation: 0,
          colorHue: 0
        })
      );

      if (postData.post_images.length < 10) {
        setPostData(prevContent => ({
          ...prevContent,
          post_images: [
            ...((prevContent.post_images ?? []) as MediaFile[]),
            ...(fileData as MediaFile[])
          ]
        }));
      } else {
        showError(
          'You have already selected the maximum amount of media content'
        );
      }
    } catch (err) {
        console.error('File picker error: ', err);
    }
  };

  const addLocationToPost = async (latitude: number, longitude: number) => {
    try {
      const data = await fetchLocationData(latitude, longitude);
      setLocation(data);

      navigation.goBack();

      showSuccess('Location added successfully');
    } catch (error) {
      showError('Failed to fetch location data');
    }
  };

  async function handleOpenSheet() {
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
      location: location
    });
  }

  const updatePhoto = (updatedPhoto: MediaFile) => {
    setPostData(prev => ({
      ...prev,
      post_images: prev.post_images.map(item =>
        item.id === updatedPhoto.id ? updatedPhoto : item
      )
    }));
    setActivePhoto(updatedPhoto);
    setIsFilters(false);
  };

  const handleRemoveImage = (id: string) => {
    setPostData(prevData => ({
      ...prevData,
      post_images: prevData.post_images.filter(image => image.id !== id)
    }));
  };

  const handleRemoveFiles = (id: string) => {
    setPostData(prevData => ({
      ...prevData,
      post_images: prevData.post_images.filter(file => file.id !== id)
    }));
  };

  async function handleEditPost() {
    // ✅ Prevent multiple submissions
    if (editPostMutation.isPending || isLoading) {
      return;
    }

    try {
      setIsLoading(true);
      const newImages: MediaFile[] = [];

      const postImages = postData.post_images.map(postImage => {
        const matchingImage =
          post &&
          post.post_images.find(
            tempImage => tempImage.id === parseFloat(postImage.id)
          );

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
            brightness: postImage.brightness,
            contrast: postImage.contrast,
            saturation: postImage.saturation,
            sharpness: postImage.sharpness,
            blur: postImage.blur,
            rotation: postImage.rotation,
            shadow: postImage.shadow,
            colorHue: postImage.colorHue
          });

          return {
            images: {
              id: postImage.id
            }
          };
        }
      });

      // Upload new images first
      if (newImages.length > 0) {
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

        for (const image of newImages) {
          await uploadImage(image, false);
        }
      }

      // Update post images with uploaded IDs
      const finalPostImages = postImages.map(postImage => {
        if (
          postImage.images &&
          newImages.find(image => image.id === postImage.images.id)
        ) {
          const newImageId = uploadedImageIdsRef.current.shift();
          postImage.images.id = newImageId as number;
        }
        return postImage;
      });

      // ✅ Extract hashtags from caption text
      const extractedHashtags = extractHashtags(postData.caption);

      const finalPost: EditPostDataSend = {
        caption: postData.caption,
        allow_comments: postData.allow_comments,
        post_images: finalPostImages as any,
        hashtags: extractedHashtags,
        location: (location
          ? {
              name: location?.name || '',
              city: location?.address?.city || '',
              state: location?.address?.state || '',
              country: location?.address?.country || '',
              latitude: parseFloat(location?.lat as string),
              longitude: parseFloat(location?.lon as string)
            }
          : null) as any,
        is_paid: false
      };

      // ✅ Use mutation hook for optimistic updates and moving post to top
      editPostMutation.mutate({ data: finalPost, postId }, {
        onSuccess: () => {
          toggleIsRefetchFeedStories();
          showSuccess('Post updated successfully!');
          navigation.goBack();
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
    }
  }

  function handleUserSelect(user: string) {
    if (postData) {
      setPostData(prevContent => ({
        ...prevContent!,
        caption: prevContent?.caption?.replace(/@\w*$/, '') + `@${user} `
      }));
    }
  }

  // New handlers for the new design
  const handleOpenGallery = () => {
    setIsGalleryVisible(true);
  };

  const handleCloseGallery = () => {
    setIsGalleryVisible(false);
    setGallerySelectedItems([]);
  };

  const handleGallerySelect = (selectedItems: MediaItem[]) => {
    setGallerySelectedItems(selectedItems);
  };

  const handleOpenCamera = () => {
    setIsCameraVisible(true);
  };

  const handleCloseCamera = () => {
    setIsCameraVisible(false);
  };

  const handleCameraCapture = (uri: string, type: 'photo' | 'video') => {
    const mediaFile: MediaFile = {
      id: generateUniqueId(),
      uri: uri,
      fileName: `camera_${Date.now()}.${type === 'photo' ? 'jpg' : 'mp4'}`,
      fileSize: 0,
      width: 0,
      height: 0,
      type: type === 'photo' ? 'image/jpeg' : 'video/mp4',
      brightness: 1,
      contrast: 1,
      saturation: 1,
      sharpness: 0,
      rotation: 0,
      colorHue: 0
    };

    setPostData(prevContent => ({
      ...prevContent,
      post_images: [...prevContent.post_images, mediaFile]
    }));
  };

  const handleOpenMediaEditor = (mediaItem: MediaItem) => {
    const index = gallerySelectedItems.findIndex(item => item.id === mediaItem.id);
    setCurrentMediaIndex(index >= 0 ? index : 0);
    setSelectedMediaItem(mediaItem);
    setIsMediaEditorVisible(true);
  };

  const handleCloseMediaEditor = () => {
    setIsMediaEditorVisible(false);
    setSelectedMediaItem(null);
  };

  const handleSaveEditedMedia = (editedMedia: MediaItem | MediaItem[]) => {
    const mediaItems = Array.isArray(editedMedia) ? editedMedia : [editedMedia];
    
    const mediaFiles: MediaFile[] = mediaItems.map(item => ({
      id: item.id,
      uri: item.uri,
      fileName: item.fileName,
      fileSize: item.fileSize,
      width: item.width || 0,
      height: item.height || 0,
      type: item.type,
      brightness: 1,
      contrast: 1,
      saturation: 1,
      sharpness: 0,
      rotation: 0,
      colorHue: 0
    }));

    setPostData(prevContent => ({
      ...prevContent,
      post_images: [...prevContent.post_images, ...mediaFiles]
    }));

    setIsGalleryVisible(false);
    setIsMediaEditorVisible(false);
    setGallerySelectedItems([]);
    setSelectedMediaItem(null);
  };

  const handleEditMediaFromGallery = (mediaItems: MediaItem[]) => {
    setGallerySelectedItems(mediaItems);
    setCurrentMediaIndex(0);
    setSelectedMediaItem(mediaItems[0] || null);
    setIsMediaEditorVisible(true);
  };

  const handleOpenHashtagModal = () => {
    // ✅ Add "#" to caption, with a space if caption exists and doesn't end with space
    const currentCaption = postData.caption || '';
    const needsSpace = currentCaption.length > 0 && !currentCaption.endsWith(' ') && !currentCaption.endsWith('\n');
    const newDescription = needsSpace ? `${currentCaption} #` : `${currentCaption}#`;
    setPostData(prevContent => ({
      ...prevContent,
      caption: newDescription
    }));
  };

  const handleNextMedia = () => {
    if (currentMediaIndex < gallerySelectedItems.length - 1) {
      const nextIndex = currentMediaIndex + 1;
      setCurrentMediaIndex(nextIndex);
      const nextMedia = gallerySelectedItems[nextIndex];
      if (nextMedia) {
        setSelectedMediaItem(nextMedia);
      }
    }
  };

  const handlePreviousMedia = () => {
    if (currentMediaIndex > 0) {
      const prevIndex = currentMediaIndex - 1;
      setCurrentMediaIndex(prevIndex);
      const prevMedia = gallerySelectedItems[prevIndex];
      if (prevMedia) {
        setSelectedMediaItem(prevMedia);
      }
    }
  };

  const toggleViewImage = (mode: 'grid' | 'carousel') => {
    setDisplayMode(mode);
  };

  // ✅ Memoize media images to prevent unnecessary recalculations
  const mediaImages = useMemo(() => 
    postData.post_images.filter(image => isMedia(image.uri)),
    [postData.post_images]
  );
  
  // Use a separate state for carousel navigation in the display
  const [displayMediaIndex, setDisplayMediaIndex] = useState(0);
  
  // Sync displayMediaIndex when mediaImages change
  useEffect(() => {
    if (displayMediaIndex >= mediaImages.length && mediaImages.length > 0) {
      setDisplayMediaIndex(mediaImages.length - 1);
    }
    if (mediaImages.length === 0) {
      setDisplayMediaIndex(0);
    }
  }, [mediaImages.length, displayMediaIndex]);
  const fetchPost = useCallback(async () => {
    try {
      const response = await getOnePost(postId);

      if (response?.data?.post) {
        const post = response.data.post;
        let combinedCaption = post.caption || '';
        if (post.hashtags && post.hashtags.length > 0) {
          const existingHashtagsInCaption = extractHashtags(combinedCaption);
          const hashtagsToAdd = post.hashtags.filter(
            tag => !existingHashtagsInCaption.includes(tag)
          );
          if (hashtagsToAdd.length > 0) {
            const hashtagsText = hashtagsToAdd.map(tag => `#${tag}`).join(' ');
            combinedCaption = combinedCaption 
              ? `${combinedCaption} ${hashtagsText}` 
              : hashtagsText;
          }
        }

        const transformedPost: PostCustomData = {
          caption: combinedCaption,
          allow_comments: post.allow_comments,
          hashtags: [], // ✅ Hashtags will be extracted from caption when saving
          post_images:
            post.post_images?.map(image => {
              const isImage = isFile(image.images?.image_url);
              const fileType = image.images.image_url
                .split('.')
                .pop()
                ?.toUpperCase();
              const fileName = `${
                image.images.image_url.split('/').pop()?.split('.')[0]
              }.${fileType?.toLowerCase()}`;

              return {
                id: image.id.toString(),
                uri: image.images?.image_url || '',
                fileName: isImage ? fileName : '',
                fileSize: 0,
                type:
                  isImage && fileType
                    ? `image/${fileType.toLowerCase()}`
                    : '',
                width: 0,
                height: 0,
                brightness: 1,
                contrast: 1,
                saturation: 1,
                sharpness: 0,
                rotation: 0,
                colorHue: 0
              };
            }) || []
        };

        setPostData(transformedPost);
        setPost(post);
        if (response?.data?.post?.location) {
          setLocation({
            lat: response?.data?.post?.location?.latitude.toString(),
            lon: response?.data?.post?.location?.longitude.toString(),
            name: response?.data?.post?.location?.name,
            address: {
              city: response?.data?.post?.location?.city,
              state: response?.data?.post?.location?.state,
              country: response?.data?.post?.location?.country
            }
          });
        }
      } else {
        console.error('Incorrect response structure:', response);
      }
    } catch (error) {
      console.error('Error loading the post:', error);
    } finally {
      setIsLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  return isLoading ? (
    <LoadingModal />
  ) : (
    <>
      {!isFilters ? (
        <View className='flex-1 bg-dm-primary'>
          <SafeAreaView className='flex-1' edges={['top', 'left', 'right']}>
            {/* Header */}
            <View className='flex-row items-center justify-between px-4 py-3'>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <CloseIcon width={18} height={18} color="#FFFFFF" />
              </TouchableOpacity>
              <Text className='text-xl relative left-4 font-int-medium font-medium text-white'>
                Edit post
              </Text>
              <TouchableOpacity
                onPress={() => {
                  // Convert MediaFile[] to MediaItem[] format
                  const mediaItems: any[] = mediaImages.map(media => ({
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

                  // Build initial tagged people from existing post (if any)
                  const initialTaggedPeople =
                    (post as any)?.people && Array.isArray((post as any).people)
                      ? (post as any).people
                          .map((p: any) => p.user_id)
                          .filter((id: any) => id !== undefined && id !== null)
                          .map((id: any) => String(id))
                      : [];

                  // Build initial poll data from existing post.poll (if present)
                  const initialPoll =
                    (post as any)?.poll
                      ? {
                          question: (post as any).poll.question || '',
                          variants:
                            ((post as any).poll.options || []).map(
                              (opt: any) => opt.option_text
                            ) || [],
                          anonymousPoll: !!(post as any).poll.anonymous,
                          multipleAnswers: !!(post as any).poll.multiple_choice,
                          disableVoteChange: !!(post as any).poll.vote_change,
                          endTime: (post as any).poll.end_time
                            ? new Date((post as any).poll.end_time)
                            : null
                        }
                      : undefined;

                  navigation.navigate('PostPublishing', {
                    media: mediaItems,
                    description: postData.caption,
                    hashtags: postData.hashtags,
                    location: location
                      ? {
                          name: location.name || '',
                          address: location.display_name || `${location.address?.city || ''}, ${location.address?.country || ''}`.trim()
                        }
                      : undefined,
                    allowComments: postData.allow_comments,
                    privacy: 'EVERYONE' as const,
                    publishingTime: 'NOW' as const,
                    // Pre-populate tagged people & poll when editing an existing post
                    taggedPeople: initialTaggedPeople,
                    poll: initialPoll,
                    postId: postId,
                    editMode: true,
                    editPostData: {
                      post_images: postData.post_images,
                      hashtags: postData.hashtags,
                      location: location,
                      originalPost: post
                    }
                  } as any);
                }}
                disabled={isLoading || editPostMutation.isPending || (mediaImages.length === 0 && !postData.caption.trim())}
                className='px-4 py-2 rounded-lg relative left-3'
              >
                <Text className={`text-base font-normal ${(mediaImages.length === 0 && !postData.caption.trim()) ? 'text-gray-1-alpha' : 'text-white'}`}>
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
              {/* Edit mode: only caption / hashtags, no media preview block */}
              <View className='px-4 py-2 flex-1'>
                <View className='relative h-[200px] rounded-lg overflow-hidden'>
                  <ScrollView showsVerticalScrollIndicator={true} nestedScrollEnabled={true}>
                    <View className='relative'>
                      {/* Background text with hashtag highlighting */}
                      <View 
                        className='p-4' 
                        pointerEvents="none" 
                        style={{ zIndex: 0 }}
                      >
                          {postData.caption ? (
                          <Text
                            style={{ 
                              lineHeight: 24,
                              fontSize: 18,
                            }}
                            accessible={false}
                          >
                            {postData.caption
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
                      
                      {/* Transparent TextInput for typing */}
                      <TextInput
                        className='absolute inset-0 bg-transparent p-4'
                        placeholder=""
                        value={postData.caption}
                        onChangeText={handleChangeDescr}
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
                  <DropdownTagUsers
                    st='top-[-80px] left-4 z-10 pr-8'
                    valueSearch={postData?.caption}
                    onSelectUser={handleUserSelect}
                    direction='down'
                  />
                </View>
              </View>


              {/* Attached Files Display */}
              {postData.post_images.filter(image => isFile(image.uri)).length > 0 && (
                <View className='px-4 py-2'>
                  {postData.post_images
                    .filter(image => isFile(image.uri))
                    .map((file) => (
                      <View key={file.id} className='flex-row items-center justify-between bg-gray-800 rounded-lg p-3 mb-2'>
                        <View className='flex-row items-center flex-1'>
                          <AttachIcon width={20} height={20} color="#FFFFFF" />
                          <View className='ml-3 flex-1'>
                            <Text className='text-white font-medium'>{file.fileName}</Text>
                            <Text className='text-gray-400 text-sm'>{file.type?.split('/')?.[1]} • {file.fileSize ? `${bytesToKB(file.fileSize)} KB` : '0 KB'}</Text>
                          </View>
                        </View>
                        <TouchableOpacity onPress={() => handleRemoveFiles(file.id)}>
                          <CloseIcon width={20} height={20} color="#FFFFFF" />
                        </TouchableOpacity>
                      </View>
                    ))}
                </View>
              )}

              {/* Allow Comments Toggle */}
            <View className='flex flex-row items-center justify-between my-6 mx-4 border-t border-b border-blue-2 py-5 px-4'>
              <Text className='text-sm font-inter font-normal text-gray-5'>
                Allow comments
              </Text>
              <ToggleSwitch
                value={postData?.allow_comments}
                onToggle={toggleAllowComments}
              />
            </View>

              {/* Location Display */}
            {location && (
                <View className='flex-row items-center mx-4 mt-4 mb-4'>
                <LocationIcon color='white' />
                <View className='flex-col ml-3 mr-[50px]'>
                  <Text
                    className='font-sans font-normal text-base text-lm-primary'
                    numberOfLines={1}
                    ellipsizeMode='tail'>
                    {location.address.city
                      ? `${location.address.city}, ${location.address.country}`
                      : location.address.country}
                  </Text>
                  {location.display_name && (
                    <Text
                      numberOfLines={1}
                      ellipsizeMode='tail'
                      className='font-sans font-normal text-sm text-gray-21'>
                      {location.display_name}
                    </Text>
                  )}
                </View>
                <IconButton
                  onPress={() => setLocation(null)}
                  className='absolute right-0'>
                  <CloseIcon />
                </IconButton>
              </View>
            )}
          </ScrollView>

            {/* Action Bar */}
            <View className='flex-row items-center justify-start gap-3 px-4 py-4 border-t border-gray-700'>
              {/* In Edit Post we only allow caption/hashtag changes - media & files stay read-only */}
            <TouchableOpacity
                className='flex-row items-center px-3 py-3 bg-dark-greyish/40 rounded-xl opacity-60'
                disabled
              >
                <GalleryIcon width={20} height={20} color="#6B7280" />
                <Text className='text-gray-400 ml-2 font-medium'>Media</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
                className='flex-row items-center px-3 py-2 bg-dark-greyish rounded-xl'
                onPress={handleOpenHashtagModal}
              >
                <Text className='text-white text-lg font-bold'>#</Text>
                <Text className='text-white ml-2 font-medium'>Hashtag</Text>
              </TouchableOpacity>
            
              <TouchableOpacity
                className='flex-row items-center px-3 py-3 bg-dark-greyish/40 rounded-lg opacity-60'
                disabled
              >
                <FileAttachIcon width={16} height={16} color="#6B7280" />
                <Text className='text-gray-400 ml-2 font-medium'>File</Text>
            </TouchableOpacity>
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
            onSave={handleSaveEditedMedia}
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

          {/* Legacy ActionSheet for backward compatibility */}
          <ActionSheet ref={ref} height={250} title='Choose'>
            <TouchableOpacity
              className='flex-row items-center mt-5'
              onPress={() => {
                handleSheetItemPress('gallery');
              }}>
              <GalleryIcon width={20} height={20} />
              <TextPrimary className='ml-3'>Choose from gallery</TextPrimary>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-row items-center mt-6'
              onPress={() => handleSheetItemPress('photo')}>
              <CameraIcon width={20} height={20} />
              <TextPrimary className='ml-3'>Take a shot</TextPrimary>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-row items-center mt-6'
              onPress={() => handleSheetItemPress('video')}>
              <CameraIcon width={20} height={20} />
              <TextPrimary className='ml-3'>Capture Video</TextPrimary>
            </TouchableOpacity>
          </ActionSheet>
        </View>
      ) : (
        <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
          <ScreenHeader
            title='Edit photo'
            customHandle={() => setIsFilters(false)}
          />
          <PostGallery photo={activePhoto} onSave={updatePhoto} />
        </SafeAreaView>
      )}
    </>
  );
}

export default EditPostScreen;
