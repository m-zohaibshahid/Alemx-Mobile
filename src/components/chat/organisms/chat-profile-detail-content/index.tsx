import React from 'react';
import { View } from 'react-native';
import { ChatProfileHero } from 'components/chat/molecules/chat-profile-hero';
import { ChatProfileActionTools } from 'components/chat/molecules/chat-profile-action-tools';
import {
  ChatProfileTabs,
  type ChatProfileTabType,
} from 'components/chat/molecules/chat-profile-tabs';
import type { ChatProfileToolItem } from 'components/chat/molecules/chat-profile-action-tools';

export interface ChatProfileDetailContentProps {
  onBack: () => void;
  onShare: () => void;
  displayAvatar: string;
  displayName: string;
  statusText: string;
  tools: ChatProfileToolItem[];
  isMuted: boolean;
  onActionPress: (action: string) => void;
  moreButtonRef: React.RefObject<View | null> | null;
  muteButtonRef: React.RefObject<View | null> | null;
  UnmuteIcon: React.ComponentType<{
    width?: number;
    height?: number;
    color?: string;
  }>;
  tabs: ChatProfileTabType[];
  selectedTab: ChatProfileTabType;
  onTabChange: (tab: ChatProfileTabType) => void;
  children: React.ReactNode;
}

export function ChatProfileDetailContent({
  onBack,
  onShare,
  displayAvatar,
  displayName,
  statusText,
  tools,
  isMuted,
  onActionPress,
  moreButtonRef,
  muteButtonRef,
  UnmuteIcon,
  tabs,
  selectedTab,
  onTabChange,
  children,
}: ChatProfileDetailContentProps) {
  return (
    <>
      <ChatProfileHero
        onBack={onBack}
        onShare={onShare}
        displayAvatar={displayAvatar}
        displayName={displayName}
        statusText={statusText}
      />
      <ChatProfileActionTools
        tools={tools}
        isMuted={isMuted}
        onActionPress={onActionPress}
        UnmuteIcon={UnmuteIcon}
        moreButtonRef={moreButtonRef}
        muteButtonRef={muteButtonRef}
      />
      <ChatProfileTabs
        tabs={tabs}
        selectedTab={selectedTab}
        onTabChange={onTabChange}
      />
      <View className="bg-[#0b0d13] h-full">{children}</View>
    </>
  );
}
