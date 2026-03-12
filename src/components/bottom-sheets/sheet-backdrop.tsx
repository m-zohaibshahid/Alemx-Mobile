import React from 'react';
import {
  BottomSheetBackdrop,
  useBottomSheetModal,
  BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';


function SheetBackrop(props: BottomSheetBackdropProps) {
  const { dismiss } = useBottomSheetModal();

  return (
    <BottomSheetBackdrop
      {...props}
      opacity={0.6}
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      onPress={dismiss}
    />
  );
}

export default SheetBackrop;
