import React, { useState, useMemo } from 'react';
import { View, TouchableOpacity, StyleSheet, Text, Dimensions, Modal, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from 'lib/colors';
import { REACTION_EMOJI_LIST } from 'components/chat/constants/reaction-emojis';

interface MessageReactionBarProps {
  visible: boolean;
  onSelect: (emoji: string) => void;
  onClose: () => void;
  position?: { x: number; y: number; width: number };
  from?: string;
  /** When mode is SOME, only these emojis are allowed (from get group reaction settings API). When mode is ALL, show full list from Reactions screen. */
  allowedReactions?: string[];
  reactionsMode?: 'ALL' | 'SOME' | 'NONE';
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export function MessageReactionBar({
  visible,
  onSelect,
  onClose,
  position,
  from,
  allowedReactions,
  reactionsMode = 'ALL',
}: MessageReactionBarProps) {
  const insets = useSafeAreaInsets();
  const [showExtendedPicker, setShowExtendedPicker] = useState(false);

  const emojisToShow = useMemo(() => {
    if (reactionsMode === 'SOME' && allowedReactions && allowedReactions.length > 0) {
      return allowedReactions;
    }
    return [...REACTION_EMOJI_LIST];
  }, [reactionsMode, allowedReactions]);

  const quickEmojis = emojisToShow;
  const extendedEmojis = emojisToShow;
  const showMoreButton = false;

  if (!visible || !position) {
    return null;
  }

  const handleEmojiPress = (emoji: string) => {
    onSelect(emoji);
    setShowExtendedPicker(false);
    onClose(); // Close both the extended picker and the reaction bar
  };

  const handleMorePress = () => {
    setShowExtendedPicker(!showExtendedPicker);
  };

  const emojiButtonWidth = 40;
  const emojiButtonMargin = 2;
  const moreButtonWidth = 32;
  const horizontalPadding = 8;
  const barWidth = (quickEmojis.length * (emojiButtonWidth + emojiButtonMargin * 2)) + (showMoreButton ? moreButtonWidth : 0) + (horizontalPadding * 2) + 4;
  const barHeight = 56;
  
  const extendedPickerColumns = 8;
  const extendedPickerRows = 5;
  const extendedEmojiSize = 40;
  const extendedEmojiSpacing = 8;
  const extendedPickerPadding = 12;
  const extendedPickerWidth = (extendedPickerColumns * extendedEmojiSize) + ((extendedPickerColumns - 1) * extendedEmojiSpacing) + (extendedPickerPadding * 2);
  const extendedPickerHeight = (extendedPickerRows * extendedEmojiSize) + ((extendedPickerRows - 1) * extendedEmojiSpacing) + (extendedPickerPadding * 2);
  
  let barLeft = position.width > 0 
    ? position.x + (position.width / 2) - (barWidth / 2)
    : position.x - (barWidth / 2);
  
  const minLeft = 16;
  const maxLeft = SCREEN_WIDTH - barWidth - 16;
  if (barLeft < minLeft) {
    barLeft = minLeft;
  }
  if (barLeft > maxLeft) {
    barLeft = maxLeft;
  }
  
  // Position vertically - always above the message with more space
  // The position.y is the press point on the message, so we position the bar above it
  const offset = 20; // Increased offset to ensure it's clearly above and doesn't overlap
  const statusBarOffset = from === 'new-message' ? insets.top : 0;
  let barTop = position.y - barHeight - offset + statusBarOffset;
  
  // Ensure bar doesn't go off top - if it would, position it below the message instead
  if (barTop < 16) {
    barTop = position.y + offset + statusBarOffset;
  }
  
  // Ensure bar doesn't go off bottom
  if (barTop + barHeight > SCREEN_HEIGHT - 16) {
    barTop = SCREEN_HEIGHT - barHeight - 16;
  }

  // Calculate extended picker position (same position as reaction bar, but centered)
  let extendedPickerLeft = position.width > 0 
    ? position.x + (position.width / 2) - (extendedPickerWidth / 2)
    : position.x - (extendedPickerWidth / 2);
  
  // Use the same vertical position as the reaction bar
  let extendedPickerTop = barTop;
  
  // Ensure extended picker doesn't go off screen edges
  if (extendedPickerLeft < 16) {
    extendedPickerLeft = 16;
  }
  if (extendedPickerLeft + extendedPickerWidth > SCREEN_WIDTH - 16) {
    extendedPickerLeft = SCREEN_WIDTH - extendedPickerWidth - 16;
  }
  
  // If extended picker would go off top, position it below the message instead
  if (extendedPickerTop < 16) {
    extendedPickerTop = position.y + offset + statusBarOffset;
  }
  
  // Ensure extended picker doesn't go off bottom
  if (extendedPickerTop + extendedPickerHeight > SCREEN_HEIGHT - 16) {
    extendedPickerTop = SCREEN_HEIGHT - extendedPickerHeight - 16;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={onClose}>
      <Pressable
        style={styles.backdrop}
        onPress={() => {
          setShowExtendedPicker(false);
          onClose();
        }}>
        {/* Original Reaction Bar - hidden when extended picker is shown */}
        {!showExtendedPicker && (
          <Pressable
            style={[
              styles.reactionBar,
              {
                left: barLeft,
                top: barTop,
                width: barWidth
              }
            ]}
            onPress={(e) => e.stopPropagation()}>
            {quickEmojis.map((emoji, index) => (
              <TouchableOpacity
                key={index}
                style={styles.emojiButton}
                onPress={() => handleEmojiPress(emoji)}
                activeOpacity={0.7}>
                <Text style={styles.emoji}>{emoji}</Text>
              </TouchableOpacity>
            ))}
            {showMoreButton && (
              <TouchableOpacity
                style={styles.moreButton}
                onPress={handleMorePress}
                activeOpacity={0.7}>
                <View style={styles.chevronContainer}>
                  <Text style={styles.chevron}>⌄</Text>
                </View>
              </TouchableOpacity>
            )}
          </Pressable>
        )}
        
        {/* Extended Emoji Picker - shown instead of reaction bar */}
        {showExtendedPicker && (
          <Pressable
            style={[
              styles.extendedPicker,
              {
                left: extendedPickerLeft,
                top: extendedPickerTop,
                width: extendedPickerWidth,
                height: extendedPickerHeight
              }
            ]}
            onPress={(e) => e.stopPropagation()}>
            <View style={styles.extendedPickerGrid}>
              {extendedEmojis.map((emoji, index) => {
                const isLastInRow = (index + 1) % extendedPickerColumns === 0;
                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.extendedEmojiButton,
                      isLastInRow && styles.extendedEmojiButtonLastInRow
                    ]}
                    onPress={() => handleEmojiPress(emoji)}
                    activeOpacity={0.7}>
                    <Text style={styles.extendedEmoji}>{emoji}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'transparent'
  },
  reactionBar: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2F3142E5',
    borderRadius: 28,
    paddingHorizontal: 8,
    paddingVertical: 8,
    zIndex: 1000,
    minHeight: 56,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  emojiButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 2
  },
  emoji: {
    fontSize: 24
  },
  moreButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4
  },
  chevronContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2F3142',
    justifyContent: 'center',
    alignItems: 'center'
  },
  chevron: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold'
  },
  extendedPicker: {
    position: 'absolute',
    backgroundColor: '#2F3142E5',
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  extendedPickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    alignContent: 'flex-start',
    width: '100%'
  },
  extendedEmojiButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    marginBottom: 8
  },
  extendedEmojiButtonLastInRow: {
    marginRight: 0
  },
  extendedEmoji: {
    fontSize: 32
  }
});

