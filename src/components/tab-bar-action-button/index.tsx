import React, { useCallback, useRef } from 'react';
import { TouchableOpacity } from 'react-native';

import BottomBtns from 'components/bottom-btns';

import type { BottomSheetModal } from '@gorhom/bottom-sheet';

import BtnPlusIcon from 'assets/svgs/btnPlus.svg';

function TabBarActionButton() {
  const menuSheetRef = useRef<BottomSheetModal>(null);

  const handleMenuPress = useCallback(() => {
    menuSheetRef.current?.present();
  }, []);

  return (
    <TouchableOpacity
      className='justify-center items-center'
      onPress={handleMenuPress}>
      <BtnPlusIcon color='#FFFFFF80' width={32} height={32} />
      <BottomBtns menuSheetRef={menuSheetRef} />
    </TouchableOpacity>
  );
}

export default TabBarActionButton;
