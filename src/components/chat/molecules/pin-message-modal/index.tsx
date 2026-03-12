import React, { useMemo } from 'react';
import { View, TouchableOpacity, Modal, StyleSheet, Pressable, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';

interface PinMessageModalProps {
  visible: boolean;
  onClose: () => void;
  onPinForMe: () => void;
  onPinForBoth?: () => void;
  otherUserName?: string;
  position?: { x: number; y: number; width: number };
  from?: string;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export function PinMessageModal({
  visible,
  onClose,
  onPinForMe,
  onPinForBoth,
  otherUserName,
  position,
  from
}: PinMessageModalProps) {
  const insets = useSafeAreaInsets();

  if (!visible) {
    return null;
  }

  const handlePinForMe = () => {
    onPinForMe();
    onClose();
  };

  const handlePinForBoth = () => {
    if (onPinForBoth) {
      onPinForBoth();
      onClose();
    }
  };

  const anchorPosition = position ?? {
    x: SCREEN_WIDTH / 2,
    y: SCREEN_HEIGHT / 2,
    width: 200,
  };

  const menuDimensions = useMemo(() => {
    const menuWidth = 200;
    const optionCount = onPinForBoth && otherUserName ? 2 : 1;
    const menuHeight = (optionCount * 56) + ((optionCount - 1) * 1); // 56px per option + 1px dividers

    let menuLeft = anchorPosition.x - menuWidth / 2;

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
    let menuTop = anchorPosition.y + offset + statusBarOffset;

    const bottomSpace = SCREEN_HEIGHT - menuTop;
    if (bottomSpace < menuHeight) {
      menuTop = anchorPosition.y - menuHeight - offset + statusBarOffset;
    }

    const minTop = 16;
    if (menuTop < minTop) {
      menuTop = minTop;
    }

    return { menuLeft, menuTop, menuWidth };
  }, [anchorPosition.x, anchorPosition.y, onPinForBoth, otherUserName, from, insets.top]);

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
              width: menuDimensions.menuWidth
            }
          ]}
          onPress={(e) => {
            e.stopPropagation();
          }}>
          <View style={styles.optionsGroup}>
            {onPinForBoth && otherUserName && (
              <>
                <TouchableOpacity
                  style={[styles.option, styles.optionFirst]}
                  onPress={handlePinForBoth}
                  activeOpacity={0.7}>
                  <TextPrimary numberOfLines={1} className='text-base text-white font-regular'>
                    Pin for me and {otherUserName}
                  </TextPrimary>
                </TouchableOpacity>
                <View style={styles.divider} />
              </>
            )}

            <TouchableOpacity
              style={[styles.option, onPinForBoth && otherUserName ? styles.optionLast : [styles.optionFirst, styles.optionLast]]}
              onPress={handlePinForMe}
              activeOpacity={0.7}>
              <TextPrimary className='text-base text-white font-regular'>
                Pin for me
              </TextPrimary>
            </TouchableOpacity>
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
