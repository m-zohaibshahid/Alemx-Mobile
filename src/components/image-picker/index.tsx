import React, { useCallback, useEffect, useRef } from 'react';
import { TouchableOpacity, View, ViewProps } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import type { Asset } from 'react-native-image-picker';

import IconButton from 'components/icon-button';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import CameraIcon from 'assets/svgs/camera.svg';
import GalleryIcon from 'assets/svgs/gallery.svg';
import PlusIcon from 'assets/svgs/stepper/plus.svg';
import BottomSheet from 'components/stepper/components/bottom-sheet';

interface Props extends ViewProps {
  file?: Asset | string;
  handleChooseCameraOrGallery: (type: 'camera' | 'gallery' | 'delete') => void;
}

function ImagePickerContainer({
  file,
  className,
  handleChooseCameraOrGallery,
  ...rest
}: Props) {
  const ref = useRef<BottomSheetModal>(null);

  const handleSheetPresent = useCallback(() => {
   
    try {
      ref.current?.present();
    } catch (error) {
      console.error('Error presenting bottom sheet:', error);

    }
  }, []);

  const handleSheetDismiss = useCallback(() => {
    ref.current?.dismiss();
  }, []);

  function handleSheetItemPress(type: 'camera' | 'gallery' | 'delete') {
    handleSheetDismiss();
    handleChooseCameraOrGallery(type);
  }
  return (
    <>
      <View
        className={`
          w-[120px] h-[120px] bg-[#FFFFFF0D] rounded-full items-center justify-center z-50
          ${className}
        `}
        {...rest}>
        <View className='w-full h-full rounded-full items-center justify-center overflow-hidden b'>
          {file && (
            <StyledFastImage
              className='w-full h-full'
              source={{ uri: typeof file === 'string' ? file : file.uri }}
            />
          )}
          {!file && <CameraIcon width={30} height={30} />}
        </View>
        <View className='w-[38px] h-[38px] items-center justify-center absolute right-[2px] bottom-0 bg-primary-bg rounded-full'>
          <IconButton
            onPress={handleSheetPresent}
            className='w-[30px] h-[30px] bg-white rounded-full'>
            <PlusIcon />
          </IconButton>
        </View>
      </View>
      {/* <ActionSheet ref={ref} height={170} title='Choose'>
        <>
          <TouchableOpacity
            className='flex-row items-center mt-6 mb-3'
            onPress={() => handleSheetItemPress('camera')}>
            <CameraIcon width={20} height={20} />
            <TextPrimary className='ml-3'>Take a shot</TextPrimary>
          </TouchableOpacity>
          <TouchableOpacity
            className='flex-row items-center mt-3'
            onPress={() => handleSheetItemPress('gallery')}>
            <GalleryIcon width={20} height={20} />
            <TextPrimary className='ml-3'>Choose from gallery</TextPrimary>
          </TouchableOpacity>
        </>
      </ActionSheet> */}
      <BottomSheet
        ref={ref}
        onSheetClose={handleSheetDismiss}
        handleSelect={handleSheetItemPress}
      />
    </>
  );
}

export default ImagePickerContainer;
