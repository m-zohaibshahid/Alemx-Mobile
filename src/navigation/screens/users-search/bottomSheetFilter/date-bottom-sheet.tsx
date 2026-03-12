import React, { useState } from 'react';
import { View, Text } from 'react-native';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import Checkbox from '../checkbox';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { sortBy } from 'lodash';

const date = [
  {
    title: 'All time',
    value: 'all_time'
  },
  {
    title: 'Last 24 hours',
    value: 'last_24_hours'
  },
  {
    title: 'This week',
    value: 'this_week'
  },
  {
    title: 'This month',
    value: 'this_month'
  },
  {
    title: 'This year',
    value: 'this_year'
  },
  {
    title: 'Last year',
    value: 'last_year'
  }
];
function DateBottomSheet({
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
  const [checked, setChecked] = useState(filterActive.date);
  return (
    <ActionSheet
      ref={sheetRef}
      height={460}
      bg='rgba(19, 20, 32, 1)'
      btnClose
      title='Date posted'>
      {date.map(item => (
        <View className='flex-row items-center justify-between px-[6px] py-[10px]'>
          <Text className='text-white text-lg font-inter font-medium my-[10px]'>
            {item.title}
          </Text>
          <Checkbox
            checked={checked === item.value}
            setChecked={() => {
              setChecked(item.value);
              setFilterActive({ ...filterActive, sortByDate: item.title });
              sheetRef.current?.dismiss();
              filterRef.current?.present();
            }}
          />
        </View>
      ))}
    </ActionSheet>
  );
}

export default DateBottomSheet;
