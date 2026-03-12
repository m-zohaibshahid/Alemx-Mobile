import React from 'react';
import { Modal, Pressable, View, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';

export interface ClearMessagesModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  /** Chat or user display name (for direct chat or group) */
  displayName: string;
}

export function ClearMessagesModal({
  visible,
  onClose,
  onConfirm,
  displayName,
}: ClearMessagesModalProps) {
  const insets = useSafeAreaInsets();

  if (!visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={[styles.container, { paddingBottom: insets.bottom + 20 }]}>
          <View style={styles.optionsGroup}>
            <View style={styles.titleContainer}>
              <TextPrimary
                className="text-base text-white text-center font-regular"
                style={styles.titleText}
              >
                Are you sure you want to clear all messages in this chat?
              </TextPrimary>
            </View>
            <View style={styles.divider} />
            <TouchableOpacity
              style={[styles.option, styles.optionLast]}
              onPress={onConfirm}
              activeOpacity={0.7}
            >
              <TextPrimary
                className="text-xl text-white text-center font-medium"
                style={styles.dangerText}
              >
                Clear messages
              </TextPrimary>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.cancelButton, { marginTop: 8 }]}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <TextPrimary className="text-xl text-white font-semibold">Cancel</TextPrimary>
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
    justifyContent: 'flex-end',
  },
  container: {
    paddingHorizontal: 16,
  },
  optionsGroup: {
    backgroundColor: '#2F3142E5',
    borderRadius: 12,
    overflow: 'hidden',
  },
  titleContainer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  titleText: {
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: '#FFFFFF1A',
  },
  option: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  optionLast: {
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  dangerText: {
    color: '#FF8000',
  },
  cancelButton: {
    backgroundColor: '#2F3142E5',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
