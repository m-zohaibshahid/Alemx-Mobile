import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  Animated,
  Dimensions,
  ScrollView,
  Text,
  TextInput as TextInputRN,
  TouchableOpacity,
  View
} from 'react-native';

import { useNavigation, useRoute } from '@react-navigation/native';
import { useForm } from 'react-hook-form';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { zodResolver } from '@hookform/resolvers/zod';
import MultiSlider from '@ptomasroos/react-native-multi-slider';
import * as DocumentPicker from '@react-native-documents/picker';

import {
  CameraOptions,
  launchCamera,
  launchImageLibrary
} from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import ReanimatedCarousel from 'react-native-reanimated-carousel';

import AddPostLocation from 'components/add-post-location';
import AdvDropDown from 'components/adv-dropdown';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import Caption from 'components/typography/caption';
import DescriptionPost from 'components/description-post';
import GalleryViewer from 'components/gallery-viewer';
import HashtagsPost from 'components/hashtags-post';
import IconButton from 'components/icon-button';
import PostMediaBtns from 'components/post-media-btns';
import ScreenHeader from 'components/screen-header';
import TextPrimary from 'components/typography/text-primary';
import TextInput from 'components/form/text-input';
import PostGallery from 'components/post-gallery';
import UserAvatar from 'components/avatar/user';
import ImageWithFilters from 'components/photo-filters';
import LoadingModal from 'components/modals/loading';

import { fetchLocationData } from 'services/location';
import { getOneCampaing } from 'services/adv/get-one-campaing';
import { editAdv } from 'services/adv/edit-adv';
import { uploadPostImage } from 'services/posts/upload-image';
import useCampaings from 'services/adv/get-campaings';

import { advSchema } from 'lib/validations/adv-data';
import { bytesToKB } from 'lib/utils/bytes-to-kb';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import { requestCameraPermission } from 'lib/utils/camera';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { CustomMarker } from 'lib/constants/purchased-content-filter';
import { IS_ANDROID } from 'lib/constants/platform';
import { getAccessToken } from 'lib/utils/user';
import { capitalizeFirstLetter } from 'lib/utils/capitalize-first-letter';
import { advInterestsData } from 'lib/constants/adv-interests';
import { isVideo } from 'lib/utils/is-video';
import { isFile } from 'lib/utils/is-file';
import {
  formatAdvTargetAction,
  formatTimesToRepeat,
  parseAdvTargetAction,
  parseTimesToRepeat
} from 'lib/utils/types-adv-fields';

import { MediaFile } from 'navigation/screens/add-post';
import type { AdvData, LocationDataResponse } from 'types/form/adv-form';
import type { RootStackScreenProps } from 'types/navigation';
import type { EditAdvDataSend } from 'types/services/adv';
import useUser from 'store/user';

import AttachIcon from 'assets/svgs/attachment.svg';
import CameraIcon from 'assets/svgs/camera.svg';
import CloseIcon from 'assets/svgs/close.svg';
import GalleryIcon from 'assets/svgs/gallery.svg';
import StyledVideo from 'components/styled/video';

const fileMargin = 12;
const screenHorizontalPadding = 20;
const width = Dimensions.get('screen').width;
const fileWidth = (width - screenHorizontalPadding * 2 - fileMargin) / 2;
const animationDuration = 10000;
const itemWidth = width * 0.875;

