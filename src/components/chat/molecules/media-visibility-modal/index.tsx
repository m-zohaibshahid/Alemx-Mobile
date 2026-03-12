import React from 'react';
import {
  Modal,
  Pressable,
  View,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { RadioOptionList } from 'components/chat/molecules/radio-option-list';
import type { RadioOption } from 'components/chat/atoms/radio-option-item';
import type { ChatMediaVisibility } from 'lib/storage/chatMediaVisibilityStorage';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const MEDIA_VISIBILITY_OPTIONS: RadioOption[] = [
  { label: 'Default (Yes)', value: 'default' },
  { label: 'Yes', value: 'yes' },
  { label: 'No', value: 'no' },
];

export interface MediaVisibilityModalProps {
  visible: boolean;
  onClose: () => void;
  currentValue: ChatMediaVisibility;
  onSelect: (value: ChatMediaVisibility) => void;
}

export function MediaVisibilityModal({
  visible,
  onClose,
  currentValue,
  onSelect,
}: MediaVisibilityModalProps) {
  if (!visible) {
    return null;
  }

  const handleSelect = (value: string) => {
    onSelect(value as ChatMediaVisibility);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.container} onStartShouldSetResponder={() => true}>
          <View style={styles.optionsGroup}>
            <RadioOptionList
              options={MEDIA_VISIBILITY_OPTIONS}
              selectedValue={currentValue}
              onSelect={handleSelect}
            />
          </View>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: SCREEN_WIDTH - 80,
    maxWidth: 320,
  },
  optionsGroup: {
    backgroundColor: '#2F3142E5',
    borderRadius: 12,
    overflow: 'hidden',
  },
});
