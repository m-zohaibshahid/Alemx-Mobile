import React, { useMemo } from 'react';
import {
  View,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  Dimensions,
  Platform,
  ScrollView,
} from 'react-native';
import { BlurView } from '@react-native-community/blur';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { Avatar } from 'components/chat/atoms/avatar';
import type { ReadReceipt } from 'store/redux/chatSlice';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import ReplyIcon from 'assets/svgs/reply.svg';
import CopyIcon from 'assets/svgs/copy-icon.svg';
import PinIcon from 'assets/svgs/pin-white.svg';
import ForwardIcon from 'assets/svgs/forward.svg';
import SelectIcon from 'assets/svgs/checked-outline.svg';
import EditIcon from 'assets/svgs/edit.svg';
import DeleteIcon from 'assets/svgs/deleteAccountIcon.svg';
import ReportIcon from 'assets/svgs/report-icon.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import { StatusIcon } from 'components/chat/atoms/status-icon';
import { REACTION_EMOJI_LIST } from 'components/chat/constants/reaction-emojis';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export type ContextAction = 'reply' | 'copy' | 'pin' | 'forward' | 'select' | 'delete' | 'report' | 'edit' | 'seen-by';

export interface MessageLongPressOverlayProps {
  visible: boolean;
  onClose: () => void;
  /** Centered message preview (read-only bubble) */
  messagePreview: React.ReactNode;
  onReactionSelect: (emoji: string) => void;
  onContextAction: (action: ContextAction) => void;
  /** Reaction bar: optional group restrictions */
  allowedReactions?: string[];
  reactionsMode?: 'ALL' | 'SOME' | 'NONE';
  /** Context menu state */
  isSent?: boolean;
  isDeleted?: boolean;
  isGroupChat?: boolean;
  readReceiptCount?: number;
  canPinMessages?: boolean;
  /** Show Edit only when true (e.g. message within 10 min of creation). Default true when isSent */
  canEdit?: boolean;
  /** When true, show pin options (Pin for me and X / Pin for me) instead of context menu; glass and message stay same */
  showPinOptions?: boolean;
  onPinForMe?: () => void;
  onPinForBoth?: () => void;
  /** Other user/group name for "Pin for me and {otherUserName}" */
  otherUserName?: string;
  /** When true, show Seen by list (Back + user list) instead of context menu; Back returns to context menu */
  showSeenBy?: boolean;
  onSeenByBack?: () => void;
  readReceipts?: ReadReceipt[];
  /** Sender of the message; excluded from Seen by list so we only show who has seen it */
  senderId?: string;
}

const REACTION_BAR_GAP = 16;
const MENU_GAP = 16;
const MESSAGE_MAX_WIDTH = SCREEN_WIDTH * 0.85;

