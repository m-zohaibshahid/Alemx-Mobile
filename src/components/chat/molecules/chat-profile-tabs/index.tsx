import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';

export type ChatProfileTabType = 'Media' | 'Links' | 'Voice' | 'Files';

export interface ChatProfileTabsProps {
  tabs: ChatProfileTabType[];
  selectedTab: ChatProfileTabType;
  onTabChange: (tab: ChatProfileTabType) => void;
}

export function ChatProfileTabs({
  tabs,
  selectedTab,
  onTabChange,
}: ChatProfileTabsProps) {
  return (
    <View className="flex-row items-center justify-evenly gap-5">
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
