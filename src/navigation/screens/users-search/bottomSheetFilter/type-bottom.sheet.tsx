import React, { useState } from 'react';
import { View, Text } from 'react-native';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import Checkbox from '../checkbox';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

const type = [
  {
    title: 'Everyone',
    value: 'everyone'
  },
  {
    title: 'Influencers',
    value: 'influencers'
  },
  {
    title: 'Followers / Following',
    value: 'followers_following'
  },
  {
    title: 'Brands & Media',
    value: 'brands_media'
  }
];
function TypeBottomSheet({
  sheetRef,
  filterRef,
  setFilterActive,
  filterActive
}: {
  sheetRef: React.RefObject<BottomSheetModal>;
  filterRef: React.RefObject<BottomSheetModal>;
  setFilterActive: (filter: any) => void;
  filterActive: any;
}) {
  const [checked, setChecked] = useState(filterActive.type);
  return (
    <ActionSheet
      ref={sheetRef}
      height={330}
      bg='rgba(19, 20, 32, 1)'
      btnClose
      title='Account Type'>
      {type.map(item => (
        <View className='flex-row items-center justify-between px-[6px] py-[10px]'>
          <Text className='text-white text-lg font-inter font-medium my-[10px]'>
            {item.title}
          </Text>
          <Checkbox
            checked={checked === item.value}
            setChecked={() => {
              setChecked(item.value);
              setFilterActive({ ...filterActive, type: item.title });
              sheetRef.current?.dismiss();
              filterRef.current?.present();
            }}
          />
        </View>
      ))}
    </ActionSheet>
  );
}

export default TypeBottomSheet;
