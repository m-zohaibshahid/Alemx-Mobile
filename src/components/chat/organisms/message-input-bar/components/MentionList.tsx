import React from 'react';
import { View, FlatList, TouchableOpacity, Text } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import { COLORS } from 'lib/colors';
import type { GroupMember } from '../types';

interface MentionListProps {
  members: GroupMember[];
  onSelect: (member: GroupMember) => void;
  maxHeight: number;
  /** Substring to highlight (e.g. text after @). Match full name first, then username. */
  highlightText?: string;
}

/** Renders text with optional highlight segment (e.g. query match). */
function TextWithHighlight({
  text,
  highlightText,
  prefix,
  className = 'text-base text-white font-medium',
}: {
  text: string;
  highlightText?: string;
  prefix?: string;
  className?: string;
}) {
  if (!highlightText?.trim()) {
    return (
      <TextPrimary className={className}>
        {prefix}{text}
      </TextPrimary>
    );
  }
  const q = highlightText.toLowerCase().trim();
  const lower = text.toLowerCase();
  const idx = lower.indexOf(q);
  if (idx === -1) {
    return (
      <TextPrimary className={className}>
        {prefix}{text}
      </TextPrimary>
    );
  }
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + q.length);
  const after = text.slice(idx + q.length);
  return (
    <TextPrimary className={className}>
      {prefix}{before}
      <Text style={{ color: COLORS.primary, fontWeight: '600' }}>{match}</Text>
      {after}
    </TextPrimary>
  );
}

/**
 * Mention row: if query matched full name, show only full name (with highlight).
 * If matched by username, show full name as primary and @username as secondary below.
 */
function MentionRow({ member, highlightText }: { member: GroupMember; highlightText?: string }) {
  const fullName = (member.name ?? '').trim();
  const username = member.username ?? '';
  const q = (highlightText ?? '').toLowerCase().trim();
  const matchedByName = fullName.length > 0 && (fullName.toLowerCase().includes(q) || fullName.toLowerCase().startsWith(q));

  if (matchedByName) {
    return (
      <TextWithHighlight
        text={fullName}
        highlightText={highlightText}
        className="text-base text-white font-medium"
      />
    );
  }

  if (fullName && username) {
    return (
      <View>
        <TextPrimary className="text-base text-white font-medium">{fullName}</TextPrimary>
        <TextWithHighlight
          text={username}
          highlightText={highlightText}
          prefix="@"
          className="text-sm text-white/60 mt-0.5"
        />
      </View>
    );
  }

  return (
    <TextWithHighlight
      text={username}
      highlightText={highlightText}
      prefix="@"
      className="text-base text-white font-medium"
    />
  );
}

export function MentionList({ members, onSelect, maxHeight, highlightText }: MentionListProps) {
  return (
    <View
      className="bg-[#131420] border-t border-[#2B2E43] py-1"
      style={{ maxHeight }}
    >
      <FlatList
        data={members}
        keyExtractor={(item) => item.user_id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <TouchableOpacity
            className="py-2.5 px-4"
            onPress={() => onSelect(item)}
            activeOpacity={0.7}
          >
            <MentionRow member={item} highlightText={highlightText} />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View className="py-2.5 px-4">
            <TextPrimary className="text-sm text-white/60">No members found</TextPrimary>
          </View>
        }
      />
    </View>
  );
}
