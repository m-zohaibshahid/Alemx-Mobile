import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Text, View, Image, Dimensions, TouchableOpacity } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import ReanimatedCarousel from 'react-native-reanimated-carousel';
import { useNavigation } from '@react-navigation/native';
import Slider from '@react-native-community/slider';

import UserAvatar from 'components/avatar/user';
import PostControllers from 'components/post-controllers';
import ImageWithFilters from 'components/photo-filters';
import SharePostActionSheet from 'components/share-post-action-sheet';
import MenuSheet from 'components/bottom-sheets/menu-sheet';
import MenuSheetButton from 'components/menu-sheet-button';

import type { PostData } from 'types/services/posts';

import useReactionsPost, {
  ReactionPostItem
} from 'services/posts/get-reactions-post';
import { addReactionToPost } from 'services/posts/add-reaction-to-post';
import { deleteReactionFromPost } from 'services/posts/delete-reaction-from-post';
import useUser from 'store/user';
import { notInterest } from 'services/adv/not-interest';
import { reportAdv } from 'services/adv/report-adv';

import { IS_ANDROID, IS_IOS } from 'lib/constants/platform';
import { timeAgo } from 'lib/utils/date';
import { isVideo } from 'lib/utils/is-video';
import { isMedia } from 'lib/utils/is-media';
import { parseFilters } from 'lib/utils/parse-filters';
import { showSuccessToast } from 'lib/utils/toast';

import { MediaFile } from 'navigation/screens/add-post';
import { smileData } from 'components/post-controllers/smile-data';
import ReportActionSheet from 'components/report-action-sheet';

import PointsIcon from 'assets/svgs/points.svg';
import LocationIcon from 'assets/svgs/location.svg';
import IconButton from 'components/icon-button';
import NoValumeIcon from 'assets/svgs/noValume.svg';
import ValumeIcon from 'assets/svgs/valume.svg';
import SmileIcon from 'assets/svgs/bad-smile.svg';
import SkipIcon from 'assets/svgs/skip.svg';
import FlagIcon from 'assets/svgs/flag.svg';
import PurchasedIcon from 'assets/svgs/purchased.svg';
import { BlurView } from '@react-native-community/blur';
import PlayIcon from 'assets/svgs/play.svg';
import PauseIcon from 'assets/svgs/pause.svg';
import StyledVideo from 'components/styled/video';

interface AdPostProps {
  item: PostData;
  setActiveIdAdv: (value: number | null) => void;
  handleSkipAds: () => void;
}

const quantity = 80;
const { width } = Dimensions.get('window');
const itemWidth = width * 0.875;

