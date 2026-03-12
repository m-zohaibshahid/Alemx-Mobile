import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS } from 'lib/colors';
import FilterTab from 'components/influencer-dashboard/atoms/filter-tabs';

interface FilterTabsProps {
  activeTab: 'all_time' | 'this_month' | 'this_year';
  onTabChange: (tab: 'all_time' | 'this_month' | 'this_year') => void;
}

const FilterTabs: React.FC<FilterTabsProps> = ({ activeTab, onTabChange }) => {
  return (
    <View
      className="flex-row px-2 py-1.5 mt-6 rounded-2xl"
      style={style.container}
    >
      <FilterTab
        label="All"
        isActive={activeTab === 'all_time'}
        onPress={() => onTabChange('all_time')}
      />
      <FilterTab
        label="This year"
        isActive={activeTab === 'this_year'}
        onPress={() => onTabChange('this_year')}
      />
      <FilterTab
        label="This month"
        isActive={activeTab === 'this_month'}
        onPress={() => onTabChange('this_month')}
      />
    </View>
  );
};

export default FilterTabs;

const style = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(0, 0, 0, 0.20)',
    borderWidth: 1,
    borderColor: COLORS.searchInputBg,
  },
});
