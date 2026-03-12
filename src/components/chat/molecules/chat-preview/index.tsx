import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import MuteIcon from 'assets/svgs/mute-chat.svg';
import PaidChatIcon from 'assets/svgs/paid-chat-icon.svg';

interface ChatPreviewProps {
  name: string;
  lastMessage: string;
  isGroup?: boolean;
  lastSender?: string;
  isMuted?: boolean;
  isTyping?: boolean;
  typingUserName?: string;
  className?: string;
  isPriority?: boolean;
  showBlur?: boolean;
}

export function ChatPreview({
  name,
  lastMessage,
  isGroup = false,
  lastSender,
  isMuted = false,
  isTyping = false,
  typingUserName,
  className = '',
  isPriority = false,
  showBlur = false,
}: ChatPreviewProps) {
  return (
    <View className={`flex-1 ${className}`}>
      <View className='flex-row items-center mb-0.5'>
        {isPriority && (
          <View className='mr-2'>
            <PaidChatIcon width={16} height={16} />
          </View>
        )}
        <TextPrimary style={{ maxWidth: '80%' }} numberOfLines={1} className='text-base font-inter font-medium text-white'>
          {name}
        </TextPrimary>
        {isMuted && (
          <View className='ml-1.5'>
            <MuteIcon color='#67686E' width={16} height={16} />
          </View>
        )}
      </View>
      {isGroup && lastSender && !isTyping && lastMessage !== '' && (
        <TextSecondary numberOfLines={1} className='text-sm font-inter font-medium ' style={{ maxWidth: '40%', color: "#ffffff" }}>
          {lastSender}
        </TextSecondary>
      )}
      <View className='flex-row items-start mt-0.5'>
        {showBlur ? (
          <View style={{ flex: 1 }}>
            <Image
              source={require('assets/svgs/blur_privacy.png')}
              style={{ width: 120, height: 30 }}
              resizeMode="contain"
            />
          </View>
        ) : (
          <View style={{ position: 'relative', flex: 1 }}>
            <TextSecondary
              className='text-sm font-inter font-regular '
              numberOfLines={2}
              style={[
                isTyping ? { fontStyle: 'italic', color: '#E63855' } : undefined
              ]}
            >
              {lastMessage}
            </TextSecondary>
          </View>
        )}
      </View>
    </View>
  );
}

