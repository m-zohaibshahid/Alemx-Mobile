import React from 'react';
import { View } from 'react-native';
import { Timestamp } from 'components/chat/atoms/timestamp';
import { UnreadBadge } from 'components/chat/atoms/unread-badge';
import { StatusIcon } from 'components/chat/atoms/status-icon';
import PinIcon from 'assets/svgs/pin.svg';
import PriorityStatus from 'assets/svgs/green_check_status.svg';

interface ChatMetaProps {
  timestamp: string;
  unreadCount?: number;
  status?: 'delivered' | 'read' | 'sent';
  isPinned?: boolean;
  className?: string;
  isPriority?: boolean;
}

export function ChatMeta({
  timestamp,
  unreadCount,
  status,
  isPinned,
  className = '',
  isPriority,
}: ChatMetaProps) {
  const hasUnread = (unreadCount || 0) > 0;
  // Show status if it exists and there are no unread messages
  const showStatus = status && !hasUnread;
  const isDayName = timestamp && typeof timestamp === 'string' && timestamp.length <= 3; // "Wed", "Tue", etc.

  return (
    <View className={`items-end justify-between min-w-[60px] ${className}`}>
      {/* Top row: Timestamp with status icon */}
      <View className='flex-row items-center mb-1.5'>
        {showStatus ? (
          <View className="mr-1.5">
            <StatusIcon status={status} />
          </View>
        ) : isPriority ? (
          <View className="mr-1.5">
            <PriorityStatus />
          </View>
        ) : null}

        <Timestamp timestamp={timestamp} />
      </View>

      {/* Bottom row: Pin icon or Unread badge */}
      <View className='flex-row items-center justify-end min-h-[20px]'>
        {isPinned && (
          <View className='mr-1'>
            <PinIcon color='#67686E' width={16} height={16} />
          </View>
        )}
        {!isDayName && hasUnread && (
          <UnreadBadge count={unreadCount || 0} isPriority={isPriority} />
        )}
      </View>
    </View>
  );
}

