import React from 'react';
import {
  Modal,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from 'lib/colors';

interface DeleteMediaModalProps {
  visible: boolean;
  onClose: () => void;
  onDelete: () => void;
  selectedCount?: number;
}

export function DeleteMediaModal({
  visible,
  onClose,
  onDelete,
  selectedCount = 0,
}: DeleteMediaModalProps) {
  const insets = useSafeAreaInsets();

  const handleDelete = () => {
    onDelete();
    onClose();
  };

  if (!visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <Pressable
        style={styles.overlay}
        onPress={onClose}
        activeOpacity={1}>
        <Pressable
          style={[styles.modal, { paddingBottom: insets.bottom + 16 }]}
          onPress={(e) => e.stopPropagation()}>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
            activeOpacity={0.7}>
            <Text style={styles.deleteButtonText}>Delete for me</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={onClose}
            activeOpacity={0.7}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: COLORS.secondaryBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 8,
    paddingHorizontal: 16,
    paddingBottom: 16,
    width: '100%',
  },
  deleteButton: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: COLORS.primaryBg,
    marginBottom: 8,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#FF8000',
    fontSize: 16,
    fontFamily: 'Inter',
    fontWeight: '600',
  },
  cancelButton: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: COLORS.primaryBg,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: 'Inter',
    fontWeight: '500',
  },
});

