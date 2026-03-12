import React, { useEffect, useRef, useMemo, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Image, Text, Animated, Linking, Alert } from 'react-native';
import { useDoubleTapToReact } from 'hooks/useDoubleTapToReact';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { StatusIcon } from 'components/chat/atoms/status-icon';
import { COLORS } from 'lib/colors';
import RadioButtonIcon from 'assets/svgs/radio-button.svg';
import RadioButtonSelectedIcon from 'assets/svgs/radio-button-selected.svg';
import { Avatar } from 'components/chat/atoms/avatar';
import { parseLinks } from 'lib/utils/parseLinks';
import GalleryIcon from 'assets/svgs/gallery.svg';
import SentArrow from 'assets/images/sent-arrow.png';
import ReceivedArrow from 'assets/images/receive-arrow.png';

import VideoPlayIcon from 'assets/svgs/video-play.svg';
import FileIcon from 'assets/svgs/file.svg';
import { PaidDateSeperator } from '../paid-date-sepertaor';
import { detectEmojiMessage, getEmojiFontSize } from 'utils/DetectEmojiMessage';

const MAX_TEXT_LENGTH = 861;
const TRUNCATE_AT = MAX_TEXT_LENGTH - 3;

interface LinkPreview {
  url: string;
  title: string;
  description: string;
  imageUrl?: string;
  siteName?: string;
}

interface Reaction {
  reaction_value: string;
  count: number;
  users: Array<{ user_id: string; username: string; avatar?: string }> | string[]; // Array of user objects or user IDs (for backward compatibility)
}

interface RepliedMessage {
  id: string;
  content: string;
  senderName: string;
  senderId: string;
  /** When replying to a media message: 'image' | 'video' | 'file'. Omitted for text. */
  replyType?: 'text' | 'image' | 'video' | 'file';
  /** Thumbnail URL for image/video reply preview. */
  thumbnailUrl?: string;
}

interface MessageBubbleProps {
  replyRequested?: boolean;
  replyRequested?: boolean;
  text: string;
  timestamp: string;
  isSent: boolean; // true if sent by current user, false if received
  isRead?: boolean;
  isEdited?: boolean;
  isDeleted?: boolean; // True if message was soft deleted
  status?: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ'; // Message delivery status
  linkPreview?: LinkPreview;
  reactions?: Reaction[];
  replyTo?: string; // Message ID this message is replying to
  repliedMessage?: RepliedMessage; // The message being replied to
  currentUserId?: string | null; // Current logged-in user ID
  onPress?: (event: any) => void;
  onLongPress?: (event: any) => void;
  onReplyPreviewPress?: (replyToMessageId: string) => void; // Callback when reply preview is pressed
  // Selection mode props
  isSelectionMode?: boolean;
  isSelected?: boolean;
  onSelectPress?: () => void;
  isHighlighted?: boolean;
  // Group chat props
  isGroupChat?: boolean;
  senderAvatar?: string;
  senderName?: string;
  senderId?: string;
  onAvatarPress?: (senderId: string) => void;
  reactionsEnabled?: boolean;
  longPressOverlayVisible?: boolean;
  /** Called when user double-taps (to add heart reaction). */
  onDoubleTap?: () => void;
  /** Mentioned users from message.mentions (API/WebSocket). When provided, @name in content is highlighted using this data. */
  mentions?: Array<{ user_id: string; name?: string | null; username?: string | null; avatar?: string | null }>;
  /** Optional variant for special layouts like transaction messages. Defaults to 'default'. */
  variant?: 'default' | 'transaction';
  /** Optional CTA label for special variants (e.g. transaction \"Open Wallet\" button). */
  ctaLabel?: string;
  /** Optional CTA press handler (e.g. navigate to wallet). */
  onCtaPress?: () => void;
  /** Transaction metadata from message.metadata.transaction. When present, displays "You've sent X ASSET" (sender) or "You've received X ASSET" (receiver). */
  transactionMetadata?: { amount: string; asset: string };
}

