import React from 'react';
import { View, Image, Text, TouchableOpacity } from 'react-native';
import { getAvatarColor } from 'components/chat/atoms/avatar';
import { styles } from '../styles';

interface MediaBubbleAvatarProps {
  senderAvatar?: string;
  senderName?: string;
  senderId?: string;
  onAvatarPress?: (senderId: string) => void;
}

const isPlaceholderAvatar = (url: string | undefined): boolean => {
  if (!url) return true;
  return url.includes('example.com/avatar');
};

export function MediaBubbleAvatar({
  senderAvatar,
  senderName,
  senderId,
  onAvatarPress,
}: MediaBubbleAvatarProps) {
  const userInitial = senderName ? senderName[0]?.toUpperCase() : '?';
  const avatarBgColor = senderName ? getAvatarColor(senderName) : '#666';
  const shouldShowInitials = isPlaceholderAvatar(senderAvatar);

  const avatarContent =
    senderAvatar && !shouldShowInitials ? (
      <Image source={{ uri: senderAvatar }} style={styles.avatar} />
    ) : (
      <View style={[styles.avatarPlaceholder, { backgroundColor: avatarBgColor }]}>
        <Text style={styles.avatarText}>{userInitial}</Text>
      </View>
    );

  return (
    <View style={styles.avatarContainer}>
      {onAvatarPress && senderId ? (
        <TouchableOpacity
          onPress={() => onAvatarPress(senderId)}
          activeOpacity={0.7}
          style={!(senderAvatar && !shouldShowInitials) ? { alignSelf: 'flex-start' } : undefined}
        >
          {avatarContent}
        </TouchableOpacity>
      ) : (
        avatarContent
      )}
    </View>
  );
}
