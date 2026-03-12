import React from 'react';
import { View, TouchableOpacity, Modal, StyleSheet, Pressable, Dimensions } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import CopyLinkIcon from 'assets/svgs/copy-link.svg';
import ShowInChatIcon from 'assets/svgs/show-in-chat.svg';
import ForwardIcon from 'assets/svgs/forward.svg';
import SelectIcon from 'assets/svgs/select.svg';
import { COLORS } from 'lib/colors';

interface LinkContextMenuProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (action: 'copy-link' | 'show-in-chat' | 'forward' | 'select') => void;
  position?: { x: number; y: number; width: number };
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function LinkContextMenu({
  visible,
  onClose,
  onSelect,
  position
}: LinkContextMenuProps) {
  if (!visible || !position) {
    return null;
  }

  const handleSelect = (action: 'copy-link' | 'show-in-chat' | 'forward' | 'select') => {
    onSelect(action);
    onClose();
  };

  // Calculate menu position - appear on the right side
  const menuWidth = 200;
  const menuLeft = SCREEN_WIDTH - menuWidth - 16;
  const menuTop = position.y + 20;

  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={onClose}>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        activeOpacity={1}
        pointerEvents="box-none">
        <Pressable
          style={[
            styles.menuContainer,
            {
              left: menuLeft,
              top: menuTop
            }
          ]}
          onPress={(e) => {
            // Prevent backdrop from closing when clicking inside menu
          }}
          pointerEvents="auto">
          <View style={styles.optionsGroup}>
            {/* Copy link */}
            <TouchableOpacity
              style={[styles.option, styles.optionFirst]}
              onPress={() => handleSelect('copy-link')}
              activeOpacity={0.7}>
              <View style={styles.optionContent}>
                <CopyLinkIcon width={20} height={20} />
                <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                  Copy link
                </TextPrimary>
              </View>
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* Show in chat */}
            <TouchableOpacity
              style={styles.option}
              onPress={() => handleSelect('show-in-chat')}
              activeOpacity={0.7}>
              <View style={styles.optionContent}>
                <ShowInChatIcon width={20} height={20} />
                <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                  Show in chat
                </TextPrimary>
              </View>
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* Forward */}
            <TouchableOpacity
              style={styles.option}
              onPress={() => handleSelect('forward')}
              activeOpacity={0.7}>
              <View style={styles.optionContent}>
                <ForwardIcon width={20} height={20} />
                <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                  Forward
                </TextPrimary>
              </View>
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* Select */}
            <TouchableOpacity
              style={[styles.option, styles.optionLast]}
              onPress={() => handleSelect('select')}
              activeOpacity={0.7}>
              <View style={styles.optionContent}>
                <SelectIcon width={20} height={20} />
                <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                  Select
                </TextPrimary>
              </View>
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
    width: 200,
    zIndex: 1000
  },
  optionsGroup: {
    backgroundColor: '#2F3142E5',
    borderRadius: 12,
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
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.brdrPrimaryDm,
    marginHorizontal: 16
  }
});