export function MessageBubble({
  text,
  timestamp,
  isSent,
  isRead = false,
  isEdited = false,
  isDeleted = false,
  status,
  linkPreview,
  reactions = [],
  replyTo,
  repliedMessage,
  currentUserId,
  onPress,
  onLongPress,
  onReplyPreviewPress,
  isSelectionMode = false,
  isSelected = false,
  onSelectPress,
  isHighlighted = false,
  isGroupChat = false,
  senderAvatar,
  senderName,
  senderId,
  onAvatarPress,
  reactionsEnabled = true,
  longPressOverlayVisible = false,
  replyRequested = false,
  onDoubleTap,
  mentions,
  variant = 'default',
  ctaLabel,
  onCtaPress,
  transactionMetadata,
}: MessageBubbleProps) {
  const highlightAnim = useRef(new Animated.Value(0)).current;
  const [textExpanded, setTextExpanded] = useState(false);

  const effectiveOnPress = isSelectionMode && onSelectPress ? onSelectPress : isDeleted ? undefined : onPress;
  const effectiveOnLongPress = isSelectionMode ? undefined : onLongPress;
  const { onPress: wrappedOnPress, onLongPress: wrappedOnLongPress } = useDoubleTapToReact(
    effectiveOnPress,
    effectiveOnLongPress,
    onDoubleTap && !isDeleted ? onDoubleTap : undefined
  );

  const { isOnlyEmoji, emojis } = useMemo(() => {
    return detectEmojiMessage(text);
  }, [text]);

  const emojiFontSize = useMemo(() => {
    return getEmojiFontSize(emojis.length);
  }, [emojis.length]);

  useEffect(() => {
    if (isHighlighted) {
      Animated.sequence([
        Animated.timing(highlightAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(highlightAnim, {
          toValue: 0,
          duration: 1700,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      highlightAnim.setValue(0);
    }
  }, [isHighlighted, highlightAnim]);

  const repliedMessageSenderName = repliedMessage
    ? (repliedMessage.senderId === currentUserId ? 'You' : repliedMessage.senderName)
    : '';


  return (
    <View
      style={[
        styles.container,
        isSent ? styles.sentContainer : styles.receivedContainer
      ]}>
      {isHighlighted && (
        <Animated.View
          style={[
            styles.highlightOverlay,
            {
              opacity: highlightAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 0.3]
              })
            }
          ]}
          pointerEvents="none"
        />
      )}

      {isSelectionMode && !isSent && (
        <TouchableOpacity
          onPress={onSelectPress}
          style={{ marginRight: 12 }}
          activeOpacity={0.7}>
          {
            isSelected ? (
              <RadioButtonSelectedIcon width={24} height={24} />
            ) : (
              <RadioButtonIcon width={24} height={24} />
            )
          }
        </TouchableOpacity>
      )}
      {isGroupChat && !isSent && (
        <View style={styles.avatarContainer}>
          {onAvatarPress && senderId ? (
            <TouchableOpacity onPress={() => onAvatarPress(senderId)} activeOpacity={0.7}>
              <Avatar uri={senderAvatar} size={32} name={senderName} />
            </TouchableOpacity>
          ) : (
            <Avatar uri={senderAvatar} size={32} name={senderName} />
          )}
        </View>
      )}
      <View style={[styles.bubbleWrapper, { maxWidth: isGroupChat && !isSent ? '85%' : '90%' }]}>
        <TouchableOpacity
          onPress={
            isSelectionMode && onSelectPress ? onSelectPress
              : isDeleted ? undefined
                : wrappedOnPress
          }
          onLongPress={isSelectionMode ? undefined : wrappedOnLongPress}
          activeOpacity={isDeleted && !isSelectionMode ? 1 : 0.8}
          style={[
            styles.bubble,
            isOnlyEmoji && emojis.length <= 3
              ? styles.sentEmojiBubble
              : isSent
                ? styles.sentBubble
                : styles.receivedBubble
          ]}>

          {isSent && !longPressOverlayVisible && !isOnlyEmoji && emojis.length <= 3 && (
            <>
              <Image source={SentArrow} style={styles.sentArrow} />
            </>
          )}
          {!isSent && !isGroupChat && !isSelectionMode && !longPressOverlayVisible && !isOnlyEmoji && emojis.length <= 3 && (
            <Image source={ReceivedArrow} style={styles.receivedArrow} />
          )}
          {isGroupChat && !isSent && senderName && (
            <TextPrimary className='text-xs font-inter font-semibold text-white mb-1' style={styles.senderName}>
              {senderName}
            </TextPrimary>
          )}

          {!isDeleted && repliedMessage && (
            <TouchableOpacity
              style={[styles.replyPreview, isSent && styles.replyPreviewSent]}
              onPress={(e) => {
                e.stopPropagation();
                if (onReplyPreviewPress && replyTo) {
                  onReplyPreviewPress(replyTo);
                }
              }}
              activeOpacity={0.7}
              disabled={!onReplyPreviewPress || !replyTo}
            >
              <View style={styles.replyPreviewContent}>
                <View style={styles.replyPreviewLeft}>
                  <TextPrimary numberOfLines={1} className='text-xs font-inter font-semibold text-white mb-1'>
                    {repliedMessageSenderName}
                  </TextPrimary>
                  {(repliedMessage.replyType === 'image' || repliedMessage.replyType === 'video') ? (
                    <View style={styles.replyPreviewMediaRow}>
                      <View style={styles.replyPreviewIconWrap}>
                        {repliedMessage.replyType === 'image' ? (
                          <GalleryIcon width={14} height={14} color="#FFFFFF" />
                        ) : (
                          <VideoPlayIcon width={14} height={14} color="#FFFFFF" />
                        )}
                      </View>
                      <TextPrimary className='text-xs font-inter font-regular text-white'>
                        {repliedMessage.replyType === 'image' ? 'Photo' : 'Video'}
                      </TextPrimary>
                    </View>
                  ) : repliedMessage.replyType === 'file' ? (
                    <View style={styles.replyPreviewMediaRow}>
                      <View style={styles.replyPreviewIconWrap}>
                        <FileIcon width={14} height={14} color="#FFFFFF" />
                      </View>
                      <TextPrimary className='text-xs font-inter font-regular text-white'>File</TextPrimary>
                    </View>
                  ) : (
                    <TextSecondary className='text-xs font-inter font-regular text-txt-dm-secondary' numberOfLines={1}>
                      {repliedMessage.content}
                    </TextSecondary>
                  )}
                </View>
                {(repliedMessage.replyType === 'image' || repliedMessage.replyType === 'video') && repliedMessage.thumbnailUrl ? (
                  <Image
                    source={{ uri: repliedMessage.thumbnailUrl }}
                    style={styles.replyPreviewThumb}
                    resizeMode="cover"
                  />
                ) : null}
              </View>
            </TouchableOpacity>
          )}

          {!isDeleted && linkPreview && (
            <View style={styles.linkPreview}>
              <View style={styles.linkContent}>
                {linkPreview.siteName && (
                  <TextSecondary className='text-xs font-inter font-regular text-txt-dm-secondary mb-1'>
                    {linkPreview.siteName}
                  </TextSecondary>
                )}
                <TextPrimary className='text-sm font-inter font-semibold text-white mb-1' numberOfLines={2}>
                  {linkPreview.title}
                </TextPrimary>
                <TextSecondary className='text-xs font-inter font-regular text-txt-dm-secondary' numberOfLines={2}>
                  {linkPreview.description}
                </TextSecondary>
              </View>
              {linkPreview.imageUrl && (
                <Image
                  source={{ uri: linkPreview.imageUrl }}
                  style={styles.linkImage}
                  resizeMode='cover'
                />
              )}
            </View>
          )}

          {isDeleted ? (
            <View style={styles.deletedMessageContainer}>
              <Text style={styles.prohibitedIcon}>🚫</Text>
              <View>
                {isSent ? (
                  <Text style={styles.deletedMessageText}>
                    You deleted <Text style={styles.italicText}>this</Text> message.
                  </Text>
                ) : (
                  <Text style={styles.deletedMessageText}>
                    This message was deleted.
                  </Text>
                )}
              </View>
            </View>
          ) : variant === 'transaction' ? (
            <View style={styles.transactionContent}>
              {(transactionMetadata || text) && (
                <TextPrimary className='text-base font-inter font-medium text-white'>
                  {transactionMetadata
                    ? (isSent
                      ? `You've sent ${transactionMetadata.amount} ${transactionMetadata.asset}`
                      : `You've received ${transactionMetadata.amount} ${transactionMetadata.asset}`)
                    : text}
                </TextPrimary>
              )}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={(e) => {
                  e.stopPropagation();
                  if (onCtaPress) {
                    onCtaPress();
                  }
                }}
                style={styles.transactionButton}
              >
                <TextPrimary className='text-[15px] font-inter font-medium text-white'>
                  {ctaLabel || 'Open Wallet'}
                </TextPrimary>
              </TouchableOpacity>
            </View>
          ) : text ? (
            <View>
              {isOnlyEmoji && emojis.length <= 3 ? (
                <Text
                  style={{
                    fontSize: emojiFontSize,
                    lineHeight: emojiFontSize + 6,
                    textAlign: isSent ? 'right' : 'left',
                  }}
                >
                  {emojis.join('')}
                </Text>
              ) : (
                <TextWithLinks
                  text={
                    text.length > MAX_TEXT_LENGTH && !textExpanded
                      ? text.slice(0, TRUNCATE_AT)
                      : text
                  }
                  mentions={mentions}
                  suffix={
                    text.length > MAX_TEXT_LENGTH && !textExpanded ? (
                      <>
                        <Text style={{ color: '#FFFFFF', fontSize: 16 }}> ... </Text>
                        <Text
                          style={{
                            color: COLORS.primary,
                            fontSize: 16,
                            fontFamily: 'Inter',
                          }}
                          onPress={(e) => {
                            e?.stopPropagation?.();
                            setTextExpanded(true);
                          }}
                          suppressHighlighting
                        >
                          Read more
                        </Text>
                      </>
                    ) : undefined
                  }
                />
              )}
            </View>

          ) : null}



          <View
            style={[
              styles.footer,
              isOnlyEmoji && emojis.length <= 3 && (
                isSent ? styles.emojiFooterSent : styles.emojiFooterReceived
              )
            ]}
          >            {!isDeleted && reactions.length > 0 ? (
            <View style={styles.reactionsContainer}>
              {reactions.map((reaction) => (
                <ReactionGroup
                  key={reaction.reaction_value}
                  emoji={reaction.reaction_value}
                  users={reaction.users}
                />
              ))}
            </View>
          ) : (
            <View style={styles.reactionsContainer} />
          )}

            <View style={{ flexDirection: 'row', alignItems: 'center', }}>
              {!isDeleted && isEdited && (
                <TextSecondary className=' font-inter font-regular text-txt-dm-secondary mr-1' style={{ fontSize: 10 }}>
                  edited
                </TextSecondary>
              )}
              <TextSecondary className='font-inter font-regular text-txt-dm-secondary' style={{ fontSize: 11 }}>
                {timestamp}
              </TextSecondary>
              {isSent && !isDeleted && (
                <View style={styles.statusIcon}>
                  <StatusIcon status={status === 'PENDING' ? 'pending' : (isRead ? 'read' : (status === 'DELIVERED' ? 'delivered' : 'sent'))} />
                </View>
              )}
            </View>
            {/* Reply requested */}
            {replyRequested && !isDeleted && (
              <View className="flex items-center">
                <PaidDateSeperator leftText="Reply requested" />
              </View>
            )}
            {/* Reply requested */}
            {replyRequested && !isDeleted && (
              <View className="flex items-center">
                <PaidDateSeperator leftText="Reply requested" />
              </View>
            )}
          </View>
        </TouchableOpacity>
      </View>
      {isSelectionMode && isSent && (
        <TouchableOpacity
          onPress={onSelectPress}
          style={{ marginLeft: 12 }}
          activeOpacity={0.7}>
          {
            isSelected ? (
              <RadioButtonSelectedIcon width={24} height={24} />
            ) : (
              <RadioButtonIcon width={24} height={24} />
            )
          }
        </TouchableOpacity>
      )}
    </View>
  );
}

function escapeRegex(s: string): string {
  return s.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
}

/** Build literal mention strings from message.mentions for highlighting (@name or @username). */
function getMentionHighlightStrings(mentions: Array<{ name?: string | null; username?: string | null }>): string[] {
  const set = new Set<string>();
  for (const m of mentions) {
    const name = (m.name ?? '').trim();
    const username = (m.username ?? '').trim();
    if (name) set.add(`@${name}`);
    if (username) set.add(`@${username}`);
  }
  return Array.from(set).sort((a, b) => b.length - a.length);
}

function TextWithLinks({
  text,
  mentions,
  suffix,
}: {
  text: string;
  mentions?: Array<{ user_id: string; name?: string | null; username?: string | null; avatar?: string | null }>;
  suffix?: React.ReactNode;
}) {
  const textParts = useMemo(() => parseLinks(text), [text]);
  const { mentionRegex, mentionSet } = useMemo(() => {
    if (!mentions?.length) {
      return { mentionRegex: null as RegExp | null, mentionSet: new Set<string>() };
    }
    const strings = getMentionHighlightStrings(mentions);
    if (strings.length === 0) {
      return { mentionRegex: null, mentionSet: new Set<string>() };
    }
    const escaped = strings.map((s) => escapeRegex(s));
    const regex = new RegExp(`(${escaped.join('|')})`, 'g');
    const set = new Set(strings);
    return { mentionRegex: regex, mentionSet: set };
  }, [mentions]);

  const handleLinkPress = async (url: string, event?: any) => {
    if (event) {
      event.stopPropagation();
    }

    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open this link');
      }
    } catch (error) {
      console.error('Error opening link:', error);
      Alert.alert('Error', 'Failed to open link');
    }
  };

  const textStyle = { fontSize: 16, color: '#FFFFFF', fontFamily: 'Inter', fontWeight: '400' as const };
  const mentionStyle = { ...textStyle, color: COLORS.primary };

  const renderTextWithMentions = (plainText: string, partIndex: number) => {
    if (!mentionRegex || mentionSet.size === 0) {
      return <Text key={`text-${partIndex}`} style={textStyle}>{plainText}</Text>;
    }
    const segments = plainText.split(mentionRegex);
    return segments.map((seg, i) => {
      const isMention = mentionSet.has(seg);
      return isMention ? (
        <Text
          key={`mention-${partIndex}-${i}`}
          style={mentionStyle}
        >
          {seg}
        </Text>
      ) : (
        <Text key={`text-${partIndex}-${i}`} style={textStyle}>{seg}</Text>
      );
    });
  };

  return (
    <TextPrimary className='text-base font-inter font-regular text-white' style={textStyle}>
      {textParts.map((part, index) => {
        if (part.isLink && part.url) {
          return (
            <Text
              key={`link-${index}`}
              style={{
                ...textStyle,
                color: '#4A9EFF',
                textDecorationLine: 'underline'
              }}
              onPress={(e) => handleLinkPress(part.url!, e)}
            >
              {part.text}
            </Text>
          );
        }
        return <React.Fragment key={`text-${index}`}>{renderTextWithMentions(part.text, index)}</React.Fragment>;
      })}
      {suffix}
    </TextPrimary>
  );
}

