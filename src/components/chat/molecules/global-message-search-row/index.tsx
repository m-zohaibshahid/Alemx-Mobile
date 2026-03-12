import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Avatar } from 'components/chat/atoms/avatar';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { COLORS } from 'lib/colors';
import { parseUTCTimestamp } from 'lib/utils/date';
import dayjs from 'dayjs';
import type { GlobalMessageSearchResult } from 'services/chat/chats';

const SNIPPET_MAX_LENGTH = 80;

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

function formatMessageDate(createdAt: string): string {
  const ms = parseUTCTimestamp(createdAt);
  const date = dayjs(ms);
  const currentYear = dayjs().year();
  if (date.year() === currentYear) {
    return date.format('DD.MM');
  }
  return date.format('DD.MM.YY');
}

function getSnippet(content: string): string {
  const trimmed = (content || '').trim();
  if (trimmed.length <= SNIPPET_MAX_LENGTH) return trimmed;
  return trimmed.substring(0, SNIPPET_MAX_LENGTH) + '...';
}

export interface GlobalMessageSearchRowProps {
  result: GlobalMessageSearchResult;
  searchTerm: string;
  onPress: (result: GlobalMessageSearchResult) => void;
}

export function GlobalMessageSearchRow({
  result,
  searchTerm,
  onPress,
}: GlobalMessageSearchRowProps) {
  const { chat, message } = result;
  const displayName = chat.display_name || message.sender_name || 'Unknown';
  const avatarUri = chat.display_avatar || message.sender_avatar;
  const snippet = getSnippet(message.content || '');

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(result)}
      activeOpacity={0.7}
    >
      <Avatar
        uri={avatarUri}
        size={40}
        name={displayName}
      />
      <View style={styles.contentContainer}>
        <TextPrimary style={styles.senderName} numberOfLines={1}>
          {message.sender_name}
        </TextPrimary>
        <TextSecondary style={styles.messagePreview} numberOfLines={1}>
          {highlightSearchTerm(snippet, searchTerm)}
        </TextSecondary>
      </View>
      <TextSecondary style={styles.timestamp}>
        {formatMessageDate(message.created_at)}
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
    backgroundColor: COLORS.primaryBg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.brdrPrimaryDm,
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
