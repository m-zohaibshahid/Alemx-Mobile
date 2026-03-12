import React, { forwardRef } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import type { ComponentType } from 'react';
import { COLORS } from 'lib/colors';

export interface ChatProfileToolItem {
  key: string;
  label: string;
  Icon: ComponentType<{ width?: number; height?: number; color?: string }>;
}

export interface ChatProfileActionToolsProps {
  tools: ChatProfileToolItem[];
  isMuted: boolean;
  onActionPress: (action: string) => void;
  UnmuteIcon: ComponentType<{ width?: number; height?: number; color?: string }>;
  moreButtonRef?: React.RefObject<View> | null;
  muteButtonRef?: React.RefObject<View> | null;
}

export const ChatProfileActionTools = forwardRef<View, ChatProfileActionToolsProps>(
  function ChatProfileActionTools(
    { tools, isMuted, onActionPress, UnmuteIcon, moreButtonRef, muteButtonRef },
    _ref
  ) {
    return (
      <View className="flex-row items-center py-10 px-4 gap-3">
        {tools.map(({ key, label, Icon }) => {
          const isDisabled = key === 'call' || key === 'video';
          const assignRef =
            key === 'more' ? moreButtonRef : key === 'mute' ? muteButtonRef : undefined;

          return (
            <View
              key={key}
              ref={assignRef}
              collapsable={false}
              className="flex-1"
            >
              <TouchableOpacity
                className={`h-[74px] w-full items-center justify-center rounded-2xl bg-blue-18 gap-3 ${isDisabled ? 'opacity-40' : ''}`}
                onPress={() => !isDisabled && onActionPress(key)}
                activeOpacity={isDisabled ? 1 : 0.7}
                disabled={isDisabled}
              >
                {isMuted && key === 'mute' ? (
                  <UnmuteIcon
                    width={22}
                    height={22}
                    color={isDisabled ? '#FFFFFF66' : COLORS.white}
                  />
                ) : (
                  <Icon
                    width={22}
                    height={22}
                    color={isDisabled ? '#FFFFFF66' : COLORS.white}
                  />
                )}
                <Text
                  className={`text-xs font-int-regular text-center ${isDisabled ? 'text-gray-21' : 'text-white'}`}
                >
                  {isMuted && key === 'mute' ? 'Unmute' : label}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
    );
  }
);
