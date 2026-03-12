import React from 'react';
import { View, TouchableOpacity, Modal, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import { Avatar } from 'components/chat/atoms/avatar';

interface DeleteChatConfirmationProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  chatName?: string;
  chatAvatar?: string;
  showHeader?: boolean;
  deleteText?: string;
  isGroup?: boolean;
}

export function DeleteChatConfirmation({
  visible,
  onClose,
  onConfirm,
  chatName,
  chatAvatar,
  showHeader = true,
  deleteText = 'Delete',
  isGroup = false,
}: DeleteChatConfirmationProps) {
  const insets = useSafeAreaInsets();

  if (!visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType='slide'
      onRequestClose={onClose}>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        activeOpacity={1}>
        <View style={[styles.container, { paddingBottom: insets.bottom }]}>
          {/* Options Group */}

          <View
            style={
              [
                styles.optionsGroup,
                {
                  paddingTop: showHeader ? 24 : 16,
                  paddingBottom: showHeader ? 16 : 14,
                }
              ]
            }
          >
            {/* Profile Picture */}
            {showHeader && (
              <>
                <View style={styles.avatarContainer}>
                  <Avatar uri={chatAvatar} size={48} name={isGroup ? null : chatName} isGroup={isGroup} />
                </View>

                {/* Confirmation Text */}
                <TextPrimary style={{ color: '#aaabb1' }} className='font-inter font-regular text-center px-4 mb-6'>
                  Delete chat with {chatName} permanently?
                </TextPrimary></>
            )}
            <View style={styles.divider} />

            {/* Delete Button */}
            <TouchableOpacity
              style={[styles.option, styles.optionFirst, { height: showHeader ? 56 : 'auto' }]}
              onPress={onConfirm}
              activeOpacity={0.7}>
              <TextPrimary className='text-xl text-white font-medium' style={{ color: '#FF8000' }}>
                {deleteText}
              </TextPrimary>
            </TouchableOpacity>
          </View>

          {/* Cancel Button */}
          <TouchableOpacity
            style={[styles.cancelButton, { marginTop: 8 }]}
            onPress={onClose}
            activeOpacity={0.7}>
            <TextPrimary className='text-xl text-white font-semibold'>
              Cancel
            </TextPrimary>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end'
  },
  container: {
    paddingHorizontal: 12,
    paddingBottom: 12
  },
  optionsGroup: {
    backgroundColor: '#2c2d3c',
    borderRadius: 14,
    alignItems: 'center',
  },
  avatarContainer: {
    marginBottom: 16
  },
  option: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2c2d3c',
    width: '100%'
  },
  optionFirst: {
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14
  },
  cancelButton: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2c2d3c',
    borderRadius: 14
  },
  divider: {
    height: 1,
    backgroundColor: '#FFFFFF1A',
    width: '100%',
  },
});