function EditAdvScreen({ route }: RootStackScreenProps<'EditAdv'>) {
  const {
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors }
  } = useForm<AdvData>({
    resolver: zodResolver(advSchema),
    defaultValues: {
      userLocation: '',
      descr: '',
      hastags: [],
      totalCost: 0,
      targetAction: 'Reach',
      repeatForUser: 'Once',
      gender: 'All',
      placeToPublish: 'Feed',
      uniqueUsers: 0,
      interests: [],
      file: [],
      location: null,
      minAge: 18,
      maxAge: 100
    }
  });
  const advId = route?.params?.advId;
  console.log('advId: ' + advId);
  const [activePhoto, setActivePhoto] = useState<MediaFile | null>(null);
  const ref = useRef<BottomSheetModal>(null);
  const [ageRange, setAgeRange] = useState([18, 100]);
  const [minAge, maxAge] = useMemo(() => ageRange, [ageRange]);
  const [activeScreen, setActiveScreen] = useState<'Add' | 'Edit' | 'Preview'>(
    'Add'
  );
  const user = useUser(state => state.user);
  const [activeSlide, setActiveSlide] = useState(0);
  const [progressAnim] = useState(new Animated.Value(0));
  const [isLoading, setIsLoading] = useState(false);
  const uploadedImageIdsRef = useRef<number[]>([]);
  const postImageIDS: number[] =
    watch('media')?.map(postImage => Number(postImage.id)) || [];
  const postFileIDS: number[] =
    watch('file')?.map(postFile => Number(postFile.id)) || [];
  const navigation = useNavigation();
  const [notTouchImages, setNotTouchImages] = useState<
    {
      id: number;
      image_id: number;
      post_id: number;
      images: {
        id: number;
        is_paid: boolean;
        filters: string;
        image_url: string;
        payment_data: {
          price: number | null;
          asset: string | null;
        };
      };
    }[]
  >([]);
  const { refetch } = useCampaings();

  function handleChangeDescr(descr: string) {
    setValue('descr', descr);
  }

  function handleAddHashtag(hashtag: string) {
    const currentHashtags = watch('hastags') || [];
    setValue('hastags', [...currentHashtags, hashtag]);
  }

  function handleRemoveHashtag(index: number) {
    const currentHashtags = watch('hastags') || [];
    const updatedHashtags = currentHashtags.filter((_, i) => i !== index);
    setValue('hastags', updatedHashtags);
  }

  const handleSheetDismiss = useCallback(() => {
    ref.current?.dismiss();
  }, []);

  const handleSheetPresent = useCallback(() => {
    ref.current?.present();
  }, []);

  function handlePickImages() {
    launchImageLibrary(
      {
        mediaType: 'photo',
        selectionLimit: 0
      },
      response => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          console.error('Image picker error: ', response.errorMessage);
        } else {
          const selectedFiles = response.assets
            ? response.assets.map(asset => ({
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

          if (
            (watch('media')?.length || 0) +
              (watch('file')?.length || 0) +
              selectedFiles.length <=
            10
          ) {
            const currentMedia = watch('media') || [];

            const validSelectedFiles = selectedFiles.map(file => ({
              ...file,
              uri: file.uri ?? '',
              width: file.width ?? 0,
              height: file.height ?? 0
            }));

            setValue('media', [...currentMedia, ...validSelectedFiles]);
          } else {
            showErrorToast(
              'You have already selected the maximum amount of media in free content'
            );
          }
        }
      }
    );
  }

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
        if (
          ((selectedFiles.length > 0 && watch('media')?.length) || 0) +
            (watch('file')?.length || 0) +
            selectedFiles.length <=
          10
        ) {
          const currentMedia = watch('media') || [];
          setValue('media', [...currentMedia, ...selectedFiles] as MediaFile[]);
        } else {
          showErrorToast(
            'You have already selected the maximum amount of media in free content'
          );
        }
      }

      if (result.errorCode) {
        showErrorToast('Camera cannot be used on this device');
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

  function handlePhotoCLick(value: MediaFile) {
    if (value) {
      if (value.id === activePhoto?.id) {
        setActivePhoto(null);
      } else {
        setActivePhoto(value);
      }
    }
  }

  function handleRemoveImage(id: string) {
    const currentMedia = watch('media') || [];
    const updatedMedia = currentMedia.filter(image => image.id !== id);

    setValue('media', updatedMedia);
  }

  function handleRemoveFiles(id: string) {
    const currentFiles = watch('file') || [];
    const updatedFiles = currentFiles.filter(file => file.id !== id);

    setValue('file', updatedFiles);
  }

  async function handlePickFiles() {
    try {
      const response = await DocumentPicker.pick({
        type: [
          DocumentPicker.types.doc,
          DocumentPicker.types.pdf,
          DocumentPicker.types.xls,
          DocumentPicker.types.ppt
        ],
        allowMultiSelection: true
      });

      const fileData = response.map(
        (file: DocumentPicker.DocumentPickerResponse) => ({
          id: generateUniqueId(),
          fileSize: file.size,
          fileName: file.name,
          type: file.type,
          uri: file.uri,
          height: 0,
          width: 0
        })
      );

      if (
        (watch('media')?.length || 0) +
          (watch('file')?.length || 0) +
          fileData.length <=
        10
      ) {
        const currentFiles = watch('file') || [];

        const validFileData = fileData.map(file => ({
          id: file.id,
          uri: file.uri ?? '',
          fileSize: file.fileSize ?? 0,
          fileName: file.fileName ?? '',
          type: file.type ?? '',
          width: file.width ?? 0,
          height: file.height ?? 0
        }));

        setValue('file', [...currentFiles, ...validFileData]);
      } else {
        showErrorToast(
          'You have already selected the maximum amount of media in free content'
        );
      }
    } catch (err) {
        console.error('File picker error: ', err);
    }
  }

  async function addLocationToPost(latitude: number, longitude: number) {
    try {
      const data = await fetchLocationData(latitude, longitude);
      setValue('location', data);

      navigation.goBack();

      showSuccessToast('Location added successfully');
    } catch (error) {
      showErrorToast('Failed to fetch location data');
    }
  }

  function handleOpenSheet() {
    navigation.navigate('AddLocation', {
      handleSaveLocation: addLocationToPost,
      location: watch('location')
    });
  }

  function handlePickTargetAction(value: string) {
    setValue('targetAction', value as 'Reach' | 'Engagement' | 'Go to profile');
  }

  function handlePickRepeatForUser(value: string) {
    setValue(
      'repeatForUser',
      value as 'Once' | 'Twice a week' | 'Three times a week'
    );
  }

  function handlePickGender(value: string) {
    setValue('gender', value as 'All' | 'Male' | 'Female');
  }

  function handlePickUserLocation(value: string) {
    setValue('userLocation', value as string);
  }

  function handlePickPlaceToPublish(value: string) {
    setValue('placeToPublish', value as 'Feed' | 'Post' | 'Story');
  }

  function handleClickAttention(value: string) {
    const currentInterests = watch('interests') || [];

    const updatedInterests = currentInterests.includes(value)
      ? currentInterests.filter(interest => interest !== value)
      : [...currentInterests, value];

    setValue('interests', updatedInterests);
  }

  function handleChangeUniqueUsers(value: string) {
    let numericValue = parseInt(value, 10) || 0;
    numericValue = Math.min(numericValue, 10000);
    setValue('uniqueUsers', numericValue);
  }

  const updatePhoto = (updatedPhoto: MediaFile) => {
    const currentMedia = watch('media') || [];

    setValue(
      'media',
      currentMedia.map(item =>
        item.id === updatedPhoto.id ? updatedPhoto : item
      )
    );

    setActivePhoto(updatedPhoto);
    setActiveScreen('Add');
  };

  function handleClickPreview() {
    const media = watch('media');

    if (!media || media.length === 0) {
      showErrorToast('The campaign must contain at least one photo');
      return;
    }

    setActiveScreen('Preview');
    startAnimation();
  }

  const renderPreviewItem = ({ item }: { item: MediaFile }) => {
    return (
      <View
        className={`${
          IS_ANDROID ? 'ml-[35px] mr-[36px]' : 'ml-[27px] mr-[32px]'
        } min-h-[367px] rounded-full`}>
        {isVideo(item?.uri) ? (
          <StyledVideo
            source={{ uri: item?.uri }}
            style={{
              width: itemWidth + 8,
              height: '100%'
            }}
            resizeMode='cover'
            repeat
            controls={false}
            className='rounded-2xl overflow-hidden'
            volume={1}
          />
        ) : (
          <ImageWithFilters
            photo={item}
            brightness={item.brightness as number}
            contrast={item.contrast as number}
            saturation={item.saturation as number}
            sharpness={item.sharpness as number}
            rotation={item.rotation as number}
            colorHue={item.colorHue as number}
            height={367}
            minHeight={367}
          />
        )}
      </View>
    );
  };

  function startAnimation() {
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: animationDuration,
      useNativeDriver: false
    }).start();
  }

  function handleClickBackToAdd() {
    setActiveScreen('Add');
    progressAnim.setValue(0);
  }

  const editCampaign = async (data: AdvData) => {
    if (!data.name) {
      showErrorToast('Campaign name is required');
      return;
    }

    try {
      setIsLoading(true);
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

      if (data.media && data.media.length > 0) {
        const validPostImageIDs = postImageIDS
          .filter(id => id !== null)
          .map(id => id.toString());

        for (const image of data.media) {
          if (!validPostImageIDs.includes(image.id.toString())) {
            await uploadImage(image, false);
          }
        }
      }

      if (data.file && data.file.length > 0) {
        const validPostFileIDs = postFileIDS
          .filter(id => id !== null)
          .map(id => id.toString());

        for (const file of data.file) {
          if (!validPostFileIDs.includes(file.id)) {
            await uploadImage(file, false);
          }
        }
      }

      const uploadedImageIds = [
        ...uploadedImageIdsRef.current.filter(Boolean),
        ...postImageIDS.filter(Boolean),
        ...postFileIDS.filter(Boolean)
      ];

      uploadedImageIdsRef.current = uploadedImageIds;

      if (uploadedImageIdsRef.current.length > 0) {
        const formattedInterests =
          data.interests?.length > 0
            ? `{"interests": [${data.interests
                .map((interest: string) => `"${interest}"`)
                .join(', ')}]}`
            : '{}';

        const images = [];

        const validPostImageIDs = postImageIDS.filter(
          id => id !== null && id !== undefined
        );
        const validPostFileIDs = postFileIDS.filter(
          id => id !== null && id !== undefined
        );

        const remainingImages = notTouchImages.filter(image => {
          return (
            image.id !== undefined &&
            (validPostImageIDs.includes(image.id) ||
              validPostFileIDs.includes(image.id))
          );
        });

        const existingIds = new Set(remainingImages.map(image => image.id));

        const uploadedImages = uploadedImageIdsRef.current
          .filter(id => !existingIds.has(id))
          .map(id => ({ images: { id } }));

        images.push(...remainingImages, ...uploadedImages);

        const advData: EditAdvDataSend = {
          post: {
            caption: data.descr,
            hashtags: data.hastags ? data.hastags : [],
            location: data.location
              ? {
                  name: data.location.name,
                  city: data.location.address.city,
                  state: data.location.address.state,
                  country: data.location.address.country,
                  latitude: data.location.lat,
                  longitude: data.location.lon
                }
              : null,
            paid_caption: null,
            allow_comments: true,
            post_images: images
          },
          campaign_name: data.name ? data.name : '',
          unique_users: data.uniqueUsers ? data.uniqueUsers : 0,
          target_action: formatAdvTargetAction(data.targetAction),
          times_to_repeat: formatTimesToRepeat(data.repeatForUser) as
            | 'ONCE'
            | 'TWICE'
            | 'THREE',
          gender: data.gender?.toUpperCase() as 'ALL' | 'MALE' | 'FEMALE',
          place_to_publish: data.placeToPublish?.toUpperCase() as
            | 'FEED'
            | 'POST'
            | 'STORY',
          interests: JSON.parse(formattedInterests),
          user_location: data.userLocation ? data.userLocation : '',
          min_age: data.minAge ? data.minAge : 18,
          max_age: data.maxAge ? data.maxAge : 100,
          status: 'DRAFT'
        };

        console.log('advData: ' + JSON.stringify(advData, null, 2));

        const response = await editAdv(advData, advId);

        if (response.data.success) {
          navigation.goBack();
          await refetch();
        }

        showSuccessToast('The campaign is successfully creating');
      } else {
        showErrorToast(`The campaign should include a picture`);
        return;
      }
    } catch (error) {
      console.log('error: ' + JSON.stringify(error, null, 2));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setIsLoading(true);
        const response = await getOneCampaing(advId);

        if (response?.data) {
          const adv = response?.data;

          if (adv.campaign_name) {
            setValue('name', adv.campaign_name);
          }

          if (adv?.post?.caption) {
            setValue('descr', adv?.post?.caption);
          }

          if (adv?.post?.hashtags) {
            setValue('hastags', adv?.post?.hashtags as [string, ...string[]]);
          }

          if (adv?.post?.location) {
            const loc = {
              name: adv?.post?.location?.name,
              address: {
                city: adv?.post?.location?.city,
                state: adv?.post?.location?.state,
                country: adv?.post?.location?.country
              },
              lat: adv?.post?.location?.latitude?.toString() ?? null,
              lon: adv?.post?.location?.longitude?.toString() ?? null
            };

            setValue('location', loc as LocationDataResponse);
          }

          if (adv?.post?.post_images?.length > 0) {
            const post_images =
              adv?.post.post_images
                ?.filter(
                  image =>
                    !isFile(image.images.image_url) && !image.images.is_paid
                )
                ?.map(image => {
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
                    fileName: fileName,
                    fileSize: 0,
                    type: fileType ? `image/${fileType.toLowerCase()}` : '',
                    width: 0,
                    height: 0,
                    brightness: 1,
                    contrast: 1,
                    saturation: 1,
                    sharpness: 0,
                    rotation: 0,
                    colorHue: 0
                  };
                }) || [];

            const post_files =
              adv?.post.post_images
                ?.filter(
                  image =>
                    isFile(image.images.image_url) && !image.images.is_paid
                )
                ?.map(image => {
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
                    fileName: fileName,
                    fileSize: 0,
                    type: fileType ? `image/${fileType.toLowerCase()}` : '',
                    width: 0,
                    height: 0,
                    brightness: 1,
                    contrast: 1,
                    saturation: 1,
                    sharpness: 0,
                    rotation: 0,
                    colorHue: 0
                  };
                }) || [];

            setValue('media', post_images);
            setValue('file', post_files);
            setNotTouchImages(
              adv?.post?.post_images as {
                id: number;
                image_id: number;
                post_id: number;
                images: {
                  id: number;
                  is_paid: boolean;
                  filters: string;
                  image_url: string;
                  payment_data: {
                    price: number | null;
                    asset: string | null;
                  };
                };
              }[]
            );
          }

          if (adv?.target_action) {
            setValue(
              'targetAction',

              parseAdvTargetAction(
                adv?.target_action as 'REACH' | 'ENGAGEMENT' | 'GO_TO_PROFILE'
              )
            );
          }

          if (adv?.times_to_repeat) {
            setValue(
              'repeatForUser',
              parseTimesToRepeat(
                adv?.times_to_repeat as 'ONCE' | 'TWICE' | 'THREE'
              )
            );
          }

          if (adv?.gender) {
            setValue(
              'gender',
              capitalizeFirstLetter(adv?.gender) as 'All' | 'Male' | 'Female'
            );
          }

          if (adv?.user_location) {
            setValue('userLocation', adv?.user_location);
          }

          if (adv?.max_age) {
            setValue('maxAge', adv?.max_age);
          }

          if (adv?.min_age) {
            setValue('minAge', adv?.min_age);
          }

          setAgeRange([adv?.min_age, adv?.max_age]);

          if ((adv?.interests as { interests: string[] })?.interests) {
            setValue(
              'interests',
              (adv.interests as { interests: string[] }).interests
            );
          }

          if (adv?.place_to_publish) {
            setValue(
              'placeToPublish',
              capitalizeFirstLetter(adv?.place_to_publish) as
                | 'Feed'
                | 'Post'
                | 'Story'
            );
          }
        }
      } catch (error) {
        console.error('Error loading the post2:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (advId) {
      fetchPost();
    }
  }, [advId]);

  useEffect(() => {
    setValue('minAge', minAge || 18);
    setValue('maxAge', maxAge || 100);
  }, [ageRange]);

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      {isLoading && <LoadingModal />}
      {activeScreen === 'Add' && (
        <View className='flex-1'>
          <ScreenHeader title='Edit campaign' />
          <ScrollView>
            <View className='mx-4'>
              <TextInput
                name='name'
                control={control}
                error={errors.name}
                placeholder='Campaign name'
                secureTextEntry={false}
                label='Campaign name'
                labelClassName='font-inter font-normal text-sm text-gray-5 '
                wrapperClassName='rounded-lg h-[48px] bg-primary-bg border-gray-2 '
                className='text-sm font-inter font-normal placeholder-gray-12 text-lm-primary'
              />
            </View>
            <View className='mt-4'>
              <Text className='font-inter font-normal text-sm text-gray-5 mb-2 mx-4'>
                Description
              </Text>
              <DescriptionPost
                value={watch('descr')}
                handleChange={handleChangeDescr}
                st=''
                isFree
              />
            </View>
            <HashtagsPost
              st='mt-6'
              value={watch('hastags') || []}
              handleAddHashtag={handleAddHashtag}
              removeHashtagByIndex={handleRemoveHashtag}
            />
            <GalleryViewer
              media={watch('media') || []}
              st='mt-6'
              handle={handlePhotoCLick}
              activePhoto={activePhoto}
              handleDelete={handleRemoveImage}
              isAdv={!!activePhoto}
              handleAdvPress={() => setActiveScreen('Edit')}
              notTouchIds={postImageIDS}
            />
            <View className='flex-row flex-wrap mx-4 my-1'>
              {watch('file') &&
                watch('file').map((file, index) => (
                  <TouchableOpacity
                    key={file.uri}
                    style={{
                      width: fileWidth,
                      marginLeft: index === 1 ? fileMargin / 2 : 0,
                      marginRight: index === 0 ? fileMargin / 2 : 0
                    }}
                    onPress={() => {}}
                    className='h-12 flex-row items-center px-2 mb-4 border rounded-md border-brdr-primary-lm'>
                    <AttachIcon width={20} height={20} />
                    <View className='flex-1 px-1 pl-[10px]'>
                      <TextPrimary numberOfLines={1} className='text-xs'>
                        {file.fileName}
                      </TextPrimary>
                      <Caption className='uppercase text-[11px]'>
                        {file.type?.split('/')?.[1]}
                        {`, ${bytesToKB(file.fileSize!)} KB`}
                      </Caption>
                    </View>
                    <IconButton onPress={() => handleRemoveFiles(file.id)}>
                      <CloseIcon width={16} height={16} />
                    </IconButton>
                  </TouchableOpacity>
                ))}
            </View>
            <PostMediaBtns
              handlePickImages={handleSheetPresent}
              handlePickFile={handlePickFiles}
              isFree
              handlePressLocation={handleOpenSheet}
              hiddenLoc={false}
            />
            <View className='flex-row items-center justify-between mx-4 mt-7'>
              <Text className='font-inter font-normal text-sm text-gray-5'>
                Total campaign cost, USD
              </Text>
              <View className='bg-primary-b border border-gray-2 h-12 rounded-lg pr-[44px] pl-[66px] justify-center'>
                <Text className='font-inter font-semibold text-[24px] text-lm-primary'>
                  {watch('totalCost') || 0}
                </Text>
              </View>
            </View>
            <View className='mx-4 mt-6'>
              <Text className='font-inter font-normal text-sm text-gray-5 mb-2'>
                Target action
              </Text>
              <AdvDropDown
                value={watch('targetAction') || null}
                handle={handlePickTargetAction}
                data={['Reach', 'Engagement', 'Go to profile']}
              />
            </View>
            <View className='mx-4 mt-6 flex-row'>
              <View className='flex-1 mr-4'>
                <Text className='font-inter font-normal text-sm text-gray-5 mb-2'>
                  Times to repeat for user
                </Text>
                <AdvDropDown
                  value={watch('repeatForUser') || null}
                  handle={handlePickRepeatForUser}
                  data={['Once', 'Twice a week', 'Three times a week']}
                />
              </View>
              <View className='flex-1'>
                <Text className='font-inter font-normal text-sm text-gray-5 mb-2'>
                  Gender
                </Text>
                <AdvDropDown
                  value={watch('gender') || null}
                  handle={handlePickGender}
                  data={['All', 'Male', 'Female']}
                />
              </View>
            </View>
            <View className='mx-4 mt-6'>
              <Text className='font-inter font-normal text-sm text-gray-5 mb-2'>
                User location
              </Text>
              <AdvDropDown
                value={watch('userLocation') || null}
                handle={handlePickUserLocation}
                data={['Loc 1', 'Loc 2', 'Loc 3']}
              />
            </View>
            <View className='mt-6 mx-5 items-center z-10'>
              <Text className='font-inter font-normal text-sm text-gray-5 w-full'>
                Age
              </Text>
              <MultiSlider
                values={ageRange}
                min={18}
                max={100}
                sliderLength={316}
                step={1}
                onValuesChange={setAgeRange}
                selectedStyle={{ backgroundColor: '#9A2337' }}
                unselectedStyle={{ backgroundColor: '#2F2F42' }}
                customMarker={({ currentValue }) => (
                  <CustomMarker currentValue={currentValue} />
                )}
              />
            </View>
            <View className='mx-4 mt-6'>
              <Text className='font-inter font-normal text-sm text-gray-5'>
                Interests
              </Text>
              <View
                className='flex-row flex-wrap mt-4'
                style={{
                  gap: 12
                }}>
                {advInterestsData?.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    className={`py-3 px-4 rounded-lg border border-gray-15 ${
                      (watch('interests') || []).includes(item) &&
                      'bg-red-1 border-red-1'
                    }`}
                    onPress={() => handleClickAttention(item)}>
                    <Text
                      className={`font-sans text-sm font-normal text-gray-15 ${
                        (watch('interests') || []).includes(item) &&
                        'text-lm-primary'
                      }`}>
                      {item}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View className='mx-4 mt-6'>
              <Text className='font-inter font-normal text-sm text-gray-5 mb-2'>
                Place to publish
              </Text>
              <AdvDropDown
                value={watch('placeToPublish') || null}
                handle={handlePickPlaceToPublish}
                data={['Feed', 'Post', 'Story']}
              />
            </View>
            <View className='bg-gray-2 rounded-lg py-3 px-4 mx-4 mt-6 flex-row items-center justify-between'>
              <View>
                <Text className='font-inter font-normal text-[14px] text-lm-primary'>
                  Unique users
                </Text>
                <Text className='font-inter font-normal text-[11px] text-gray-5 mt-2'>
                  You can reach up to 10000 users
                </Text>
              </View>
              <TextInputRN
                value={(watch('uniqueUsers') || 0).toString()}
                onChangeText={handleChangeUniqueUsers}
                placeholder='Enter unique users'
                keyboardType='numeric'
                className='font-inter font-normal text-[32px] text-lm-primary bg-primary-bg w-[150px] text-center rounded-lg border border-gray-2'
              />
            </View>
            <TouchableOpacity
              className='rounded-lg justify-center items-center h-[49px] mx-4 mt-5 -z-10 border border-red-1'
              onPress={handleClickPreview}>
              <Text className='font-inter text-sm font-semibold text-lm-primary'>
                PREVIEW
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='bg-red-1 rounded-lg justify-center items-center h-[49px] mt-2 mx-4 -z-10'
              onPress={handleSubmit(editCampaign)}>
              <Text className='font-inter text-sm font-semibold text-lm-primary'>
                PUBLISH
              </Text>
            </TouchableOpacity>
          </ScrollView>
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
      )}
      {activeScreen === 'Edit' && (
        <View className='flex-1'>
          <ScreenHeader
            title='Edit photo'
            customHandle={() => setActiveScreen('Add')}
          />
          <PostGallery photo={activePhoto} onSave={updatePhoto} />
        </View>
      )}
      {activeScreen === 'Preview' && (
        <View className='flex-1'>
          <ScreenHeader
            title={watch('name') || ''}
            customHandle={handleClickBackToAdd}
          />
          <ScrollView className='mb-2'>
            <View className='mt-2 mx-4'>
              <View className='flex-row items-center'>
                <UserAvatar
                  category={'GRAY'}
                  className='w-10 h-10'
                  source={{ uri: user?.profile_photo as string }}
                />
                <View className='ml-3'>
                  <Text className='font-inter font-semibold text-[12px] text-lm-primary'>
                    {user?.username}
                  </Text>
                  <Text className='font-inter font-normal text-[11px] text-gray-16 mt-[1px]'>
                    5 min ago
                  </Text>
                </View>
              </View>
            </View>
            <View
              className='mx-5 mt-4'
              style={{
                columnGap: 16
              }}>
              <View className='bg-gray-8 h-1 rounded-[20px] overflow-hidden flex-1'>
                <Animated.View
                  style={{
                    height: '100%',
                    width: progressAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', '100%']
                    }),
                    backgroundColor: 'rgba(193, 27, 23, 1)'
                  }}
                />
              </View>
            </View>
            <View className='relative overflow ml-[-12.5px]'>
              <ReanimatedCarousel
                data={watch('media') || []}
                renderItem={renderPreviewItem}
                width={width + 30}
                height={367}
                onSnapToItem={index => setActiveSlide(index)}
                scrollAnimationDuration={250}
                loop={false}
                style={{
                  zIndex: -10,
                  marginTop: 20
                }}
              />
              {(watch('media') || []).length > 1 && (
                <View
                  className={`w-[50px] h-[30px] bg-dm-secondary border border-blue-5 rounded-3xl absolute top-[34px] ${
                    IS_ANDROID ? 'left-[14px]' : 'left-[43px]'
                  } justify-center items-center`}>
                  <Text className='text-sm font-bold text-txt-dm-primary pb-[3px]'>
                    {activeSlide + 1}/{(watch('media') || []).length}
                  </Text>
                </View>
              )}
            </View>
            {watch('descr') && (
              <Text className='font-inter font-normal text-[16px] text-lm-primary mx-4 mt-4'>
                {watch('descr')}
              </Text>
            )}
          </ScrollView>
          <TouchableOpacity className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-[87px]'>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              CONFIRM
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className='rounded-lg justify-center items-center h-[49px] mx-[87px] mt-2'
            onPress={handleClickPreview}>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              Decline
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

export default EditAdvScreen;
