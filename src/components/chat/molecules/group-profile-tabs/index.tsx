import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';

export type GroupProfileTabType = 'Members' | 'Media' | 'Links' | 'Voice' | 'Files';

export interface GroupProfileTabsProps {
  tabs: GroupProfileTabType[];
  selectedTab: GroupProfileTabType;
  onTabChange: (tab: GroupProfileTabType) => void;
}

export function GroupProfileTabs({
  tabs,
  selectedTab,
  onTabChange,
}: GroupProfileTabsProps) {
  return (
    <View className="flex-row items-center justify-evenly pt-3">
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab}
          onPress={() => onTabChange(tab)}
          activeOpacity={0.7}
          className={`py-2 ${selectedTab === tab ? 'border-b-2 border-white' : ''}`}
        >
          <TextPrimary
            className={`text-[15px] ${selectedTab === tab ? 'text-white' : 'text-gray-21'}`}
          >
            {tab}
          </TextPrimary>
        </TouchableOpacity>
      ))}
    </View>
  );
}
