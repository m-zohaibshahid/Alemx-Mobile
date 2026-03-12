import React from 'react';
import { View, TouchableOpacity, Modal, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import { COLORS } from 'lib/colors';

interface PhotoPickerActionSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (type: 'camera' | 'gallery' | 'delete') => void;
  showDelete?: boolean;
}

export function PhotoPickerActionSheet({
  visible,
  onClose,
  onSelect,
  showDelete = false
}: PhotoPickerActionSheetProps) {
  const insets = useSafeAreaInsets();

  const handleSelect = (type: 'camera' | 'gallery' | 'delete') => {
    onSelect(type);
    onClose();
  };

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
            <TouchableOpacity
              style={[styles.option, styles.optionFirst]}
              onPress={() => handleSelect('camera')}
              activeOpacity={0.7}>
              <TextPrimary className='text-xl text-white font-medium'>
                Take a photo
              </TextPrimary>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.option}
              onPress={() => handleSelect('gallery')}
              activeOpacity={0.7}>
              <TextPrimary className='text-xl text-white font-medium'>
                Choose from gallery
              </TextPrimary>
            </TouchableOpacity>

            {showDelete && (
              <>
                <View style={styles.divider} />
                <TouchableOpacity
                  style={[styles.option, styles.optionLast]}
                  onPress={() => handleSelect('delete')}
                  activeOpacity={0.7}>
                  <TextPrimary className='text-xl text-white font-medium'>
                    Delete
                  </TextPrimary>
                </TouchableOpacity>
              </>
            )}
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
    backgroundColor: 'rgba(47, 49, 66, 0.9)',
    borderRadius: 14,
    overflow: 'hidden'
  },
  option: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(47, 49, 66, 0.9)'
  },
  optionFirst: {
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14
  },
  optionLast: {
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(107, 114, 128, 1)',
    width: '100%'
  },
  cancelButton: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(47, 49, 66, 0.9)',
    borderRadius: 14
  }
});

