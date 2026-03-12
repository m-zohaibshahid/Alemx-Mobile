import React from 'react';
import { View } from 'react-native';
import { GroupProfileHero } from 'components/chat/molecules/group-profile-hero';
import { GroupProfileActionTools } from 'components/chat/molecules/group-profile-action-tools';
import {
  GroupProfileTabs,
  type GroupProfileTabType,
} from 'components/chat/molecules/group-profile-tabs';

export interface GroupProfileDetailContentProps {
  onBack: () => void;
  onEdit?: () => void;
  displayAvatar: string;
  displayName: string;
  memberCountDisplay: number;
  showEditButton: boolean;
  isMuted: boolean;
  onMute: () => void;
  onMore: () => void;
  moreButtonRef: React.RefObject<View | null> | null;
  showAddMembers: boolean;
  onAddMembers?: () => void;
  tabs: GroupProfileTabType[];
  selectedTab: GroupProfileTabType;
  onTabChange: (tab: GroupProfileTabType) => void;
  children: React.ReactNode;
}

export function GroupProfileDetailContent({
  onBack,
  onEdit,
  displayAvatar,
  displayName,
  memberCountDisplay,
  showEditButton,
  isMuted,
  onMute,
  onMore,
  moreButtonRef,
  showAddMembers,
  onAddMembers,
  tabs,
  selectedTab,
  onTabChange,
  children,
}: GroupProfileDetailContentProps) {
  return (
    <>
      <GroupProfileHero
        onBack={onBack}
        onEdit={onEdit}
        displayAvatar={displayAvatar}
        displayName={displayName}
        memberCountDisplay={memberCountDisplay}
        showEditButton={showEditButton}
      />
      <GroupProfileActionTools
        isMuted={isMuted}
        onMute={onMute}
        onMore={onMore}
        moreButtonRef={moreButtonRef}
        showAddMembers={showAddMembers}
        onAddMembers={onAddMembers}
      />
      <GroupProfileTabs
        tabs={tabs}
        selectedTab={selectedTab}
        onTabChange={onTabChange}
      />
      <View className="bg-[#0b0d13] h-full">{children}</View>
    </>
  );
}
