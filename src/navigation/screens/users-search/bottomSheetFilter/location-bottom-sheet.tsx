import React, { useState } from 'react';
import { View, Text, FlatList } from 'react-native';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import SearchBar from 'components/ui/search-bar';
import Checkbox from '../checkbox';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import GlobalIcon from 'assets/svgs/search-feed/global.svg';
import NearbyIcon from 'assets/svgs/search-feed/nearby.svg';

const locations = [
  {
    title: 'global',
    name: 'Global',
    icon: '🇦🇲'
  },
  {
    title: 'Nearby',
    name: 'United States',
    icon: '🇦🇿'
  },
  {
    title: 'canada',
    name: 'Canadsa',
    icon: '🇦🇿'
  },
  {
    title: 'global',
    name: 'Globdal',
    icon: '🇦🇲'
  },
  {
    title: 'Nearby',
    name: 'Unitedd States',
    icon: '🇦🇿'
  },
  {
    title: 'canada',
    name: 'Canadaa',
    icon: '🇦🇿'
  },
  {
    title: 'global',
    name: 'Globalg',
    icon: '🇦🇲'
  },
  {
    title: 'Nearby',
    name: 'United States',
    icon: '🇦🇿'
  },
  {
    title: 'canada',
    name: 'Canadaa',
    icon: '🇦🇿'
  },
  {
    title: 'globxal',
    name: 'Global',
    icon: '🇦🇲'
  },
  {
    title: 'Nearby',
    name: 'United States',
    icon: '🇦🇿'
  },
  {
    title: 'canada',
    name: 'Canada',
    icon: '🇦🇿'
  }
];
function LocationBottomSheet({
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
  const [checked, setChecked] = useState(filterActive.location);
  return (
    <ActionSheet
      ref={sheetRef}
      height={530}
      bg='rgba(19, 20, 32, 1)'
      btnClose
      title='Location'>
      <View className='flex-1 pt-[10px]'>
        <SearchBar value='' handleValueChange={() => {}} />
        <FlatList
          data={locations}
          windowSize={5}
          renderItem={({ item }) => (
            <View className='flex-row items-center justify-between px-[6px] py-[10px]'>
              <View className='flex-row items-center gap-2 my-[10px]'>
                <Text className='text-white text-[16px] font-inter font-regular'>
                  {item.icon}
                </Text>
                <Text className='text-white text-[16px] font-inter font-regular'>
                  {item.name}
                </Text>
              </View>
              <Checkbox
                checked={checked === item.title}
                setChecked={() => {
                  setChecked(item.title);
                  setFilterActive({
                    ...filterActive,
                    sortByLocations: item.title
                  });
                  sheetRef.current?.dismiss();
                  filterRef.current?.present();
                }}
              />
            </View>
          )}
          keyExtractor={(item, index) => item.title + index}
          ListHeaderComponent={() => (
            <>
              <View className='flex-row items-center justify-between px-[6px] py-[10px]'>
                <View className='flex-row items-center gap-2 my-[10px]'>
                  <GlobalIcon />
                  <Text className='text-white text-[16px] font-inter font-regular'>
                    Global
                  </Text>
                </View>
                <Checkbox
                  checked={checked === 'global'}
                  setChecked={() => {
                    setChecked('global');
                    setFilterActive({
                      ...filterActive,
                      sortByLocations: 'Global'
                    });
                    sheetRef.current?.dismiss();
                    filterRef.current?.present();
                  }}
                />
              </View>
              <View className='flex-row items-center justify-between px-[6px] py-[10px]'>
                <View className='flex-row items-center gap-2 my-[10px]'>
                  <NearbyIcon />
                  <Text className='text-white text-[16px] font-inter font-regular'>
                    Nearby
                  </Text>
                </View>
                <Checkbox
                  checked={checked === 'nearby'}
                  setChecked={() => {
                    setChecked('nearby');
                    setFilterActive({
                      ...filterActive,
                      sortByLocations: 'Nearby'
                    });
                    sheetRef.current?.dismiss();
                    filterRef.current?.present();
                  }}
                />
              </View>
            </>
          )}
        />
      </View>
    </ActionSheet>
  );
}

export default LocationBottomSheet;