const AdPost = ({ item, setActiveIdAdv, handleSkipAds }: AdPostProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const truncatedText =
    item?.caption?.length > quantity
      ? item?.caption.substring(0, quantity) + '...'
      : item?.caption;
  const shareRef = useRef<BottomSheetModal>(null);
  const navigation = useNavigation();
  const [postShareId, setPostShareId] = useState<number | null>(null);
  const [isOpenShare, setIsOpenShare] = useState(false);
  const { data: dataReactions, refetch: refetchReactions } = useReactionsPost(
    item.id
  );
  const user = useUser(state => state.user);
  const menuSheetRef = useRef<BottomSheetModal | null>(null);
  const reportRef = useRef<BottomSheetModal | null>(null);

  const postBtns = [
    {
      icon: <SmileIcon />,
      text: `I'm not interested`,
      onPress: () => handleNotInterested()
    },
    {
      icon: <SkipIcon />,
      text: 'Skip ads',
      onPress: () => {
        handleCloseMenuSheet();
        handleSkipAds();
      }
    },
    {
      icon: <FlagIcon />,
      text: 'Report',
      onPress: () => handleOpenSheet()
    },
    {
      icon: <PurchasedIcon color='rgba(113, 113, 113, 1)' />,
      text: 'Set intensity',
      onPress: () => {}
    }
  ];

  async function handleNotInterested() {
    if (item?.id) {
      try {
        await notInterest(item?.id);
        showSuccessToast('This ad will no longer be shown to you');
        handleCloseMenuSheet();
      } catch (e) {
        console.log('Error send report: ' + e);
      }
    }
  }

  const renderItem = ({ item }: { item: PostData['post_images'][0] }) => {
    const filters = parseFilters(item.images.filters);
    const photo: MediaFile = {
      id: item.id.toString(),
      uri: item.images.image_url,
      brightness: filters.brightness,
      contrast: filters.contrast,
      saturation: filters.saturation,
      sharpness: filters.sharpness,
      rotation: filters.rotation,
      colorHue: filters.colorHue,
      height: 0,
      width: 0
    };

    const [isPause, setIsPause] = useState(true);
    const [isMute, setIsMute] = useState(true);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [sliderValue, setSliderValue] = useState(0);

    const onProgress = (data: {
      currentTime: number;
      playableDuration: number;
    }) => {
      setCurrentTime(data.currentTime);
      setSliderValue((data.currentTime / duration) * 100);
    };

    const onLoad = (data: { duration: number }) => {
      setDuration(data.duration);
    };

    return (
      <View
        className={`${
          IS_ANDROID ? 'ml-[0px] mr-[53px]' : 'ml-[27px] mr-[32px]'
        } min-h-[236px] rounded-full relative`}>
        {isVideo(item.images.image_url) ? (
          <StyledVideo
            source={{ uri: item.images.image_url }}
            style={{
              width: itemWidth,
              height: '100%'

            }}
            resizeMode='cover'
            paused={isPause}
            controls={false}
            className='rounded-2xl overflow-hidden'
            volume={isMute ? 0 : 1}
            onProgress={onProgress}
            onLoad={onLoad}
          />
        ) : (
          <ImageWithFilters
            photo={photo}
            brightness={filters.brightness}
            contrast={filters.contrast}
            saturation={filters.saturation}
            sharpness={filters.sharpness}
            rotation={filters.rotation}
            colorHue={filters.colorHue}
            height={236}
            minHeight={236}
          />
        )}
        <View className='absolute left-[16px] top-[13px] w-[45px] h-8 border border-white rounded-lg justify-center items-center'>
          <Text className='text-lm-primary font-inter font-normal text-sm'>
            AD
          </Text>
        </View>
        {isVideo(item.images.image_url) && (
          <TouchableOpacity
            className={`absolute top-[18px] ${
              IS_IOS ? 'right-[62px]' : 'right-[72px]'
            } w-6 h-6 justify-center items-center z-10`}
            onPress={() => setIsMute(!isMute)}>
            {isMute ? (
              <NoValumeIcon width={18} height={18} />
            ) : (
              <ValumeIcon width={18} height={18} />
            )}
          </TouchableOpacity>
        )}
        {isVideo(item.images.image_url) && (
          <View
            className={`absolute top-[13px] ${
              IS_IOS ? 'right-[6px]' : 'right-[16px]'
            } w-8 h-8 border-[2.5px] border-gray-11 rounded-full`}></View>
        )}
        {isVideo(item.images.image_url) && (
          <View className='absolute w-full h-full justify-center items-center'>
            {IS_IOS ? (
              <BlurView
                blurType='light'
                blurAmount={10}
                style={{
                  borderRadius: 30,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: '#ffffff33'
                }}>
                <IconButton
                  className='w-[60px] h-[60px]'
                  onPress={() => setIsPause(!isPause)}>
                  {isPause ? <PlayIcon /> : <PauseIcon />}
                </IconButton>
              </BlurView>
            ) : (
              <View className='bg-[#6a6f7d] rounded-full border border-gray-10'>
                <IconButton
                  className='w-[60px] h-[60px]'
                  onPress={() => setIsPause(!isPause)}>
                  {isPause ? <PlayIcon /> : <PauseIcon />}
                </IconButton>
              </View>
            )}
          </View>
        )}
        {isVideo(item.images.image_url) && (
          <View className='absolute bottom-2 left-[16px] right-[16px] justify-between flex-row items-center'>
            <Text className='font-sf-pro-rounded font-medium text-xs text-lm-primary'>
              {formatTime(currentTime)}
            </Text>
            <Slider
              value={sliderValue}
              onValueChange={value => setSliderValue(value)}
              onSlidingComplete={value => {
                const seekTime = (value / 100) * duration;
                setCurrentTime(seekTime);
              }}
              minimumValue={0}
              maximumValue={100}
              minimumTrackTintColor='white'
              maximumTrackTintColor='#CDD0DB33'
              thumbTintColor='transparent'
              style={{ flex: 1, marginHorizontal: 10 }}
            />
            <Text className='font-sf-pro-rounded font-medium text-xs text-lm-primary'>
              {formatTime(duration)}
            </Text>
          </View>
        )}
      </View>
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' + secs : secs}`;
  };

  const handleOpenShareSheet = useCallback((id: number) => {
    setPostShareId(id);
    setIsOpenShare(true);
    requestAnimationFrame(() => {
      shareRef.current?.present();
    });
  }, []);

  const handleMenuPress = useCallback(() => {
    menuSheetRef.current?.present();
  }, []);

  async function handleAddReactionToPost(smile: string) {
    try {
      const data = {
        post_id: item.id,
        reaction: smile
      };

      await addReactionToPost(data);
      await refetchReactions();
    } catch (e) {
      console.error('Error add reaction: ' + e);
    }
  }

  async function handleDeleteReactionToPost() {
    try {
      await deleteReactionFromPost(item.id);
      await refetchReactions();
    } catch (e) {
      console.error('Error delete reaction: ' + e);
    }
  }

  function handleClickReaction(clickSmile: string) {
    if (dataReactions && clickSmile === dataReactions.my_reaction) {
      handleDeleteReactionToPost();
    } else {
      handleAddReactionToPost(clickSmile);
    }
  }

  const freeImages = item.post_images.filter(
    image =>
      !image.images.is_paid &&
      image?.images?.payment_data?.price === null &&
      isMedia(image.images.image_url)
  );

  function handleRedirectToProfile() {
    if (user?.user_id === item?.profile_data?.user_id) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
        params: { sentContactEmail: false }
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: item?.profile_data?.user_id
        }
      });
    }
  }

  const handleOpenSheet = useCallback(() => {
    reportRef.current?.present();
    handleCloseMenuSheet();
  }, []);

  const handleCloseMenuSheet = useCallback(() => {
    if (menuSheetRef?.current) {
      menuSheetRef.current.dismiss();
    }
  }, [menuSheetRef]);

  async function handleSendReport(reason: string) {
    if (reason && item?.id) {
      try {
        const data = {
          report: reason,
          post_id: item?.id
        };

        await reportAdv(data);
        showSuccessToast('Report successfully sent');
        handleCloseMenuSheet();
      } catch (e) {
        console.log('Error send report: ' + e);
      }
    }
  }

  return (
    <View>
      <View className='relative py-4 bg-dm-primary border border-brdr-primary-dm rounded-2xl overflow-hidden my-2'>
        <View className='flex flex-row items-center justify-between px-3'>
          <TouchableOpacity
            className='flex flex-row items-center'
            activeOpacity={1}
            onPress={handleRedirectToProfile}>
            {item?.profile_data?.profile_photo ? (
              <UserAvatar
                category={'GRAY'}
                className='w-11 h-11'
                source={{ uri: item?.profile_data?.profile_photo }}
              />
            ) : (
              <View className='w-11 h-11 rounded-full bg-gray-3'></View>
            )}
            <View className='ml-[10px]'>
              <Text className='font-inter text-sm font-normal text-txt-dm-primary'>
                {item?.profile_data?.username}
              </Text>
              <Text className='font-inter text-xs font-normal text-gray-6 mt-2'>
                {timeAgo(item.updated)}
              </Text>
            </View>
          </TouchableOpacity>
          <View className='relative flex flex-row items-center'>
            {item.location && (
              <View className='flex-row items-center max-w-[155px]'>
                <LocationIcon color='rgba(113, 113, 113, 1)' />
                <Text className='font-inter text-xs font-normal text-gray-6 pr-4 whitespace-normal'>
                  {item?.location?.city}
                </Text>
              </View>
            )}
            <TouchableOpacity onPress={() => handleMenuPress()}>
              <PointsIcon color='rgba(205, 208, 219, 0.5)' />
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => setIsExpanded(!isExpanded)}
          disabled={item.caption.length <= quantity}
          className={`mt-5 px-3 ${
            item.caption && (IS_ANDROID ? 'mb-3' : 'mb-5')
          }`}>
          <Text className='items-center font-inter text-sm font-normal text-txt-dm-primary'>
            {isExpanded || item.caption.length <= quantity
              ? item.caption
              : truncatedText}
            {item.caption.length > quantity && (
              <Text className='items-center font-inter text-sm font-normal text-blue-4 whitespace-nowrap'>
                {isExpanded ? ' Hide Text' : ' Read More'}
              </Text>
            )}
          </Text>
        </TouchableOpacity>
        <View
          style={{
            minHeight:
              item.post_images.filter(
                image =>
                  !image.images.is_paid &&
                  image?.images?.payment_data?.price === null
              ).length > 0
                ? 236
                : 'auto'
          }}>
          <View
            className={`flex-1 relative overflow-hidden rounded-2xl ${
              IS_ANDROID ? 'mx-[10px]' : 'ml-[-15px]'
            }`}>
            {freeImages.length > 0 && (
              <ReanimatedCarousel
                data={freeImages}
                renderItem={renderItem}
                width={width}
                height={236}
                scrollAnimationDuration={250}
                loop={false}
                panGestureHandlerProps={{
                  activeOffsetX: [-10, 10]
                }}
              />
            )}
          </View>
        </View>
        {item?.hashtags?.length > 0 && (
          <View className='flex-row items-center flex-wrap mx-4 mt-5'>
            {item?.hashtags?.map((hashtag, index) => (
              <View className='flex flex-row y-[5.5px] px-[12px] pr-[8px] bg-blue-2 mr-2 rounded h-7 items-center mt-2'>
                <Text
                  key={index}
                  className='mr-1 text-sm font-inter font-normal text-lm-primary'>
                  #{hashtag}
                </Text>
              </View>
            ))}
          </View>
        )}
        <PostControllers
          st='mt-5'
          post={item}
          isFeed
          handleAddReactionToPost={handleAddReactionToPost}
          handleShare={handleOpenShareSheet}
          refetch={() => {}}
          toggleFeedLike={() => {}}
        />
        <View
          className='flex-row items-center mt-3 mx-4 flex-wrap'
          style={{
            gap: 8
          }}>
          {dataReactions &&
            dataReactions?.reactions?.map((item: ReactionPostItem, index) => (
              <TouchableOpacity
                key={index}
                className={`p-1 rounded-md ${
                  dataReactions?.my_reaction &&
                  smileData.includes(dataReactions.my_reaction) &&
                  item.reaction === dataReactions.my_reaction &&
                  'bg-gray-3'
                }`}
                onPress={() => handleClickReaction(item.reaction)}>
                <Text className='font-inter text-sm font-normal text-lm-primary'>
                  {item?.reaction} {item?.reaction_count}
                </Text>
              </TouchableOpacity>
            ))}
        </View>
      </View>
      <SharePostActionSheet
        sheetRef={shareRef}
        id={postShareId}
        isOpen={isOpenShare}
        isFeed
        photoLink={item?.post_images[0]?.images?.image_url || ''}
        shareId={item.post_id}
        refetch={() => {}}
        customLink={null}
      />
      <MenuSheet ref={menuSheetRef} height={postBtns.length * 50}>
        {postBtns.map(btn => (
          <MenuSheetButton
            key={btn.text}
            icon={btn.icon}
            text={btn.text}
            onPress={btn.onPress}
          />
        ))}
      </MenuSheet>
      <ReportActionSheet
        sheetRef={reportRef}
        handleSendReport={handleSendReport}
      />
    </View>
  );
};

export default AdPost;
