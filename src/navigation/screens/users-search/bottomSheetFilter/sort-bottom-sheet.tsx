import React, { useState } from 'react';
import { View, Text } from 'react-native';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import Checkbox from '../checkbox';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

const sortBy = [
  {
    title: 'Relevance',
    value: 'relevance'
  },
  {
    title: 'Most recent',
    value: 'most_recent'
  },
  {
    title: 'Most popular',
    value: 'most_popular'
  },
  {
    title: 'Trending now',
    value: 'trending_now'
  }
];

function SortBottomSheet({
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
  const [checked, setChecked] = useState(filterActive.sortBy);

  return (
    <ActionSheet
      ref={sheetRef}
      height={330}
      bg='rgba(19, 20, 32, 1)'
      btnClose
      title='Sort by'>
      {sortBy.map(item => (
        <View className='flex-row items-center justify-between px-[6px] py-[10px]'>
          <Text className='text-white text-[16px] font-inter font-regular'>
            {item.title}
          </Text>
          <Checkbox
            checked={checked === item.value}
            setChecked={() => {
              setChecked(item.value);
              setFilterActive({ ...filterActive, sortBy: item.title });
              sheetRef.current?.dismiss();
              filterRef.current?.present();
            }}
          />
        </View>
      ))}
    </ActionSheet>
  );
}

export default SortBottomSheet;
