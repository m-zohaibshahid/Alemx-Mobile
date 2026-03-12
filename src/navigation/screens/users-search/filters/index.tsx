import React from 'react';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import { View, Text, TouchableOpacity } from 'react-native';
import ArrowDownIcon from 'assets/svgs/arrow-down.svg';
import { sortBy } from 'lodash';

function Filters({
  sheetRef,
  filterActive,
  handleShowBottomSheet,
  setFilterActive
}: {
  sheetRef: React.RefObject<ActionSheet>;
  filterActive: any;
  handleShowBottomSheet: (type: 'sort' | 'date' | 'location' | 'type') => void;
  setFilterActive: (filter: any) => void;
}) {
  const tabsFilters = [
    {
      title: 'Sort by',
      items: filterActive.sortBy,
      onPress: () => handleShowBottomSheet('sort')
    },
    {
      title: 'Date posted',
      items: filterActive.sortByDate,
      onPress: () => handleShowBottomSheet('date')
    },
    {
      title: 'Location',
      items: filterActive.sortByLocations,
      onPress: () => handleShowBottomSheet('location')
    },
    {
      title: 'Account Type',
      items: filterActive.filterByType,
      onPress: () => handleShowBottomSheet('type')
    }
  ];
  return (
    <ActionSheet
      ref={sheetRef}
      height={530}
      bg='rgba(19, 20, 32, 1)'
      btnClose
      title='Filters'
      clearFilter={() => {
        setFilterActive({
          sortBy: 'Relevance',
          sortByDate: 'Anytime',
          sortByLocations: 'Global',
          filterByType: 'Everyone'
        });
      }}>
      {/* Wrap filter fields and button in a flex-1 View, and add padding to bottom to prevent overlap */}
      <View className='flex-1 justify-between py-4'>
        <View className='gap-4'>
          {tabsFilters.map((tab, index) => (
            <View key={index}>
              <Text className='text-[#fff6] text-[14px] font-inter font-medium mb-2'>
                {tab.title}
              </Text>
              <TouchableOpacity
                key={index}
                onPress={tab.onPress}
                className='flex-row items-center justify-between rounded-2xl bg-[#181A2A] p-3 border border-[#2B2E43]'>
                <View>
                  <Text className='text-[#fff6] text-lg font-inter font-medium'>
                    {tab.items}
                  </Text>
                </View>
                <ArrowDownIcon color='#fff6' width={18} height={18} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
        <TouchableOpacity
          className='mt-4 bg-white rounded-2xl p-3 border border-[#2B2E43] justify-center items-center'
          disabled={
            filterActive.sortBy === 'Relevance' ||
            filterActive.sortByDate === 'Anytime' ||
            filterActive.sortByLocations === 'Global' ||
            filterActive.filterByType === 'Everyone'
          }
          onPress={() => {
            sheetRef.current?.dismiss();
          }}>
          <Text className='text-[#000] text-lg font-inter font-medium'>
            Show results
          </Text>
        </TouchableOpacity>
      </View>
    </ActionSheet>
  );
}

export default Filters;
