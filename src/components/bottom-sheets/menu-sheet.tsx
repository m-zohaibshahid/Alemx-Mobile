import React, { useMemo, forwardRef, useCallback, ForwardedRef } from 'react';
import {
  BottomSheetModal,
  BottomSheetBackdropProps
} from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from 'lib/colors';
import StyledSheetModal from 'components/styled/bottom-sheet';
import SheetBackrop from 'components/bottom-sheets/sheet-backdrop';
import useBottomSheetBackHandler from 'hooks/useBottomSheetBackHandler';
import StyledSheetView from 'components/styled/bootom-view';
import { ViewStyle } from 'react-native';
interface Props {
  height: number | string;
  children: React.ReactNode;
  onSheetClose?: () => void;
  contentContainerStyle?: ViewStyle; // New prop for custom className
}

function MenuSheet({
   children,
    height,
    onSheetClose,
    contentContainerStyle,
   
   }: Props,
  ref: ForwardedRef<BottomSheetModal>
) {
  const insets = useSafeAreaInsets();
  const sheetHeight =
    typeof height === 'number' ? height + insets.bottom + 20 : height;
  const snapPoints = useMemo(() => [sheetHeight], [sheetHeight]);

  const { handleSheetPositionChange } = useBottomSheetBackHandler(
    ref as React.RefObject<BottomSheetModal | null>
  );

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => <SheetBackrop {...props} />,
    []
  );
  const defaultClassName = 'flex-1 gap-5 px-5 pt-5';

  return (
    //@ts-ignore
    <StyledSheetModal
      ref={ref}
      index={1}
      enablePanDownToClose
      snapPoints={snapPoints}
      backdropComponent={renderBackdrop}
      onChange={handleSheetPositionChange}
      onDismiss={onSheetClose}
      className='rounded-3xl overflow-hidden'
      backgroundStyle={{ backgroundColor: COLORS.primaryBg }}>
      <StyledSheetView className={defaultClassName}
        style={contentContainerStyle}>{children}</StyledSheetView>
    </StyledSheetModal>
  );
}

export default forwardRef(MenuSheet);
