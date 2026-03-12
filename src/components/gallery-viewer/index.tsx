import React from 'react';
import { View, Image, Text, TouchableOpacity } from 'react-native';
import IconButton from 'components/icon-button';
import { MediaFile } from 'navigation/screens/add-post';
import SuccessIcon from 'assets/svgs/success.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import StyledVideo from 'components/styled/video';

const GalleryViewer = ({
  media,
  st,
  handle,
  activePhoto,
  notTouchIds = [],
  handleDelete,
  isAdv = false,
  handleAdvPress
}: {
  media: MediaFile[];
  st: string;
  handle: (value: MediaFile) => void;
  activePhoto: MediaFile | null;
  notTouchIds?: number[];
  handleDelete?: (value: string) => void;
  isAdv?: boolean;
  handleAdvPress?: () => void;
}) => {
  const isVideo = (item: MediaFile) => {
    const isVideoMimeType = item.type ? item.type.startsWith('video') : false;

    const isVideoExtension = item.uri
      ? ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv'].some(ext =>
          item.uri.endsWith(ext)
        )
      : false;

    return isVideoMimeType || isVideoExtension;
  };

  return (
    <View className={`mx-4 ${st}`}>
      {isAdv ? (
        <View className='flex-row items-center justify-between'>
          <Text className='text-sm font-inter font-normal text-gray-5 mb-2'>
            Media
          </Text>
          <TouchableOpacity onPress={handleAdvPress && handleAdvPress}>
            <Text className='font-inter font-normal text-[14px] text-red-1'>
              Edit photo
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Text className='text-sm font-inter font-normal text-gray-5 mb-2'>
          Media
        </Text>
      )}
      {media.length > 0 && (
        <View className='flex flex-wrap flex-row mt-2'>
          {media.map((item, index) => {
            const isNotTouchable = notTouchIds.includes(parseFloat(item.id));

            return (
              <TouchableOpacity
                key={index}
                className='w-1/3 h-[112px] p-1 relative'
                onPress={() =>
                  !isVideo(item) && !isNotTouchable && handle(item)
                }
                disabled={isVideo(item) || isNotTouchable}>
                {isVideo(item) ? (
                  <StyledVideo
                    source={{ uri: item.uri }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode='cover'
                    repeat
                    controls={false}
                    className='rounded overflow-hidden'
                    muted={false}
                    volume={1.0}
                  />
                ) : (
                  <Image
                    source={{ uri: item.uri }}
                    className='w-full h-full object-cover rounded'
                  />
                )}
                {!isVideo(item) && !isNotTouchable && (
                  <View className='absolute w-6 h-6 rounded-full top-2 right-2 border border-lm-primary'>
                    {activePhoto?.id === item?.id && <SuccessIcon />}
                  </View>
                )}
                {handleDelete && (
                  <IconButton
                    className='absolute w-6 h-6 rounded-full top-2 left-2 bg-[#992437] justify-center items-center'
                    onPress={() => handleDelete(item.id)}>
                    <TrashIcon color='white' width={16} height={16} />
                  </IconButton>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
};

export default GalleryViewer;
