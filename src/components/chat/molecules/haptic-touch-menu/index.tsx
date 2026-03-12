import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Pressable, Dimensions } from 'react-native';
import CopyIcon from 'assets/svgs/copyLinkIcon.svg';
import ChatIcon from 'assets/svgs/chat-icon.svg';
import ForwardIcon from 'assets/svgs/forward-icon.svg';
import SelectIcon from 'assets/svgs/select-icon.svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from 'lib/colors';

interface  HapticTouchMenuProps{
  visible: boolean;
  onClose: () => void;
  onCopy: () => void;
  onShowInChat: () => void;
  onForward: () => void;
  onSelect: () => void;
  position?: { x: number; y: number };
  showAll?: boolean;
}

export function HapticTouchMenu({
  visible,
  onClose,
  onCopy,
  onShowInChat,
  onForward,
  onSelect,
  position,
  showAll = true,
}: HapticTouchMenuProps) {

  const insets = useSafeAreaInsets();

  if (!visible || !position) return null;

  const MENU_WIDTH = 240;
  const MENU_HEIGHT = showAll ? 220 : 160;

  const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

  let left = position.x + 8;
  let top = position.y;

  if (left + MENU_WIDTH > SCREEN_WIDTH - 8) {
    left = position.x - MENU_WIDTH - 8;
  }

  if (left < 8) {
    left = SCREEN_WIDTH - MENU_WIDTH - 8;
  }

  if (top + MENU_HEIGHT > SCREEN_HEIGHT - insets.bottom) {
    top = position.y - MENU_HEIGHT;
  }

  if (top < insets.top + 8) {
    top = insets.top + 8;
  }

  const handleCopy = () => {
    onCopy();
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={[styles.contentWrapper]} pointerEvents="box-none">
          <View style={[styles.menu, { left, top }]} pointerEvents="box-none">
            {showAll && (
              <TouchableOpacity style={styles.menuItem} onPress={handleCopy} activeOpacity={0.7}>
                <View style={styles.iconContainer}>
                  <CopyIcon width={20} height={20} />
                </View>
                <Text style={styles.menuText}>Copy link</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.menuItem} onPress={onShowInChat} activeOpacity={0.7}>
              <View style={styles.iconContainer}>
                <ChatIcon width={20} height={20} />
              </View>
              <Text style={styles.menuText}>Show in chat</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={onForward} activeOpacity={0.7}>
              <View style={styles.iconContainer}>
                <ForwardIcon width={20} height={20} />
              </View>
              <Text style={styles.menuText}>Forward</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={onSelect} activeOpacity={0.7}>
              <View style={styles.iconContainer}>
                <SelectIcon width={20} height={20} />
              </View>
              <Text style={styles.menuText}>Select</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  contentWrapper: {
    position: 'absolute',
    right: 0,
    left: 0,
  },
  menu: {
    position: 'absolute',
    width: 240,
    backgroundColor: COLORS.gray95,
    borderRadius: 12,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  iconContainer: {
    width: 24,
    height: 24,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuText: {
    fontFamily: 'Inter-Regular',
    fontSize: 15,
    color: COLORS.white,
    includeFontPadding: false,
  },
});
