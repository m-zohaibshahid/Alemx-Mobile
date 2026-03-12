import React from 'react';
import { View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { Avatar } from 'components/chat/atoms/avatar';

export interface GroupProfileMember {
  user_id: string;
  username?: string;
  userImage?: string;
  status?: 'online' | 'offline' | 'away' | 'busy';
  lastSeen?: string;
  name?: string;
}

export interface GroupProfileMembersListProps {
  members: GroupProfileMember[];
  currentUserId: string | undefined;
  groupData: { owner_id?: string; admin_ids?: string[] } | null;
  loading: boolean;
  formatLastSeen: (lastSeen: string | undefined) => string;
  onMemberPress: (userId: string) => void;
}

export function GroupProfileMembersList({
  members,
  currentUserId,
  groupData,
  loading,
  formatLastSeen,
  onMemberPress,
}: GroupProfileMembersListProps) {
  if (loading) {
    return (
      <View className="bg-[#0b0d13]">
        <View className="mt-[30%] justify-center items-center">
          <ActivityIndicator size="small" color={COLORS.primary} />
          <TextSecondary className="text-sm text-gray-21 text-center mt-[10px]">
            Loading members...
          </TextSecondary>
        </View>
      </View>
    );
  }

  if (members.length === 0) {
    return (
      <View className="bg-[#0b0d13]">
        <TextSecondary className="text-sm text-gray-21 text-center my-[30%]">
          No members to display
        </TextSecondary>
      </View>
    );
  }

  return (
    <View className="bg-[#0b0d13]">
      <ScrollView className="bg-[#0b0d13]">
        {members.map((member, idx) => {
          const isOwner =
            groupData?.owner_id != null &&
            String(member.user_id) === String(groupData.owner_id);
          const isAdmin = (groupData?.admin_ids || []).some(
            (id: string) => String(id) === String(member.user_id)
          );
          const displayName =
            String(member.user_id) === String(currentUserId)
              ? 'You'
              : member.name || member.username || 'Unknown';

          return (
            <React.Fragment key={member.user_id}>
              <TouchableOpacity
                className="flex-row items-center py-3 mx-4"
                onPress={() => onMemberPress(member.user_id)}
                activeOpacity={0.7}
              >
                <Avatar
                  uri={member.userImage}
                  size={32}
                  name={member.name || member.username}
                />
                <View className="flex-1 ml-3">
                  <TextPrimary className="text-base text-white">
                    {displayName}
                  </TextPrimary>
                  <TextSecondary className="mt-0.5 text-gray-20">
                    {member.status === 'online'
                      ? 'Online'
                      : member.lastSeen
                        ? formatLastSeen(member.lastSeen)
                        : 'Offline'}
                  </TextSecondary>
                </View>
                {(isOwner || isAdmin) && (
                  <View className="px-1.5 py-0.5 rounded-lg bg-blue-2">
                    <TextSecondary className="text-[10px] text-gray-20 font-int-regular">
                      {isOwner ? 'Owner' : 'Admin'}
                    </TextSecondary>
                  </View>
                )}
              </TouchableOpacity>
              {idx !== members.length - 1 && (
                <View className="h-px bg-gray-2" />
              )}
            </React.Fragment>
          );
        })}
      </ScrollView>
    </View>
  );
}
