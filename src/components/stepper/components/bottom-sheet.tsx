import React, { useMemo, forwardRef, useCallback } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetBackdropProps
} from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import StyledSheetModal from 'components/styled/bottom-sheet';
import StyledSheetView from 'components/styled/bootom-view';
import SheetBackrop from 'components/bottom-sheets/sheet-backdrop';
import TextPrimary from 'components/typography/text-primary';

interface Props {
  height?: number;
  onSheetClose?: () => void;
  handleSelect?: (type: 'camera' | 'gallery' | 'delete') => void;
  showDelete?: boolean;
}

const BottomSheet = forwardRef<BottomSheetModal, Props>(
  ({ height = 250, onSheetClose, handleSelect, showDelete = false }, ref) => {
    const insets = useSafeAreaInsets();
    const sheetHeight = useMemo(() => height + insets.bottom, [height, insets.bottom]);
    const snapPoints = useMemo(() => [sheetHeight], [sheetHeight]);

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => <SheetBackrop {...props} />,
      []
    );

    const handleCameraPress = useCallback(() => {
      handleSelect?.('camera');
    }, [handleSelect]);

    const handleGalleryPress = useCallback(() => {
      handleSelect?.('gallery');
    }, [handleSelect]);

    const handleDeletePress = useCallback(() => {
      handleSelect?.('delete');
    }, [handleSelect]);

    const handleCancelPress = useCallback(() => {
      onSheetClose?.();
    }, [onSheetClose]);

    return (
      <StyledSheetModal
        ref={ref}
        index={-1}
        enablePanDownToClose
        snapPoints={snapPoints}
        handleComponent={null}
        backdropComponent={renderBackdrop}
        className='rounded-3xl overflow-hidden'
        onDismiss={onSheetClose}
        backgroundStyle={{ backgroundColor: 'transparent' }}>
        <StyledSheetView className='px-3 py-4'>
          <View>
            <TouchableOpacity
              onPress={handleCameraPress}
              activeOpacity={0.7}
              className='h-14 justify-center items-center bg-[#2F3142E6] rounded-t-[14px]'>
              <TextPrimary className='text-xl text-white font-medium'>
                Take a photo
              </TextPrimary>
            </TouchableOpacity>
            <View className='h-[1px] bg-gray-700 w-full' />
            <TouchableOpacity
              onPress={handleGalleryPress}
              activeOpacity={0.7}
              className={`h-14 justify-center items-center bg-[#2F3142E6] ${showDelete ? '' : 'rounded-b-[14px]'}`}>
              <TextPrimary className='text-xl text-white font-medium'>
                Choose from gallery
              </TextPrimary>
            </TouchableOpacity>
            {showDelete && (
              <>
                <View className='h-[1px] bg-gray-700 w-full' />
                <TouchableOpacity
                  onPress={handleDeletePress}
                  activeOpacity={0.7}
                  className='h-14 justify-center items-center bg-[#2F3142E6] rounded-b-[14px]'>
                  <TextPrimary className='text-xl text-white font-medium'>
                    Delete
                  </TextPrimary>
                </TouchableOpacity>
              </>
            )}
          </View>
          <TouchableOpacity
            onPress={handleCancelPress}
            activeOpacity={0.7}
            className='h-14 justify-center items-center bg-[#2F3142E6] rounded-[14px] mt-3 '>
            <TextPrimary className='text-xl text-white font-semibold'>
              Cancel
            </TextPrimary>
          </TouchableOpacity>
        </StyledSheetView>
      </StyledSheetModal>
    );
  }
);

BottomSheet.displayName = 'BottomSheet';

export default BottomSheet;
