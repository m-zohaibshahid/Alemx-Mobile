import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface Tab {
  value: string;
  label: string;
}

interface CustomFilterTabsProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const CustomFilterTabs: React.FC<CustomFilterTabsProps> = ({ tabs, activeTab, onTabChange }) => {
  return (
    <View className="flex-row gap-3">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.value;
        return (
          <TouchableOpacity
            key={tab.value}
            onPress={() => onTabChange(tab.value)}
            activeOpacity={0.7}
            className={`px-4 py-2.5 rounded-[14px] ${isActive ? 'bg-[#2C2D3C]' : 'bg-transparent'}`}
          >
            <Text className={`font-inter-semibold text-[15px] ${isActive ? 'text-white' : 'text-[#6B6C7E]'}`}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default CustomFilterTabs;
