import React, { useState } from 'react';
import { Text, View, Image, Dimensions, TouchableOpacity } from 'react-native';
import ReanimatedCarousel from 'react-native-reanimated-carousel';
import { useNavigation } from '@react-navigation/native';

import UserAvatar from 'components/avatar/user';
import ImageWithFilters from 'components/photo-filters';

import { PostData } from 'types/services/posts';

import { IS_ANDROID } from 'lib/constants/platform';
import { timeAgo } from 'lib/utils/date';
import { isVideo } from 'lib/utils/is-video';
import { isMedia } from 'lib/utils/is-media';
import { parseFilters } from 'lib/utils/parse-filters';

import { MediaFile } from 'navigation/screens/add-post';

import LocationIcon from 'assets/svgs/location.svg';
import StyledVideo from 'components/styled/video';

interface BasePostProps {
  item: PostData;
}

const quantity = 80;
const { width } = Dimensions.get('window');
const itemWidth = width * 0.875;
const isBuy = false;

function BasePost({ item }: BasePostProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeFreeSlide, setActiveFreeSlide] = useState(0);
  const [activePaidSlide, setActivePaidSlide] = useState(0);
  const truncatedText =
    item?.caption?.length > quantity
      ? item?.caption.substring(0, quantity) + '...'
      : item?.caption;
  const navigation = useNavigation();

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

    return (
      <View
        className={`${
          IS_ANDROID ? 'ml-[0px] mr-[53px]' : 'ml-[27px] mr-[32px]'
        } min-h-[236px] rounded-full`}>
        {isVideo(item.images.image_url) ? (
          <StyledVideo
            source={{ uri: item.images.image_url }}
            style={{
              width: itemWidth,
              height: '100%'
            }}
            resizeMode='cover'
            repeat
            controls={false}
            className='rounded-2xl overflow-hidden'
            volume={1.0}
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
      </View>
    );
  };

  const renderBlurItem = ({ item }: { item: PostData['post_images'][0] }) => {
    return (
      <View
        className={`${
          IS_ANDROID ? 'ml-[0px] mr-[53px]' : 'ml-[27px] mr-[32px]'
        } min-h-[236px] rounded-full relative`}>
        {isVideo(item.images.image_url) ? (
          <Image
            source={require('assets/images/pause-video.webp')}
            className='h-[236px] rounded-2xl'
            resizeMode='cover'
            style={{
              width: itemWidth
            }}
            blurRadius={8}
          />
        ) : (
          <Image
            source={{ uri: item.images.image_url }}
            style={{
              width: itemWidth
            }}
            className='h-[236px] rounded-2xl'
            resizeMode='cover'
            blurRadius={50}
          />
        )}
      </View>
    );
  };

  const freeImages = item.post_images.filter(
    image =>
      !image.images.is_paid &&
      image?.images?.payment_data?.price === null &&
      isMedia(image.images.image_url)
  );

  return (
    <TouchableOpacity
      className='relative py-4 bg-dm-primary border border-brdr-primary-dm rounded-2xl overflow-hidden my-2'
      onPress={() => navigation.navigate('AddAdv', { postId: item.id })}>
      <View className='flex flex-row items-center justify-between px-3'>
        <TouchableOpacity className='flex flex-row items-center'>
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
              onSnapToItem={index => setActiveFreeSlide(index)}
              scrollAnimationDuration={250}
              loop={false}
              panGestureHandlerProps={{
                activeOffsetX: [-10, 10]
              }}
            />
          )}
          {freeImages.length > 1 && (
            <View
              className={`w-[50px] h-[30px] bg-dm-secondary border border-blue-5 rounded-3xl absolute top-[14px] ${
                IS_ANDROID ? 'left-[14px]' : 'left-[43px]'
              } justify-center items-center`}>
              <Text className='text-sm font-bold text-txt-dm-primary pb-[3px]'>
                {activeFreeSlide + 1}/{freeImages.length}
              </Text>
            </View>
          )}
        </View>
      </View>
      <View>
        <View
          style={{
            minHeight:
              item.post_images.filter(
                image =>
                  image.images.is_paid &&
                  image?.images.payment_data?.price !== null
              ).length > 0
                ? 236
                : 0
          }}>
          <View
            className={`flex-1 relative overflow-hidden rounded-2xl ${
              IS_ANDROID ? 'mx-[10px]' : 'ml-[-15px]'
              // }`}>
            }`}>
            {item.post_images.filter(
              image =>
                image.images.is_paid &&
                image?.images.payment_data?.price !== null
            ).length > 0 && (
              <ReanimatedCarousel
                data={item.post_images
                  .filter(
                    image =>
                      image.images.is_paid &&
                      image?.images.payment_data?.price !== null &&
                      isMedia(image.images.image_url)
                  )
                  .map(image => image)}
                renderItem={renderBlurItem}
                panGestureHandlerProps={{
                  activeOffsetX: [-10, 10]
                }}
                width={width}
                height={236}
                onSnapToItem={index => setActivePaidSlide(index)}
                scrollAnimationDuration={250}
                loop={false}
                style={{
                  zIndex: -10,
                  marginTop: 20
                }}
              />
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default BasePost;
