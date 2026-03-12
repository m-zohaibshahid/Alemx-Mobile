import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Avatar } from 'components/chat/atoms/avatar';
import { ChatPreview } from 'components/chat/molecules/chat-preview';
import { ChatMeta } from 'components/chat/molecules/chat-meta';
import { COLORS } from 'lib/colors';
import type { ChatItem } from 'navigation/screens/chats/dummy-data';
import CheckRedIcon from 'assets/svgs/check-red.svg';

interface ChatListItemProps {
  chat: ChatItem;
  isSelectionMode?: boolean;
  isSelected?: boolean;
  onSelectPress?: () => void;
  isPriority?: boolean;
  isPriorityTab?: boolean;
  isSearchMode?: boolean;
}

export function ChatListItem({
  chat,
  isSelectionMode = false,
  isSelected = false,
  onSelectPress,
  isPriority = false,
  isPriorityTab = false,
  isSearchMode = false
}: ChatListItemProps) {


  const hasUnread = chat.unreadCount !== undefined && chat.unreadCount > 0;

  let backgroundColor: any = hasUnread ? COLORS.bottomSheetBg : COLORS.primaryBg;

  if (isSelectionMode && isSelected) {
    backgroundColor = 'rgba(255, 255, 255, 0.1)'
  }

  const avatarName = chat.isGroup ? undefined : chat.name;

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View className='mr-3' style={{ position: 'relative' }}>
        <Avatar uri={chat.avatar} size={40} name={avatarName} isGroup={chat.isGroup} />
        {isSelectionMode && isSelected && (
          <View style={styles.checkIconContainer}>
            <CheckRedIcon width={16} height={16} />
          </View>
        )}
      </View>

      <View className='flex-1 flex-row items-start justify-between'>
        <ChatPreview
          name={chat.name}
          lastMessage={chat.lastMessage}
          isGroup={chat.isGroup}
          lastSender={chat.lastSender}
          isMuted={chat.isMuted}
          isTyping={chat.isTyping}
          typingUserName={chat.typingUserName}
          className='flex-1 mr-3'
          isPriority={isPriority}
          showBlur={isPriority}
        />
        {!isSearchMode && (
          <ChatMeta
            timestamp={chat.timestamp}
            unreadCount={chat.unreadCount}
            status={chat.status}
            isPinned={chat.isPinned}
            isPriority={isPriority}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.brdrPrimaryDm
  },
  checkIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primaryBg
  },
  priorityIndicator: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#22C55E',
    borderWidth: 2,
    borderColor: COLORS.primaryBg
  }
});