export function MessageLongPressOverlay({
  visible,
  onClose,
  messagePreview,
  onReactionSelect,
  onContextAction,
  allowedReactions,
  reactionsMode = 'ALL',
  isSent = false,
  isDeleted = false,
  isGroupChat = false,
  readReceiptCount = 0,
  canPinMessages = true,
  canEdit = true,
  showPinOptions = false,
  onPinForMe,
  onPinForBoth,
  otherUserName,
  showSeenBy = false,
  onSeenByBack,
  readReceipts = [],
  senderId,
}: MessageLongPressOverlayProps) {
  const receiptsToShow = useMemo(
    () => (senderId ? readReceipts.filter((r) => String(r.user_id) !== String(senderId)) : readReceipts),
    [readReceipts, senderId]
  );
  const emojisToShow = useMemo(() => {
    if (reactionsMode === 'SOME' && allowedReactions && allowedReactions.length > 0) {
      return allowedReactions;
    }
    return [...REACTION_EMOJI_LIST];
  }, [reactionsMode, allowedReactions]);

  if (!visible) return null;

  const handleContextSelect = (action: ContextAction) => {
    onContextAction(action);
    if (action !== 'pin' && action !== 'seen-by') onClose();
  };

  const formatSeenAt = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffInMs = now.getTime() - date.getTime();
      const diffInHours = diffInMs / (1000 * 60 * 60);
      const diffInDays = diffInMs / (1000 * 60 * 60 * 24);
      if (diffInHours < 24) {
        return `today at ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`;
      }
      if (diffInDays < 7) {
        return date.toLocaleDateString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit', hour12: true });
      }
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    } catch {
      return '';
    }
  };

  const handlePinForMe = () => {
    onPinForMe?.();
    onClose();
  };

  const handlePinForBoth = () => {

    onPinForBoth?.();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdropPressable} onPress={onClose}>
        <BlurView
          style={StyleSheet.absoluteFill}
          blurType="dark"
          blurAmount={20}
          reducedTransparencyFallbackColor="rgba(0,0,0,0.75)"
        />
        <Pressable onPress={() => {
          console.log('onPress');
          onClose();
        }}
          style={styles.centeredVertical} >
          <Pressable
            style={[styles.column, { alignSelf: isSent ? 'flex-end' : 'flex-start', alignItems: isSent ? 'flex-end' : 'flex-start',}]}
          >
            <View style={styles.reactionBar}>
              {emojisToShow.map((emoji, index) => (
                <TouchableOpacity
                  key={`${emoji}-${index}`}
                  style={styles.emojiButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    onReactionSelect(emoji);
                    onClose();
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.emoji}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={[styles.messageSlot, { alignItems: isSent ? 'flex-end' : 'flex-start' }]}>{messagePreview}</View>

            {/* Seen by (when X Seen tapped) | Pin options (when Pin tapped) | context menu – below message; same glass */}
            <View style={[styles.menuContainer, showSeenBy && styles.seenByContainer]}>
              <View style={styles.optionsGroup}>
                {showSeenBy ? (
                  <>
                    <TouchableOpacity
                      style={[styles.option, styles.optionFirst, styles.seenByBackRow]}
                      onPress={onSeenByBack}
                      activeOpacity={0.7}
                    >
                      <ArrowLeftIcon color="white" width={20} height={20} />
                      <TextPrimary className="text-base text-white font-regular ml-2">
                        Back
                      </TextPrimary>
                    </TouchableOpacity>
                    {receiptsToShow.length === 0 ? (
                      <View style={[styles.option, styles.optionLast]}>
                        <TextSecondary className="text-base font-regular text-center">
                          No one has seen this message yet
                        </TextSecondary>
                      </View>
                    ) : (
                      <>
                        <View style={styles.divider} />
                        <ScrollView
                          style={styles.seenByScroll}
                          showsVerticalScrollIndicator
                          nestedScrollEnabled
                        >
                          {receiptsToShow.map((receipt, index) => {
                            const isLast = index === receiptsToShow.length - 1;
                            const displayName = receipt.name ?? receipt.username;
                            return (
                              <React.Fragment key={receipt.user_id}>
                                <View
                                  style={[
                                    styles.receiptItem,
                                    index === 0 && styles.receiptItemFirst,
                                    isLast && styles.optionLast,
                                  ]}
                                >
                                  <Avatar uri={receipt.userImage} size={32} name={displayName} />
                                  <View style={styles.receiptInfo}>
                                    <TextPrimary numberOfLines={1} className="text-base font-regular text-white">
                                      {displayName}
                                    </TextPrimary>
                                    <TextSecondary numberOfLines={1} className="text-sm font-regular text-txt-dm-secondary">
                                      {formatSeenAt(receipt.read_at)}
                                    </TextSecondary>
                                  </View>
                                </View>
                                {!isLast && <View style={styles.divider} />}
                              </React.Fragment>
                            );
                          })}
                        </ScrollView>
                      </>
                    )}
                  </>
                ) : showPinOptions ? (
                  <>
                    {onPinForBoth && otherUserName && (
                      <>
                        <TouchableOpacity
                          style={[styles.option, styles.optionFirst]}
                          onPress={handlePinForBoth}
                          activeOpacity={0.7}
                        >
                          <TextPrimary numberOfLines={1} className="text-base text-white font-regular">
                            Pin for me and {otherUserName}
                          </TextPrimary>
                        </TouchableOpacity>
                        <View style={styles.divider} />
                      </>
                    )}
                    <TouchableOpacity
                      style={[styles.option, onPinForBoth && otherUserName ? styles.optionLast : [styles.optionFirst, styles.optionLast]]}
                      onPress={handlePinForMe}
                      activeOpacity={0.7}
                    >
                      <TextPrimary className="text-base text-white font-regular">
                        Pin for me
                      </TextPrimary>
                    </TouchableOpacity>
                  </>
                ) : isDeleted ? (
                  <TouchableOpacity
                    style={[styles.option, styles.optionFirst, styles.optionLast]}
                    onPress={() => handleContextSelect('delete')}
                    activeOpacity={0.7}
                  >
                    <View style={styles.optionContent}>
                      <DeleteIcon width={20} height={40} color="#FF8000" />
                      <TextPrimary className="text-base font-regular ml-3 flex-1" style={styles.dangerText}>
                        {isSent ? 'Delete' : 'Delete for me'}
                      </TextPrimary>
                    </View>
                  </TouchableOpacity>
                ) : (
                  <>
                    {isGroupChat && isSent && readReceiptCount > 0 && (
                      <>
                        <TouchableOpacity
                          style={[styles.option, styles.optionFirst]}
                          onPress={() => handleContextSelect('seen-by')}
                          activeOpacity={0.7}
                        >
                          <View style={styles.optionContent}>
                            <StatusIcon status="delivered" />
                            <TextPrimary className="text-base text-white font-regular ml-3 flex-1">
                              {readReceiptCount} Seen
                            </TextPrimary>
                            <ArrowRightIcon width={20} height={20} color="white" />
                          </View>
                        </TouchableOpacity>
                        <View style={styles.divider} />
                      </>
                    )}

                    <TouchableOpacity
                      style={[styles.option, !(isGroupChat && isSent && readReceiptCount > 0) && styles.optionFirst]}
                      onPress={() => handleContextSelect('reply')}
                      activeOpacity={0.7}
                    >
                      <View style={styles.optionContent}>
                        <ReplyIcon width={20} height={20} color="white" />
                        <TextPrimary className="text-base text-white font-regular ml-3 flex-1">Reply</TextPrimary>
                      </View>
                    </TouchableOpacity>
                    <View style={styles.divider} />

                    <TouchableOpacity style={styles.option} onPress={() => handleContextSelect('copy')} activeOpacity={0.7}>
                      <View style={styles.optionContent}>
                        <CopyIcon width={20} height={40} color="white" />
                        <TextPrimary className="text-base text-white font-regular ml-3 flex-1">Copy</TextPrimary>
                      </View>
                    </TouchableOpacity>
                    <View style={styles.divider} />

                    {isSent && canEdit && (
                      <>
                        <TouchableOpacity style={styles.option} onPress={() => handleContextSelect('edit')} activeOpacity={0.7}>
                          <View style={styles.optionContent}>
                            <EditIcon width={20} height={20} color="white" />
                            <TextPrimary className="text-base text-white font-regular ml-3 flex-1">Edit</TextPrimary>
                          </View>
                        </TouchableOpacity>
                        <View style={styles.divider} />
                      </>
                    )}

                    {canPinMessages && (
                      <>
                        <TouchableOpacity style={styles.option} onPress={() => handleContextSelect('pin')} activeOpacity={0.7}>
                          <View style={styles.optionContent}>
                            <PinIcon width={20} height={40} color="white" />
                            <TextPrimary className="text-base text-white font-regular ml-3 flex-1">Pin</TextPrimary>
                          </View>
                        </TouchableOpacity>
                        <View style={styles.divider} />
                      </>
                    )}

                    <TouchableOpacity style={styles.option} onPress={() => handleContextSelect('select')} activeOpacity={0.7}>
                      <View style={styles.optionContent}>
                        <SelectIcon width={20} height={40} color="white" />
                        <TextPrimary className="text-base text-white font-regular ml-3 flex-1">Select</TextPrimary>
                      </View>
                    </TouchableOpacity>
                    <View style={styles.divider} />

                    <TouchableOpacity
                      style={[styles.option, !isSent && styles.optionLast]}
                      onPress={() => handleContextSelect('delete')}
                      activeOpacity={0.7}
                    >
                      <View style={styles.optionContent}>
                        <DeleteIcon width={20} height={20} color="#FF8000" />
                        <TextPrimary className="text-base font-regular ml-3 flex-1" style={styles.dangerText}>
                          {isSent ? 'Delete' : 'Delete for me'}
                        </TextPrimary>
                      </View>
                    </TouchableOpacity>

                    {!isSent && (
                      <>
                        <View style={styles.divider} />
                        <TouchableOpacity
                          style={[styles.option, styles.optionLast]}
                          onPress={() => handleContextSelect('report')}
                          activeOpacity={0.7}
                        >
                          <View style={styles.optionContent}>
                            <ReportIcon width={20} height={20} color="#FF8000" />
                            <TextPrimary className="text-base font-regular ml-3 flex-1" style={styles.dangerText}>
                              Report
                            </TextPrimary>
                          </View>
                        </TouchableOpacity>
                      </>
                    )}
                  </>
                )}
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdropPressable: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  androidBackdrop: {
    backgroundColor: 'rgba(0,0,0,0.78)',
  },
  centeredVertical: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'stretch',
    paddingHorizontal: 20,
  },
  column: {
    maxWidth: MESSAGE_MAX_WIDTH,
  },
  reactionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2F3142E5',
    borderRadius: 28,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: REACTION_BAR_GAP,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  emojiButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 2,
  },
  emoji: {
    fontSize: 24,
  },
  messageSlot: {
    marginBottom: MENU_GAP,
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  menuContainer: {
    width: 200,
  },
  seenByContainer: {
    width: 280,
    maxHeight: 400,
  },
  seenByBackRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seenByScroll: {
    maxHeight: 320,
  },
  receiptItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 64,
  },
  receiptItemFirst: {
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  receiptInfo: {
    flex: 1,
    marginLeft: 12,
  },
  optionsGroup: {
    backgroundColor: '#2F3142E5',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  option: {
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  optionFirst: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  optionLast: {
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#FFFFFF1A',
  },
  dangerText: {
    color: '#FF8000',
  },
});
