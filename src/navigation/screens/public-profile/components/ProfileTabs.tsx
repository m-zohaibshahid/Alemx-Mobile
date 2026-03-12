import React, { memo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { PROFILE_TAB_BUTTONS } from 'lib/constants/profile-tab-buttons';

interface ProfileTabsProps {
  selectedTabId: number;
  onTabPress: (tabId: number) => void;
}

const ProfileTabs = memo<ProfileTabsProps>(({
  selectedTabId,
  onTabPress
}) => {
  return (
    <View className='flex-row items-center gap-3 mx-8 py-2 mt-4 mb-2'>
      {PROFILE_TAB_BUTTONS.map(tab => {
        const Icon = tab.icon;
        const isActive = tab.id === selectedTabId;
        return (
          <TouchableOpacity
            key={tab.id}
            className={`flex flex-row gap-2 px-4 h-10 justify-center items-center rounded-xl ${isActive ? 'bg-[#1C1D31]' : 'bg-transparent'}`}
            onPress={() => onTabPress(tab.id)}>
            {Icon ? (
              <Icon
                width={16}
                height={16}
                color={isActive ? '#FFFFFF' : '#FFFFFF4D'}
              />
            ) : null}
            <Text
              className={`text-[15px] font-int-medium ${isActive ? 'text-white' : 'text-[#FFFFFF4D]'}`}>
              {tab.text}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
});

ProfileTabs.displayName = 'ProfileTabs';

export default ProfileTabs;

