import React, { useMemo } from 'react';
import { View, Modal, StyleSheet, ScrollView, TouchableOpacity, Pressable, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { Avatar } from 'components/chat/atoms/avatar';
import type { ReadReceipt } from 'store/redux/chatSlice';

interface ReadReceiptsModalProps {
  visible: boolean;
  onClose: () => void;
  readReceipts: ReadReceipt[];
  /** Sender of the message; excluded from the list so we only show who has seen it */
  senderId?: string;
  position?: { x: number; y: number; width: number };
  from?: string;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export function ReadReceiptsModal({
  visible,
  onClose,
  readReceipts,
  senderId,
  position,
  from
}: ReadReceiptsModalProps) {
  const insets = useSafeAreaInsets();
  const receiptsToShow = useMemo(
    () => (senderId ? readReceipts.filter((r) => String(r.user_id) !== String(senderId)) : readReceipts),
    [readReceipts, senderId]
  );

  if (!visible || !position) {
    return null;
  }

  const formatTimestamp = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffInMs = now.getTime() - date.getTime();
      const diffInHours = diffInMs / (1000 * 60 * 60);
      const diffInDays = diffInMs / (1000 * 60 * 60 * 24);

      if (diffInHours < 24) {
        const timeStr = date.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
        return `today at ${timeStr}`;
      } else if (diffInDays < 7) {
        return date.toLocaleDateString('en-US', {
          weekday: 'short',
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
      } else {
        return date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
      }
    } catch (error) {
      return '';
    }
  };

  const menuDimensions = useMemo(() => {
    const menuWidth = 280;
    const maxHeight = 400;
    const itemHeight = 72;
    const actualHeight = Math.min(receiptsToShow.length * itemHeight + 16, maxHeight);
    
    let menuLeft = position.x - menuWidth / 2;
    
    const minLeft = 16;
    if (menuLeft < minLeft) {
      menuLeft = minLeft;
    }
    
    const maxLeft = SCREEN_WIDTH - menuWidth - 16;
    if (menuLeft > maxLeft) {
      menuLeft = maxLeft;
    }
    
    const offset = 10;
    const statusBarOffset = from === 'new-message' ? insets.top : 0;
    let menuTop = position.y + offset + statusBarOffset;
    
    const bottomSpace = SCREEN_HEIGHT - menuTop;
    if (bottomSpace < actualHeight) {
      menuTop = position.y - actualHeight - offset + statusBarOffset;
    }
    
    const minTop = 16;
    if (menuTop < minTop) {
      menuTop = minTop;
    }
    
    return { menuLeft, menuTop, menuWidth, menuHeight: actualHeight };
  }, [position.x, position.y, receiptsToShow.length, from, insets.top]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={onClose}>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}>
        <Pressable
          style={[
            styles.menuContainer,
            {
              left: menuDimensions.menuLeft,
              top: menuDimensions.menuTop,
              width: menuDimensions.menuWidth,
              maxHeight: menuDimensions.menuHeight
            }
          ]}
          onPress={(e) => {
            e.stopPropagation();
          }}>
          <View style={styles.optionsGroup}>
            {receiptsToShow.length === 0 ? (
              <View style={[styles.option, styles.optionFirst, styles.optionLast]}>
                <TextSecondary className='text-base font-regular text-center'>
                  No one has seen this message yet
                </TextSecondary>
              </View>
            ) : (
              <ScrollView
                style={{ maxHeight: menuDimensions.menuHeight }}
                showsVerticalScrollIndicator={true}
                nestedScrollEnabled={true}
              >
                {receiptsToShow.map((receipt, index) => {
                  const isLast = index === receiptsToShow.length - 1;
                  const displayName = receipt.name ?? receipt.username;
                  return (
                    <React.Fragment key={receipt.user_id}>
                      <TouchableOpacity
                        style={[
                          styles.receiptItem,
                          index === 0 && styles.optionFirst,
                          isLast && styles.optionLast,
                        ]}
                        activeOpacity={0.7}
                      >
                        <Avatar
                          uri={receipt.userImage}
                          size={40}
                          name={displayName}
                        />
                        <View style={styles.receiptInfo}>
                          <TextPrimary className='text-base font-regular text-white'>
                            {displayName}
                          </TextPrimary>
                          <TextSecondary className='text-sm font-regular text-txt-dm-secondary'>
                            {formatTimestamp(receipt.read_at)}
                          </TextSecondary>
                        </View>
                      </TouchableOpacity>
                      {!isLast && <View style={styles.divider} />}
                    </React.Fragment>
                  );
                })}
              </ScrollView>
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)'
  },
  menuContainer: {
    position: 'absolute',
    zIndex: 1000
  },
  optionsGroup: {
    backgroundColor: '#2F3142E5',
    borderRadius: 16,
    overflow: 'hidden'
  },
  receiptItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 64
  },
  receiptInfo: {
    flex: 1,
    marginLeft: 12
  },
  option: {
    minHeight: 56,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14
  },
  optionFirst: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12
  },
  optionLast: {
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12
  },
  divider: {
    height: 1,
    backgroundColor: '#FFFFFF1A',
  }
});
