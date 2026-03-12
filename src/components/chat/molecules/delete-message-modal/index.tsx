import React from 'react';
import { View, TouchableOpacity, Modal, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import { COLORS } from 'lib/colors';

interface DeleteMessageModalProps {
  visible: boolean;
  onClose: () => void;
  onDeleteForMe: () => void;
  onDeleteForEveryone?: () => void;
  otherUserName?: string;
  isSelectionMode?: boolean;
  selectedCount?: number;
  isGroupChat?: boolean;
}

export function DeleteMessageModal({
  visible,
  onClose,
  onDeleteForMe,
  onDeleteForEveryone,
  otherUserName,
  isSelectionMode = false,
  selectedCount = 1,
  isGroupChat = false
}: DeleteMessageModalProps) {
  const insets = useSafeAreaInsets();

  if (!visible) {
    return null;
  }

  if (isSelectionMode) {
    const messageText = selectedCount === 1 ? 'message' : 'messages';
    return (
      <Modal
        visible={visible}
        transparent
        animationType='slide'
        onRequestClose={onClose}>
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          >
          <View style={[styles.container, { paddingBottom: insets.bottom }]}>
            <View style={styles.optionsGroup}>
              <View style={styles.titleContainer}>
                <TextPrimary className='text-base text-white text-center font-regular' style={styles.titleText}>
                  Do you want to delete selected {messageText}?
                </TextPrimary>
              </View>
              <View style={styles.divider} />
              {onDeleteForEveryone && (
                <>
                  <TouchableOpacity
                    style={[styles.option, styles.optionFirst]}
                    onPress={onDeleteForEveryone}
                    activeOpacity={0.7}>
                    <TextPrimary className='text-xl text-white text-center font-medium' style={styles.dangerText}>
                      Delete for everyone
                    </TextPrimary>
                  </TouchableOpacity>
                  <View style={styles.divider} />
                </>
              )}
              <TouchableOpacity
                style={[styles.option, onDeleteForEveryone ? styles.optionLast : [styles.optionFirst, styles.optionLast]]}
                onPress={onDeleteForMe}
                activeOpacity={0.7}>
                <TextPrimary className='text-xl text-white text-center font-regular' style={styles.dangerText}>
                  Delete for me
                </TextPrimary>
              </TouchableOpacity>
            </View>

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

  // Original modal for single message deletion
  return (
    <Modal
      visible={visible}
      transparent
      animationType='slide'
      onRequestClose={onClose}>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        >
        <View style={[styles.container, { paddingBottom: insets.bottom }]}>
          <View style={styles.optionsGroup}>
            {onDeleteForEveryone && (
              <>
                <TouchableOpacity
                  style={[styles.option, styles.optionFirst]}
                  onPress={onDeleteForEveryone}
                  activeOpacity={0.7}>
                  <TextPrimary numberOfLines={1} className='text-xl text-white text-center font-medium' style={styles.dangerText}>
                    {isGroupChat ? 'Delete for everyone' : `Delete for me and ${otherUserName}`}
                  </TextPrimary>
                </TouchableOpacity>
                <View style={styles.divider} />
              </>
            )}

            <TouchableOpacity
              style={[styles.option, onDeleteForEveryone ? styles.optionLast : styles.optionFirst]}
              onPress={onDeleteForMe}
              activeOpacity={0.7}>
              <TextPrimary className='text-xl text-white text-center font-regular' style={styles.dangerText}>
                Delete for me
              </TextPrimary>
            </TouchableOpacity>
          </View>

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
    paddingHorizontal: 10,
    paddingBottom: 16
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
    backgroundColor:'#FFFFFF1A',
  },
  cancelButton: {
    backgroundColor: '#2F3142E5',
    borderRadius: 16,
    minHeight: 56,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14
  },
  dangerText: {
    color: '#FF8000'
  },
  titleContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  titleText: {
    color: '#FFFFFF'
  }
});

