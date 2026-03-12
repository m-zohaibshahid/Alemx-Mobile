import React from 'react';
import { View, TouchableOpacity, Modal, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import { Avatar } from 'components/chat/atoms/avatar';
import { COLORS } from 'lib/colors';

interface LeaveGroupConfirmationProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  groupName: string;
  groupAvatar: string;
}

export function LeaveGroupConfirmation({
  visible,
  onClose,
  onConfirm,
  groupName,
  groupAvatar
}: LeaveGroupConfirmationProps) {
  const insets = useSafeAreaInsets();

  if (!visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={onClose}>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        activeOpacity={1}>
        <View style={[styles.container, { paddingBottom: insets.bottom }]}>
          {/* Options Group */}
          <View style={styles.optionsGroup}>
            {/* Group Profile Picture */}
            <View style={styles.avatarContainer}>
              <Avatar uri={groupAvatar} size={64} isGroup={true} />
            </View>

            {/* Confirmation Text */}
            <TextPrimary className='text-base font-inter font-regular text-txt-dm-secondary text-center px-4 mb-6'>
              Are you sure you want to leave {groupName}?
            </TextPrimary>

            {/* Delete and leave Button */}
            <TouchableOpacity
              style={[styles.option, styles.optionFirst]}
              onPress={onConfirm}
              activeOpacity={0.7}>
              <TextPrimary className='text-xl text-white font-medium' style={{ color: '#FF8000' }}>
                Leave and Delete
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
    backgroundColor: '#2F3142E5',
    borderRadius: 14,
    overflow: 'hidden',
    paddingTop: 24,
    paddingBottom: 16,
    alignItems: 'center'
  },
  avatarContainer: {
    marginBottom: 16
  },
  option: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2F3142E5',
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
    backgroundColor: '#2F3142E5',
    borderRadius: 14
  }
});

