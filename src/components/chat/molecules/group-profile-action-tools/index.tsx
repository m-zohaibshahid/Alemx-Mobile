import React, { forwardRef } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import CallIcon from 'assets/svgs/group-call.svg';
import BellIcon from 'assets/svgs/bell_icon.svg';
import MoreIcon from 'assets/svgs/horizontal-menu.svg';
import UnmuteIcon from 'assets/svgs/unMute-bell.svg';
import PlusIcon from 'assets/svgs/add-person.svg';

export interface GroupProfileActionToolsProps {
  isMuted: boolean;
  onMute: () => void;
  onMore: () => void;
  moreButtonRef: React.RefObject<View | null> | null;
  showAddMembers?: boolean;
  onAddMembers?: () => void;
}

export const GroupProfileActionTools = forwardRef<
  View | null,
  GroupProfileActionToolsProps
>(function GroupProfileActionTools(
  {
    isMuted,
    onMute,
    onMore,
    moreButtonRef,
    showAddMembers = false,
    onAddMembers,
  },
  _ref
) {
  return (
    <View className="px-5">
      <View className="flex-row justify-between py-6 gap-[10px]">
        <TouchableOpacity
          className="flex-1 rounded-2xl py-[10px] bg-blue-18 justify-center items-center gap-2 opacity-50"
          onPress={() => {}}
          activeOpacity={0.7}
          disabled
        >
          <CallIcon width={22} height={22} color="#FFFFFF66" />
          <Text className="text-xs text-gray-21 font-int-regular">Group Call</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-1 rounded-2xl py-[10px] bg-blue-18 justify-center items-center gap-2"
          onPress={onMute}
          activeOpacity={0.7}
        >
          {isMuted ? (
            <UnmuteIcon width={22} height={22} color={COLORS.white} />
          ) : (
            <BellIcon width={22} height={22} color={COLORS.white} />
          )}
          <Text className="text-xs text-white font-int-regular">
            {isMuted ? 'Unmute' : 'Mute'}
          </Text>
        </TouchableOpacity>

        <View ref={moreButtonRef} collapsable={false} className="flex-1">
          <TouchableOpacity
            className="rounded-2xl py-[10px] bg-blue-18 justify-center items-center gap-2"
            onPress={onMore}
            activeOpacity={0.7}
          >
            <MoreIcon width={22} height={22} color={COLORS.white} />
            <Text className="text-xs text-white font-int-regular">More</Text>
          </TouchableOpacity>
        </View>
      </View>

      {showAddMembers && onAddMembers && (
        <TouchableOpacity
          className="flex-row items-center bg-blue-18 rounded-2xl p-5 mb-5"
          onPress={onAddMembers}
        >
          <PlusIcon width={16} height={16} />
          <TextPrimary className="text-base text-white ml-3">Add members</TextPrimary>
        </TouchableOpacity>
      )}
    </View>
  );
});
