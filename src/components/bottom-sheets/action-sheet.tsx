import React, { useMemo, forwardRef, useCallback, useRef, useImperativeHandle } from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetBackdropProps,
  BottomSheetView
} from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from 'lib/colors';
import useBottomSheetBackHandler from 'hooks/useBottomSheetBackHandler';
import IconButton from 'components/icon-button';
import Headline from 'components/typography/headline';
import StyledSheetModal from 'components/styled/bottom-sheet';
import SheetBackrop from 'components/bottom-sheets/sheet-backdrop';
import ArrowLeftIcon from 'assets/svgs/arrow-left.svg';
import CloseIcon from 'assets/svgs/close.svg';
import StyledSheetScrollView from 'components/styled/bottom-sheet-scroll-view';

interface Props {
  height: number | string;
  children: React.ReactNode;
  title?: string;
  isLine?: boolean;
  bg?: string;
  btnClose?: boolean;
  showCloseIcon?: boolean;
  onSheetClose?: () => void;
  onSheetOpen?: () => void;
  handleBtnCustomClose?: () => void;
  clearFilter?: () => void;
  rightElement?: React.ReactNode;
  enablePanDownToClose?: boolean;
  enableOverDrag?: boolean;
  enableHandlePanningGesture?: boolean;
  enableContentPanningGesture?: boolean;
  disableScrollView?: boolean;
  scrollable?: boolean;
}

function ActionSheet(
  {
    children,
    height,
    title,
    isLine = false,
    bg,
    onSheetClose,
    onSheetOpen,
    btnClose = false,
    showCloseIcon = false,
    handleBtnCustomClose,
    clearFilter,
    rightElement,
    enablePanDownToClose = true,
    enableOverDrag = true,
    enableHandlePanningGesture = true,
    enableContentPanningGesture = true,
    disableScrollView = false,
    scrollable = true
  }: Props,
  ref: React.ForwardedRef<BottomSheetModal>
) {
  const insets = useSafeAreaInsets();
  const internalRef = useRef<BottomSheetModal | null>(null);

  // Sync external ref with internal ref
  useImperativeHandle(ref, () => internalRef.current!, []);

  const sheetHeight = useMemo(() => {
    if (height === '100%') return '100%';
    if (typeof height === 'number') {
      return height;
    }
    return height;
  }, [height]);

  const snapPoints = useMemo(() => [sheetHeight], [sheetHeight]);

  const { handleSheetPositionChange } = useBottomSheetBackHandler(internalRef);
  const handleChange = useCallback((index: number, ...args: any[]) => {
    // @ts-ignore - handleSheetPositionChange signature might vary
    handleSheetPositionChange(index, ...args);
    if (index >= 0 && onSheetOpen) {
      onSheetOpen();
    }
  }, [handleSheetPositionChange, onSheetOpen]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => <SheetBackrop {...props} />,
    []
  );

  const handleCloseSheet = useCallback(() => {
    internalRef.current?.dismiss();
  }, []);

  const handleCustomClose = useCallback(() => {
    if (handleBtnCustomClose) {
      handleBtnCustomClose();
    } else {
      handleCloseSheet();
    }
  }, [handleBtnCustomClose, handleCloseSheet]);

  const renderHeader = () => {
    if (title) {
      return (
        <View className='flex-row items-center relative py-1 mb-2 ml-2'>
          {!isLine && !btnClose && !showCloseIcon && (
            <IconButton
              onPress={handleCloseSheet}
              className='absolute left-0 top-2 z-50'
            >
              <ArrowLeftIcon height={20} width={20} />
            </IconButton >
          )}

          {btnClose && (
            <IconButton
              onPress={handleCustomClose}
              className='absolute left-0 top-[0px] z-50 bg-gray-2 p-[7px]'
            >
              <CloseIcon />
            </IconButton>
          )}
          {showCloseIcon && (
            <IconButton
              onPress={handleCloseSheet}
              className='absolute left-0 top-2 z-50'>
              <CloseIcon />
            </IconButton>
          )}
          {isLine && (
            <View className='flex justify-center items-center w-[100%]'>
              <View className='h-[4px] w-[100px] bg-gray-85 opacity-10' />
            </View>
          )}

          {/* Title */}
          <Headline
            className={`flex-1 text-center font-int-semibold mt-[-2px] ${btnClose && 'text-lm-primary mt-[-2px]'
              }`}
          >
            {title}
          </Headline>

          {/* Right side elements */}
          {clearFilter ? (
            <TouchableOpacity
              onPress={clearFilter}
              className='absolute right-0 top-[0px] z-50 p-[7px]'
            >
              <Text className='text-lm-primary text-[17px] font-int-medium'>
                Clear All
              </Text>
            </TouchableOpacity>
          ) : (
            rightElement
          )}
        </View>
      );
    }
    if (isLine) {
      return (
        <View className='flex justify-center items-center w-[100%] py-3 mb-2'>
          <View className='h-[4px] w-[100px] bg-gray-85 opacity-10' />
        </View>
      );
    }
    return null;
  };

  return (
    //@ts-ignore
    <StyledSheetModal
      ref={internalRef}
      index={0}
      enableDynamicSizing={false}
      enablePanDownToClose={enablePanDownToClose}
      enableOverDrag={enableOverDrag}
      enableHandlePanningGesture={!scrollable}
      enableContentPanningGesture={!scrollable}
      snapPoints={[sheetHeight]}
      handleComponent={null}
      backdropComponent={renderBackdrop}
      onChange={handleChange}
      onDismiss={onSheetClose}
      keyboardBehavior='extend'
      keyboardBlurBehavior='restore'
      android_keyboardInputMode='adjustResize'
      className='rounded-3xl overflow-hidden'
      backgroundStyle={{ backgroundColor: bg ? bg : COLORS.primaryBg }}
    >
      {disableScrollView ? (
        <View style={{ flex: 1 }}>
          <View style={{ paddingHorizontal: isLine ? 16 : 20 }}>
            {renderHeader()}
          </View>
          {children}
        </View>
      ) : (
        <StyledSheetScrollView
          className={isLine ? 'flex-1 px-4 py-0' : 'flex-1 px-5 py-6'}
          keyboardShouldPersistTaps='handled'
        >
          {renderHeader()}
          {children}
        </StyledSheetScrollView>
      )}
    </StyledSheetModal>
  );
}

export default forwardRef(ActionSheet);