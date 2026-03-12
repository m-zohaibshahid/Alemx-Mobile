import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Avatar } from 'components/chat/atoms/avatar';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import DoubleCheckReadIcon from 'assets/svgs/double-check-read.svg';
import { COLORS } from 'lib/colors';

interface ForwardedMessageProps {
  senderName: string;
  senderAvatar?: string;
  content: string;
  timestamp?: string;
  isRead?: boolean;
  onPress?: () => void;
  onLongPress?: (event: any) => void;
}

export function ForwardedMessage({
  senderName,
  senderAvatar,
  content,
  timestamp = 'now',
  isRead = true,
  onPress,
  onLongPress
}: ForwardedMessageProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
      style={styles.container}>
      <Avatar uri={senderAvatar} size={40} className='mr-3' />
      
      <View className='flex-1'>
        <View className='flex-row items-center mb-0.5'>
          <TextPrimary className='text-base font-inter font-semibold text-white mr-1.5'>
            {senderName}
          </TextPrimary>
          <ArrowRightIcon width={12} height={12} />
        </View>
        
        <TextSecondary className='text-sm font-inter font-regular text-txt-dm-secondary'>
          {content}
        </TextSecondary>
      </View>

      <View className='items-end ml-2' style={{ minWidth: 50 }}>
        {isRead && (
          <View className='mb-0.5'>
            <DoubleCheckReadIcon width={18} height={18} />
          </View>
        )}
        <TextSecondary className='text-xs font-inter font-regular text-txt-dm-secondary'>
          {timestamp}
        </TextSecondary>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.primaryBg
  }
});

