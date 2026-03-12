import React, { useMemo, useState } from 'react';
import { View, Text, Linking, TouchableOpacity } from 'react-native';
import { parseLinks } from 'lib/utils/parseLinks';
import { styles } from '../styles';
import TextPrimary from 'components/typography/text-primary';
import { COLORS } from 'lib/colors';
import type { CaptionMention } from '../types';

const MAX_CAPTION_LENGTH = 861;
const TRUNCATE_AT = MAX_CAPTION_LENGTH - 3;

const LINK_STYLE = { color: '#4A9EFF' as const, textDecorationLine: 'underline' as const };
const CAPTION_TEXT_STYLE = { fontSize: 16, color: '#FFFFFF', fontFamily: 'Inter', fontWeight: '400' as const };
const MENTION_STYLE = { ...CAPTION_TEXT_STYLE, color: COLORS.primary };

function escapeRegex(s: string): string {
  return s.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
}

function getMentionHighlightStrings(mentions: CaptionMention[]): string[] {
  const set = new Set<string>();
  for (const m of mentions) {
    const name = (m.name ?? '').trim();
    const username = (m.username ?? '').trim();
    if (name) set.add(`@${name}`);
    if (username) set.add(`@${username}`);
  }
  return Array.from(set).sort((a, b) => b.length - a.length);
}

interface MediaBubbleCaptionProps {
  caption: string;
  mentions?: CaptionMention[];
}

function handleLinkPress(url: string, event?: any) {
  event?.stopPropagation?.();
  Linking.openURL(url).catch(() => {});
}

export function MediaBubbleCaption({ caption, mentions }: MediaBubbleCaptionProps) {
  const [expanded, setExpanded] = useState(false);
  const isLong = caption.length > MAX_CAPTION_LENGTH;
  const visibleCaption = isLong && !expanded ? caption.slice(0, TRUNCATE_AT) : caption;
  const parts = useMemo(() => parseLinks(visibleCaption), [visibleCaption]);

  const { mentionRegex, mentionSet } = useMemo(() => {
    if (!mentions?.length) return { mentionRegex: null as RegExp | null, mentionSet: new Set<string>() };
    const strings = getMentionHighlightStrings(mentions);
    if (strings.length === 0) return { mentionRegex: null, mentionSet: new Set<string>() };
    const escaped = strings.map((s) => escapeRegex(s));
    const regex = new RegExp(`(${escaped.join('|')})`, 'g');
    return { mentionRegex: regex, mentionSet: new Set(strings) };
  }, [mentions]);

  const renderTextWithMentions = (plainText: string, partIndex: number) => {
    if (!mentionRegex || mentionSet.size === 0) {
      return <Text key={`text-${partIndex}`} style={[styles.captionText, CAPTION_TEXT_STYLE]}>{plainText}</Text>;
    }
    const segments = plainText.split(mentionRegex);
    return segments.map((seg, i) => {
      const isMention = mentionSet.has(seg);
      return (
        <Text
          key={`${partIndex}-${i}`}
          style={[styles.captionText, isMention ? MENTION_STYLE : CAPTION_TEXT_STYLE]}
        >
          {seg}
        </Text>
      );
    });
  };

  if (!caption) return null;
  return (
    <View style={styles.captionContainer}>
      <TextPrimary className='text-base font-inter font-regular text-white' style={CAPTION_TEXT_STYLE}>
        {parts.map((part, index) =>
          part.isLink && part.url ? (
            <Text
              key={`link-${index}`}
              style={[styles.captionText, LINK_STYLE]}
              onPress={(e) => handleLinkPress(part.url!, e)}
            >
              {part.text}
            </Text>
          ) : (
            <React.Fragment key={`text-${index}`}>{renderTextWithMentions(part.text, index)}</React.Fragment>
          )
        )}
        {isLong && !expanded && (
          <>
            <Text style={styles.captionText}> ... </Text>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                setExpanded(true);
              }}
              activeOpacity={0.8}
            >
              <Text style={[styles.captionText, { color: COLORS.primary }]}>Read more</Text>
            </TouchableOpacity>
          </>
        )}
      </TextPrimary>
    </View>
  );
}
