import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Avatar } from 'components/chat/atoms/avatar';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { COLORS } from 'lib/colors';
import type { Message as ReduxMessage } from 'store/redux/chatSlice';

interface SearchResultItemProps {
  message: ReduxMessage;
  searchTerm: string;
  currentUserId: string | null;
  onPress: (message: ReduxMessage) => void;
}

function highlightSearchTerm(text: string, searchTerm: string): React.ReactNode[] {
  if (!searchTerm.trim()) {
    return [<Text key="text">{text}</Text>];
  }

  const parts: React.ReactNode[] = [];
  const lowerText = text.toLowerCase();
  const lowerSearchTerm = searchTerm.toLowerCase().trim();
  let lastIndex = 0;
  let keyIndex = 0;

  let searchIndex = lowerText.indexOf(lowerSearchTerm, lastIndex);
  while (searchIndex !== -1) {
    if (searchIndex > lastIndex) {
      parts.push(
        <Text key={`text-${keyIndex++}`} style={styles.normalText}>
          {text.substring(lastIndex, searchIndex)}
        </Text>
      );
    }

    parts.push(
      <Text key={`highlight-${keyIndex++}`} style={styles.highlightedText}>
        {text.substring(searchIndex, searchIndex + searchTerm.length)}
      </Text>
    );

    lastIndex = searchIndex + searchTerm.length;
    searchIndex = lowerText.indexOf(lowerSearchTerm, lastIndex);
  }

  if (lastIndex < text.length) {
    parts.push(
      <Text key={`text-${keyIndex++}`} style={styles.normalText}>
        {text.substring(lastIndex)}
      </Text>
    );
  }

  return parts;
}

function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

function getMessagePreview(message: ReduxMessage, searchTerm: string): string {
  let preview = '';
  
  if (message.content) {
    preview = message.content;
  } else if (message.fileName) {
    preview = message.fileName;
  } else if (message.type === 'image' || message.type === 'video') {
    preview = 'Media';
  } else if (message.type === 'audio') {
    preview = 'Voice message';
  } else {
    preview = 'Message';
  }
  
  if (preview.length > 100) {
    preview = preview.substring(0, 100) + '...';
  }
  
  return preview;
}

export function SearchResultItem({
  message,
  searchTerm,
  currentUserId,
  onPress,
}: SearchResultItemProps) {
  const isSent = message.isSent || message.senderId === currentUserId;
  const senderName = isSent ? 'You' : (message.senderName || 'Unknown');
  const senderAvatar =message.senderAvatar || undefined;
  const messagePreview = getMessagePreview(message, searchTerm);

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(message)}
      activeOpacity={0.7}
    >
      <Avatar
        uri={senderAvatar}
        size={40}
        name={message.senderName}
      />
      
      <View style={styles.contentContainer}>
        <TextPrimary style={styles.senderName}>
          {senderName}
        </TextPrimary>
        <TextSecondary style={styles.messagePreview}>
          {highlightSearchTerm(messagePreview, searchTerm)}
        </TextSecondary>
      </View>

      <TextSecondary style={styles.timestamp}>
        {formatTimestamp(message.timestamp)}
      </TextSecondary>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.bottomSheetBg,
  },
  contentContainer: {
    flex: 1,
    marginLeft: 12,
    marginRight: 12,
  },
  senderName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 4,
  },
  messagePreview: {
    fontSize: 14,
    color: COLORS.txtDmSecondary,
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 14,
    color: COLORS.txtDmSecondary,
    minWidth: 50,
    textAlign: 'right',
  },
  normalText: {
    color: COLORS.txtDmSecondary,
  },
  highlightedText: {
    color: COLORS.white,
    fontWeight: '600',
  },
});