function ReactionGroup({ emoji, users }: { emoji: string; users: Array<{ user_id: string; username: string; avatar?: string }> | string[] }) {
  const normalizedUsers: Array<{ user_id: string; username: string; avatar?: string }> =
    users.length > 0 && typeof users[0] === 'string'
      ? (users as string[]).map(userId => ({ user_id: userId, username: 'User' }))
      : users as Array<{ user_id: string; username: string; avatar?: string }>;

  return (
    <View style={styles.reactionGroup}>
      <Text style={styles.reactionEmoji}>{emoji}</Text>
      {normalizedUsers.slice(0, 3).map((user, index) => (
        <Avatar uri={user.avatar} size={20} name={user.username} />
      ))}
      {normalizedUsers.length > 3 && (
        <Text style={styles.reactionCount}>+{normalizedUsers.length - 3}</Text>
      )}
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    paddingVertical: 4,
    flexDirection: 'row',
    position: 'relative',
    alignItems: 'flex-end',
  },
  sentContainer: {
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
  },
  receivedContainer: {
    justifyContent: 'flex-start',
    paddingHorizontal: 12,

  },
  avatarContainer: {
    marginRight: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  bubbleWrapper: {
    maxWidth: '90%',
    position: 'relative',
  },
  bubble: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16
  },
  senderName: {
    marginBottom: 4,
    opacity: 0.9,
  },
  highlightOverlay: {
    position: 'absolute',
    top: -4,
    left: 0,
    right: 0,
    bottom: -4,
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    zIndex: 0,
  },

  sentArrow: {
    position: 'absolute',
    bottom: 0,
    right: -4,
    width: 15,
    height: 10,
  },
  receivedArrow: {
    position: 'absolute',
    bottom: 0,
    left: -4,
    width: 15,
    height: 10,
  },

  sentBubble: {
    backgroundColor: '#27283F',
    minWidth: 150,
  },
  sentEmojiBubble: {
    backgroundColor: 'transparent',
    minWidth: 150,
  },
  receivedBubble: {
    backgroundColor: '#151623',
    borderBottomLeftRadius: 4,
    minWidth: 150,
  },
  linkPreview: {
    flexDirection: 'row',
    marginBottom: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    overflow: 'hidden'
  },
  linkImage: {
    width: 80,
    height: 80,
    backgroundColor: COLORS.searchInputBg
  },
  linkContent: {
    flex: 1,
    padding: 10
  },
  replyPreview: {
    flexDirection: 'row',
    marginBottom: 8,
    backgroundColor: '#FFFFFF0D',
    borderRadius: 8,
    padding: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#FFFFFF66',
  },
  replyPreviewSent: {
    borderLeftColor: '#FFFFFF66',
  },
  replyPreviewContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  replyPreviewLeft: {
    flex: 1,
    marginRight: 8,
    minWidth: 0,
  },
  replyPreviewMediaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  replyPreviewIconWrap: {
    marginRight: 6,
  },
  replyPreviewThumb: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  replyIndicator: {
    width: 3,
    backgroundColor: '#FFFFFF40',
    marginRight: 8,
    borderRadius: 2,
    minHeight: 40
  },
  footer: {
    flexDirection: 'row',
    alignItems: "flex-end",
    justifyContent: 'space-between',
  },
  emojiFooterSent: {
    backgroundColor: '#27283F',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignSelf: 'flex-end',
  },

  emojiFooterReceived: {
    backgroundColor: '#151623',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },

  statusIcon: {
    marginLeft: 4
  },
  reactionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: 4,
    gap: 6
  },
  reactionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF1A',
    borderRadius: 16,
    paddingHorizontal: 6,
    paddingVertical: 4,
    marginRight: 4
  },
  reactionEmoji: {
    fontSize: 14,
    marginRight: 4
  },
  reactionAvatar: {
    marginLeft: -4,
    borderWidth: 1.5,
    borderColor: '#2B2E43',
    borderRadius: 10,
    overflow: 'hidden'
  },
  avatarImage: {
    width: 20,
    height: 20,
    borderRadius: 10
  },
  reactionAvatarPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden'
  },
  reactionAvatarText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600'
  },
  reactionCount: {
    fontSize: 10,
    color: '#FFFFFF99',
    marginLeft: 2,
    fontWeight: '500'
  },
  deletedMessageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  prohibitedIcon: {
    fontSize: 14,
    color: '#FFFFFF66',
    marginRight: 2
  },

  deletedMessageText: {
    color: '#FFFFFF66',
    fontSize: 16,
    fontFamily: 'Inter-Regular'
  },
  italicText: {
    fontStyle: 'italic'
  },
  transactionContent: {
    gap: 8,
  },
  transactionButton: {
    marginTop: 4,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFF0D',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

