import ScreenHeader from 'components/screen-header';
import {
  Permission,
  PermissionsAndroid,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import DatePicker from 'react-native-date-picker';
import FastImage from 'react-native-fast-image';
import ChangeCoverReel from 'components/change-cover-reel';
import { createThumbnail } from 'react-native-create-thumbnail';
import { getOneReel } from 'services/reels/get-one-reel';
import { allowCommentsReel } from 'services/reels/allow-comments-reel';
import { allowDownloadReel } from 'services/reels/allow-download-reel';
import { showLikesReel } from 'services/reels/show-likes-reel';
import { showSharesReel } from 'services/reels/show-shares-reel';
import { fetchLocationData } from 'services/location';
import { IS_ANDROID } from 'lib/constants/platform';
import { formatReelPublishDate } from 'lib/utils/date';
import { formatWhoCanSeeReel } from 'lib/utils/format-types-reels';
import ToggleSwitchReel from 'components/toggle-switch-reel';
import CaptionWithHashtags from 'components/caption-hashtags';
import LoadingModal from 'components/modals/loading';
import UploadProgressModal from 'components/modals/upload-progress';
import PollReel from 'components/poll-reel';
import IconButton from 'components/icon-button';
import WhoCanSeeReel from 'components/who-can-see-reel';
import AddPeopleReel from 'components/add-people-reel';
import type { LocationDataResponse } from 'types/form/adv-form';
import type { ReelCreateData } from '../add-reel';
import type { RootStackScreenProps } from 'types/navigation';
import { useAppToast } from 'wallet/common/components/AppToast/useAppToast';
import FullScreenIcon from 'assets/svgs/full-screen.svg';
import SettingsReelsIcon from 'assets/svgs/settings-reel.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import HeartReelsIcon from 'assets/svgs/heart-reels.svg';
import DownloadReelsIcon from 'assets/svgs/download-reels.svg';
import ChatReelsIcon from 'assets/svgs/chats-reels.svg';
import MarkerIcon from 'assets/svgs/location.svg';
import CloseIcon from 'assets/svgs/close-reels.svg';
import StatsReelsIcon from 'assets/svgs/stats-reels.svg';
import GroupPeopleIcon from 'assets/svgs/group-people-2.svg';
import ClockIcon from 'assets/svgs/clock-reels.svg';
import EyeIcon from 'assets/svgs/eye-reels.svg';
import KeyboardIcon from 'assets/svgs/keyboard.svg';
import TranslateReelIcon from 'assets/svgs/translate-reel.svg';
import { AddReelSendData } from 'components/publishing-reel';
import { editReel } from 'services/reels/edit-reel';
import { launchImageLibrary } from 'react-native-image-picker';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import uploadMedia from 'services/upload/uploadMedia';
import AddLocationSheet from 'components/add-location-reel';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import StyledVideo from 'components/styled/video';




function EditReelScreen({
  navigation,
  route
}: RootStackScreenProps<'EditReel'>) {
  const reelId = route.params?.reelId;
  const refetch = route.params?.refetch;
  const queryClient = useQueryClient();
  const videoPlayerRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingUpload, setIsLoadingUpload] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState('Uploading...');
  const [reel, setReel] = useState<ReelCreateData | null>(null);
  const { showSuccess, showError } = useAppToast();
  // Safety: Ensure .content, .uri, etc. exist and are strings before accessing functions like endsWith()
  const isVideo =
    typeof reel?.content?.content?.uri === 'string' &&
    (
      reel?.content?.content?.uri?.endsWith('.mp4') ||
      reel?.content?.content?.uri?.endsWith('.mov') ||
      reel?.content?.content?.uri?.endsWith('.avi')
    );

  // Safety: Only try to transform uri if it's a string and starts with '/'
  const uri = (typeof reel?.content?.content?.uri === 'string' && reel?.content?.content?.uri?.startsWith('/'))
    ? `file://${reel?.content?.content?.uri}`
    : (typeof reel?.content?.content?.uri === 'string'
      ? reel?.content?.content?.uri
      : undefined);

  const [duration, setDuration] = useState(0);
  const [step, setStep] = useState(1);
  const [settingsBtns, setSettingsBtns] = useState([
    {
      icon: <ChatReelsIcon width={20} height={20} color='white' />,
      title: 'Allow comments',
      status: false
    },
    {
      icon: <DownloadReelsIcon width={20} height={20} color='white' />,
      title: 'Allow reel downloads',
      status: false
    },
    {
      icon: <HeartReelsIcon width={20} height={20} color='white' />,
      title: 'Show likes',
      status: false
    },
    {
      icon: <DownloadReelsIcon width={20} height={20} color='white' />,
      title: 'Show shares',
      status: false
    }
  ]);
  const [isOpenDatePicker, setIsOpenDatePicker] = useState(false);
  const sheetRef = useRef<BottomSheetModal>(null);
  const pollRef = useRef<BottomSheetModal>(null);
  const addPeopleRef = useRef<BottomSheetModal>(null);
  const whoCanSeeRef = useRef<BottomSheetModal>(null);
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
  const [tempCover, setTempCover] = useState<{
    id: string;
    uri: string;
    height: number;
    width: number;
    fileName: string;
    fileSize: number;
    type: string;
  } | null>(null);
  const uploadedCoverIdRef = useRef<number | null>(null);
  const [tempCoverId, setTempCoverId] = useState<string>();
  const [thumbnails, setThumbnails] = useState<string[]>([]);

  function renderReelContent(width: number, height: number) {
    if (
      !reel ||
      !reel.content ||
      !reel.content.content ||
      typeof uri !== 'string' ||
      uri.trim() === ''
    ) return null;

    if (isVideo && !reel.cover) {
      return (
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
          onError={error => console.error('Video error:', error)}
          onLoad={({ duration }) => {
            if (typeof duration === 'number' && !isNaN(duration)) {
              setDuration(duration);
            }
          }}
        />
      );
    } else {
      return (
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
      );
    }
  }

  useEffect(() => {
    let isMounted = true;
    const generateThumbnails = async () => {
      setThumbnails([]);
      const stepValue = Math.max(1, Math.floor(duration / 10)); 
      const totalFrames = Math.min(Math.floor(duration / stepValue), 12);

      const rawUri = reel?.content?.content?.uri;
      if (!rawUri) return;

      const videoUri = Platform.OS === 'ios'
        ? decodeURIComponent(rawUri.startsWith('file://') ? rawUri.replace('file://', '') : rawUri)
        : rawUri.startsWith('file://') || rawUri.startsWith('content://')
          ? rawUri
          : rawUri.startsWith('/')
            ? `file://${rawUri}`
            : rawUri;

      for (let i = 0; i < totalFrames; i++) {
        try {
          const result = await createThumbnail({
            url: videoUri,
            timeStamp: i * stepValue * 1000
          });
          if (!isMounted) return;
          const path = result.path.startsWith('/') ? `file://${result.path}` : result.path;
          setThumbnails(prev => [...prev, path]);
          await new Promise(r => setTimeout(r, 50));
        } catch (e) {
          console.warn('Thumbnail error at', i, e);
        }
      }
    };

    if (duration > 0 && isVideo) {
      generateThumbnails();
    }
    return () => { isMounted = false; };
  }, [duration, isVideo, reel?.content?.content?.uri]);

  const mapReelToReelCreateData = (reel: any): ReelCreateData => {
    const image = reel?.reel_images?.[0]?.images;
    const imageId = reel?.reel_images?.[0]?.image_id;
    const coverId = reel?.cover?.image_id;

    const getFileInfo = (
      url: string
    ): {
      fileName: string;
      fileSize: number;
      type: string;
      uri: string;
      height: number;
      width: number;
    } => {
      if (typeof url !== 'string') {
        return {
          uri: '',
          fileName: 'video.mov',
          fileSize: 0,
          type: 'video/mp4',
          height: 0,
          width: 0
        };
      }
      const fileName = url.split('/').pop() || 'video.mov';
      return {
        uri: url,
        fileName,
        fileSize: 0,
        type: 'video/mp4',
        height: 0,
        width: 0
      };
    };

    const fileInfo = image?.image_url ? getFileInfo(image.image_url) : null;

    return {
      id: reel?.reel_id ?? '',
      content: fileInfo
        ? {
          content: {
            ...fileInfo,
            id: imageId,
            duration: 0
          },
          type: 'upload',
          stickers: [],
          texts: [],
          filter: image?.filters || null,
          intensity: null
        }
        : {
          content: {
            id: imageId,
            uri: '',
            fileName: '',
            fileSize: 0,
            type: '',
            height: 0,
            width: 0,
            duration: 0
          },
          type: 'upload',
          stickers: [],
          texts: [],
          filter: null,
          intensity: null
        },
      date: reel?.created ? new Date(reel.created) : new Date(),
      location: reel?.location || null,
      publishDate: null,
      caption: reel?.caption || '',
      poll: reel?.poll || null,
      people: reel?.people || null,
      whoCanSee: 'EVERYONE',
      blockPeople: null,
      cover: image
        ? {
          id: coverId,
          ...fileInfo
        }
        : null,
      music: null
    };
  };

  async function toggleSetting(index: number) {
    if (!settingsBtns || index < 0 || index >= settingsBtns.length) return;
    const setting = settingsBtns[index];
    if (setting) {
      const newStatus = !setting.status;

      setSettingsBtns(prevState =>
        prevState.map((item, i) =>
          i === index ? { ...item, status: newStatus } : item
        )
      );

      try {
        switch (setting.title) {
          case 'Allow comments':
            await allowCommentsReel(reelId, newStatus);
            showSuccess(newStatus ? 'Comments enabled' : 'Comments disabled');
            route.params?.onUpdate?.(reelId, { allow_comments: newStatus });
            break;
          case 'Allow reel downloads':
            await allowDownloadReel(reelId, newStatus);
            showSuccess(newStatus ? 'Reel downloads enabled' : 'Reel downloads disabled');
            route.params?.onUpdate?.(reelId, { allow_download: newStatus });
            break;
          case 'Show likes':
            await showLikesReel(reelId, newStatus);
            showSuccess(newStatus ? 'Likes visible' : 'Likes hidden');
            route.params?.onUpdate?.(reelId, { show_likes: newStatus });
            break;
          case 'Show shares':
            await showSharesReel(reelId, newStatus);
            showSuccess(newStatus ? 'Shares visible' : 'Shares hidden');
            route.params?.onUpdate?.(reelId, { show_shares: newStatus });
            break;
          default:
            throw new Error('Unknown setting title');
        }
        if (typeof refetch === 'function') {
          // We do NOT refetch here if onUpdate is used, to prevent list reset
          if (!route.params?.onUpdate) {
            await refetch();
          }
        }
      } catch (error) {
        console.error(`Failed to update "${setting.title}":`, error);

        setSettingsBtns(prevState =>
          prevState.map((item, i) =>
            i === index ? { ...item, status: setting.status } : item
          )
        );
      }
    }
  }

  const fetchReelData = async () => {
    if (!reelId) {
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      const res = await getOneReel(reelId);

      if (res?.success && res.data) {
        setSettingsBtns(prev =>
          prev.map(btn => {
            switch (btn.title) {
              case 'Allow comments':
                return { ...btn, status: !!res.data.allow_comments };
              case 'Allow reel downloads':
                return { ...btn, status: !!res.data.allow_download };
              case 'Show likes':
                return { ...btn, status: !!res.data.show_likes };
              case 'Show shares':
                return { ...btn, status: !!res.data.show_shares };
              default:
                return btn;
            }
          })
        );

        const mapped = mapReelToReelCreateData(res.data);
        setReel(mapped);
        setTempCoverId(mapped.cover?.id);
      }
    } catch (e) {
      console.log('Error fetch post: ' + e);
    } finally {
      setIsLoading(false);
    }
  };

  function handleOpenCaptionSheet() {
    if (!reel) return;
    navigation.navigate('CaptionReel', {
      reel: reel as ReelCreateData,
      setReel: setReel
    });
  }


  // ...

  const addLocationRef = useRef<BottomSheetModal>(null);

  // ...

  const handleOpenSheet = useCallback(() => {
    addLocationRef.current?.present();
  }, []);

  const onLocationSave = useCallback((locationData: any) => {
    setReel(prev => {
      if (!prev) return null;
      return {
        ...prev,
        location: locationData
      };
    });
    showSuccess('Location added successfully');
  }, [showSuccess]);

  const handleOpenPollSheet = useCallback(() => {
    if (pollRef.current && 'present' in pollRef.current && typeof pollRef.current.present === 'function') {
      pollRef.current.present();
    }
  }, []);

  const handleOpenPeopleSheet = useCallback(() => {
    if (addPeopleRef.current && 'present' in addPeopleRef.current && typeof addPeopleRef.current.present === 'function') {
      addPeopleRef.current.present();
    }
  }, []);

  const handleOpenWhoCanSeeSheet = useCallback(() => {
    if (whoCanSeeRef.current && 'present' in whoCanSeeRef.current && typeof whoCanSeeRef.current.present === 'function') {
      whoCanSeeRef.current.present();
    }
  }, []);

  function toggleAccessibility(index: number) {
    if (!accessibilityBtns || index < 0 || index >= accessibilityBtns.length) return;
    setAccessibilityBtns(prevState =>
      prevState.map((item, i) =>
        i === index ? { ...item, status: !item.status } : item
      )
    );
  }

  async function handleEditReel(status: 'PUBLISHED' | 'DRAFT') {
    try {
      setIsLoadingUpload(true);

      const uploadCover = async (image: {
        id: string;
        uri: string;
        height: number;
        width: number;
        fileName: string;
        fileSize: number;
        type: string;
      }) => {
        if (!image || !image.uri) return;

        const wallpaperFile = {
          uri: typeof image.uri === 'string' && image.uri.startsWith('/') ? `file://${image.uri}` : image.uri,
          fileName: image.fileName,
          fileSize: image.fileSize,
          type: image.type,
          height: image.height,
          width: image.width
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
              setUploadProgress(progress);
            }
          }
        );

        if (response?.id) {
          uploadedCoverIdRef.current = response.id;
        }
      };

      if (reel?.cover?.id !== tempCoverId && tempCover) {
        await uploadCover(
          tempCover
        );
      }

      if (reel?.content && reel?.content.content) {
        const reelData: AddReelSendData = {
          contents: [reel.content.content.id],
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
              latitude: parseFloat(String(reel.location.lat ?? '0')) || 0,
              longitude: parseFloat(String(reel.location.lon ?? '0')) || 0
            }
            : null,
          caption: reel.caption ? reel.caption : '',
          privacy: reel.whoCanSee || 'EVERYONE',
          allow_comments: settingsBtns.find(b => b.title === 'Allow comments')?.status ?? true,
          block_people: Array.isArray(reel.blockPeople)
            ? reel.blockPeople
              .map(person => (person && person.id != null ? Number(person.id) : null))
              .filter((id): id is number => id !== null && !isNaN(id))
            : null,
          people: Array.isArray(reel.people)
            ? reel.people
              .map(person => (person && person.id != null ? Number(person.id) : null))
              .filter((id): id is number => id !== null && !isNaN(id))
            : null,
          // ✅ Add tagged_users as duplicate of people (backend compatibility)
          tagged_users: Array.isArray(reel.people)
            ? reel.people
              .map(person => person.user_id || (person && person.id != null ? String(person.id) : null))
              .filter((id): id is string => !!id)
            : null,
          // Safety: Date to string for API (if present)
          schedule_publish: reel.publishDate
            ? (typeof reel.publishDate === 'string'
              ? reel.publishDate
              : reel.publishDate instanceof Date
                ? reel.publishDate.toISOString()
                : null)
            : null,
          poll: reel.poll
            ? {
              question: reel.poll.question ?? '',
              answers: Array.isArray(reel.poll.variants) ? reel.poll.variants : [],
              anonymous: !!reel.poll.anonymousPoll,
              multiple_choice: !!reel.poll.multipleAnswers,
              vote_change: !!reel.poll.disableVoteChange,
              end_time: typeof reel.poll.end_time === 'string' || reel.poll.end_time === null
                ? reel.poll.end_time
                : null
            }
            : null,
          status
        };

        const formData = new FormData();

        formData.append('data', JSON.stringify(reelData));

        const response = await editReel(reelId, formData);

        if (response?.data?.success) {
          await queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getMyReels] });
          await queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getFeedReels] });

          if (route.params?.onUpdate && reelId) {
            const updates: any = {};
            if (reel.caption !== undefined) updates.caption = reel.caption;
            if (reel.location !== undefined) updates.location = reel.location;
            if (reel.whoCanSee !== undefined) updates.privacy = reel.whoCanSee;
            if (reel.poll !== undefined) updates.poll = reel.poll;

            route.params.onUpdate(reelId, updates);

            // Give backend a tiny bit of time before navigation triggers refetch in MyReels
            // This prevents the race condition where refetch happens before backend is ready
            await new Promise(resolve => setTimeout(resolve, 1000));

            navigation.navigate('MyReels', { isRefetch: true, reelId: reelId });
            showSuccess('Reel updated successfully');
          } else if (typeof refetch === 'function') {
            await (refetch as any)();
            await new Promise(resolve => setTimeout(resolve, 800));

            navigation.navigate('MyReels', { isRefetch: true, reelId: reelId });
            showSuccess('Reel updated successfully');
          } else {
            showSuccess('Reel updated successfully');
            navigation.goBack();
          }
        } else {
          showError(response?.data?.message || 'Failed to update reel');
        }
      }

    } catch (error: any) {
      console.log('error: ' + error);
      showError(error?.response?.data?.message || 'Something went wrong');
    } finally {
      setIsLoadingUpload(false);
    }
  }

  async function openGallery() {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1
      });

      if (result?.assets && result.assets.length > 0) {
        const selectedMedia = result.assets[0];
        if (!selectedMedia) return;

        const contentData = {
          id: generateUniqueId(),
          uri: selectedMedia.uri ?? '',
          height: selectedMedia.height ?? 0,
          width: selectedMedia.width ?? 0,
          fileName: selectedMedia.fileName ?? '',
          fileSize: selectedMedia.fileSize ?? 0,
          type: selectedMedia.type ?? ''
        };

        setTempCover(contentData);
      }
    } catch (error) {
      console.error('Error opening gallery:', error);
      showError('Failed to open gallery.');
    }
  }

  function handleSaveCover() {
    if (tempCover && reel) {
      setReel({
        ...reel,
        cover: tempCover
      } as ReelCreateData);
      setStep(1);
    }
  }

  useEffect(() => {
    fetchReelData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reelId]);

  useEffect(() => {
    if (reel?.cover) {
      setTempCover(reel.cover);
      // Only set uploadedCoverIdRef if cover.id is coercible to a number
      uploadedCoverIdRef.current = isNaN(Number(reel?.cover?.id)) ? null : Number(reel?.cover?.id);
    }
  }, [reel]);

  return isLoading || !reel ? (
    <LoadingModal />
  ) : (
    <>
      <UploadProgressModal
        isVisible={isLoadingUpload}
        progress={uploadProgress}
        message={uploadMessage}
      />
      <SafeAreaView className='flex-1' edges={['left', 'right', 'bottom']}>
        {step !== 2 && (
          <ScreenHeader
            title='Publishing'
            customHandle={() => (step !== 1 ? setStep(1) : navigation.goBack())}
            rightElement={
              step === 2 ? (
                <TouchableOpacity>
                  <Text
                    className='font-inter font-normal text-[17px] text-lm-primary'
                    onPress={handleSaveCover}>
                    Done
                  </Text>
                </TouchableOpacity>
              ) : (
                <View className='mr-[35px]' />
              )
            }
            st='flex-row justify-between'
            textStyles='text-center'
          />
        )}
        {step === 1 && (
          <ScrollView>
            <View className='mt-5 items-center justify-center w-full'>
              <View className='rounded-xl overflow-hidden relative'>
                {renderReelContent(130, 232)}
                <IconButton
                  className='absolute top-[10px] right-[10px] bg-[#6a6f7d] rounded-full w-6 h-6'
                  onPress={() =>
                    navigation.navigate('PreviewPublishReels', {
                      reel: reel as ReelCreateData
                    })
                  }>
                  <FullScreenIcon width={12} height={12} color='white' />
                </IconButton>
                <View className='absolute left-0 bottom-[10px] px-[10px] flex-1'>
                  <TouchableOpacity
                    className='bg-[#6a6f7d] rounded-full w-[110px] h-[20px] justify-center'
                    onPress={() => setStep(2)}>
                    <Text className='font-inter font-normal text-[10px] text-lm-primary text-center'>
                      Edit cover
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
            <View className='mt-[36px] mx-4'>
              <Text className='font-inter font-normal text-[13px] text-gray-22'>
                REEL OPTIONS
              </Text>
              <TouchableOpacity
                className='mt-[14px] rounded-t-xl border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'
                onPress={() => setStep(3)}>
                <View className='flex-row items-center'>
                  <SettingsReelsIcon width={20} height={20} color='white' />
                  <Text className='font-inter font-normal text-[13px] text-lm-primary ml-3'>
                    Edit reel
                  </Text>
                </View>
                <ArrowRightIcon width={20} height={20} color='#ffffff66' />
              </TouchableOpacity>
              {Array.isArray(settingsBtns) && settingsBtns.map((item, index) => (
                <View
                  className={`border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary ${index === settingsBtns.length - 1 && 'border-b-0 rounded-b-xl'
                    }`}
                  key={index}>
                  <View className='flex-row items-center'>
                    {item.icon}
                    <Text className='font-inter font-normal text-[13px] text-lm-primary ml-3'>
                      {item.title}
                    </Text>
                  </View>
                  <ToggleSwitchReel
                    value={!!item.status}
                    index={index}
                    onToggle={toggleSetting}
                  />
                </View>
              ))}
            </View>
          </ScrollView>
        )}
        {step === 2 && (
          <ChangeCoverReel
            setIsEditCover={() => setStep(1)}
            renderReelContent={renderReelContent}
            thumbnails={thumbnails}
            reel={reel!}
            isVideo={isVideo}
            setReel={setReel}
            EditReel={true}
          />
        )}
        {step === 3 && (
          <ScrollView>
            <View className='mt-5 items-center justify-center w-full'>
              <View className='rounded-xl overflow-hidden relative'>
                {renderReelContent(130, 232)}
                <IconButton
                  className='absolute top-[10px] right-[10px] bg-[#6a6f7d] rounded-full w-6 h-6'
                  onPress={() =>
                    navigation.navigate('PreviewPublishReels', {
                      reel: reel as ReelCreateData
                    })
                  }>
                  <FullScreenIcon width={12} height={12} color='white' />
                </IconButton>
                <View className='absolute left-0 bottom-[10px] px-[10px] flex-1'>
                  <TouchableOpacity
                    className='bg-[#6a6f7d] rounded-full w-[110px] h-[20px] justify-center'
                    onPress={() => setStep(2)}>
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
              <CaptionWithHashtags caption={typeof reel?.caption === 'string' ? reel?.caption : ''} />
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
                    {reel?.location && reel?.location?.address && (
                      <Text className='font-inter font-normal text-[13px] text-gray-20 '>
                        {reel?.location?.address.city
                          ? `${reel.location.address.city}, ${reel?.location?.address?.country}`
                          : reel.location.address.country}
                      </Text>
                    )}
                  </View>
                </View>
                {reel?.location ? (
                  <IconButton
                    onPress={() => {
                      setReel({
                        ...reel,
                        location: null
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
                onPress={handleOpenPollSheet}>
                <View className='flex-row items-center'>
                  <StatsReelsIcon />
                  <View className='ml-3'>
                    <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                      Add poll
                    </Text>
                    {reel?.poll && (
                      <Text className='font-inter font-normal text-[13px] text-gray-20 '>
                        {reel?.poll.question ?? ''}
                      </Text>
                    )}
                  </View>
                </View>
                {reel?.poll ? (
                  <IconButton
                    onPress={() => {
                      setReel({
                        ...reel,
                        poll: null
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
                onPress={handleOpenPeopleSheet}>
                <View className='flex-row items-center'>
                  <GroupPeopleIcon width={20} height={20} color='white' />
                  <View className='ml-3'>
                    <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                      Add people
                    </Text>
                    {reel?.people && Array.isArray(reel.people) && (
                      <Text className='font-inter font-normal text-[13px] text-gray-20 '>
                        {reel?.people.length === 1
                          ? `${reel?.people.length} friend`
                          : `${reel?.people.length} friends`}
                      </Text>
                    )}
                  </View>
                </View>
                {reel?.people ? (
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
                      {reel?.publishDate
                        ? (typeof reel?.publishDate === 'string' || reel?.publishDate instanceof Date
                          ? formatReelPublishDate(reel.publishDate)
                          : 'Now')
                        : 'Now'}
                    </Text>
                  </View>
                </View>
                {reel?.publishDate ? (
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
                      {formatWhoCanSeeReel(typeof reel?.whoCanSee === 'string' ? reel?.whoCanSee : '') ||
                        'Everyone'}
                    </Text>
                  </View>
                </View>
                <ArrowRightIcon width={20} height={20} color='#ffffff66' />
              </TouchableOpacity>
            </View>
            <View className='mt-[36px] mx-4'>
              <Text className='font-inter font-normal text-[13px] text-gray-22'>
                ACCESSIBILITY AND TRANSLATION
              </Text>
              <View className='mt-[14px] flex-col'>
                {Array.isArray(accessibilityBtns) && accessibilityBtns.map((item, index) => (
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
                      value={!!item.status}
                      index={index}
                      onToggle={toggleAccessibility}
                    />
                  </View>
                ))}
              </View>
            </View>
            <View className='mt-[60px] flex-row items-center px-4'>
              <TouchableOpacity className='w-1/2 flex-1 py-3 rounded-xl bg-gray-2' onPress={() => handleEditReel('DRAFT')}>
                <Text className='text-center font-inter font-normal text-[15px] text-lm-primary'>
                  Save to draft
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className='w-1/2 flex-1 py-3 rounded-xl bg-red-11 ml-3'
                onPress={() => handleEditReel('PUBLISHED')}>
                <Text className='text-center font-inter font-normal text-[15px] text-lm-primary'>
                  Publish
                </Text>
              </TouchableOpacity>
            </View>
            <PollReel
              sheetRef={pollRef as React.RefObject<BottomSheetModal>}
              reel={reel as ReelCreateData}
              setReel={setReel}
            />
            <AddPeopleReel
              sheetRef={addPeopleRef as React.RefObject<BottomSheetModal>}
              reel={reel as ReelCreateData}
              setReel={setReel}
            />
            <WhoCanSeeReel
              sheetRef={whoCanSeeRef as React.RefObject<BottomSheetModal>}
              reel={reel as ReelCreateData}
              setReel={setReel}
            />
            <DatePicker
              modal
              open={isOpenDatePicker}
              date={
                reel?.publishDate instanceof Date
                  ? reel?.publishDate
                  : (typeof reel?.publishDate === 'string'
                    ? new Date(reel.publishDate)
                    : new Date())
              }
              mode='datetime'
              onConfirm={selectedDate => {
                setIsOpenDatePicker(false);
                setReel({
                  ...(reel as ReelCreateData),
                  publishDate: selectedDate
                });
              }}
              onCancel={() => setIsOpenDatePicker(false)}
            />
          </ScrollView>
        )}
        <AddLocationSheet
          sheetRef={addLocationRef}
          location={null}
          setLocation={() => { }}
          activeLocation={reel?.location}
          onLocationSave={onLocationSave}
        />
      </SafeAreaView>
    </>
  );
}

export default EditReelScreen;
