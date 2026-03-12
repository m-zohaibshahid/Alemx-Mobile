import React, { useMemo } from 'react';
import { View, TouchableOpacity, Modal, StyleSheet, Pressable, Dimensions } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import ShowMessageIcon from 'assets/svgs/show-in-chat.svg';
import UnpinIcon from 'assets/svgs/unpin.svg';

interface PinnedMessageContextMenuProps {
  visible: boolean;
  onClose: () => void;
  onShowMessage: () => void;
  onUnpin: () => void;
  position?: { x: number; y: number; width: number };
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export function PinnedMessageContextMenu({
  visible,
  onClose,
  onShowMessage,
  onUnpin,
  position
}: PinnedMessageContextMenuProps) {

  if (!visible || !position) {
    return null;
  }

  const handleShowMessage = () => {
    onShowMessage();
    onClose();
  };

  const handleUnpin = () => {
    onUnpin();
    onClose();
  };

  const menuDimensions = useMemo(() => {
    const menuWidth = 200;
    const menuHeight = (2 * 56) + 1;
    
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
    let menuTop = position.y + offset;
    
    const bottomSpace = SCREEN_HEIGHT - menuTop;
    if (bottomSpace < menuHeight) {
      menuTop = position.y - menuHeight - offset;
    }
    
    const minTop = 16;
    if (menuTop < minTop) {
      menuTop = minTop;
    }
    
    return { menuLeft, menuTop, menuWidth };
  }, [position.x, position.y]);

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
            <TouchableOpacity
              style={[styles.option, styles.optionFirst]}
              onPress={handleShowMessage}
              activeOpacity={0.7}>
              <ShowMessageIcon width={20} height={20} color="white" />
              <TextPrimary className='text-base text-white font-regular ml-3'>
                Show Message
              </TextPrimary>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity
              style={[styles.option, styles.optionLast]}
              onPress={handleUnpin}
              activeOpacity={0.7}>
              <UnpinIcon width={20} height={20} color="white" />
              <TextPrimary className='text-base text-white font-regular ml-3'>
                Unpin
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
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
