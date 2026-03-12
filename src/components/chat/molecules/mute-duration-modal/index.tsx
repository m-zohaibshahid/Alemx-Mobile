import React from 'react';
import { Modal, Pressable, View, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import TextPrimary from 'components/typography/text-primary';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface MuteDurationOption {
  label: string;
  value: string;
}

const MUTE_DURATION_OPTIONS: MuteDurationOption[] = [
  { label: 'For 1 hour', value: '1hour' },
  { label: 'For 8 hours', value: '8hours' },
  { label: 'For 1 day', value: '1day' },
  { label: 'For 3 days', value: '3days' },
  // { label: 'Custom time', value: 'custom' },
  { label: 'Forever', value: 'forever' },
];

export interface MuteDurationModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (value: string) => void;
}

export function MuteDurationModal({ visible, onClose, onSelect }: MuteDurationModalProps) {
  if (!visible) {
    return null;
  }

  const handleSelect = (value: string) => {
    onSelect(value);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.muteModalBackdrop} onPress={onClose}>
        <View
          style={styles.muteModalContainer}
          onStartShouldSetResponder={() => true}
        >
          <View style={styles.muteModalOptionsGroup}>
            {MUTE_DURATION_OPTIONS.map((option, index) => {
              const isLast = index === MUTE_DURATION_OPTIONS.length - 1;

              return (
                <React.Fragment key={option.value}>
                  <TouchableOpacity
                    style={[
                      styles.muteModalOption,
                      index === 0 && styles.muteModalOptionFirst,
                      isLast && styles.muteModalOptionLast,
                    ]}
                    onPress={() => handleSelect(option.value)}
                    activeOpacity={0.7}
                  >
                    <TextPrimary className="text-base text-white font-regular px-4">
                      {option.label}
                    </TextPrimary>
                  </TouchableOpacity>
                  {!isLast && <View style={styles.muteModalDivider} />}
                </React.Fragment>
              );
            })}
          </View>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  muteModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  muteModalContainer: {
    width: SCREEN_WIDTH - 80,
    maxWidth: 320,
  },
  muteModalOptionsGroup: {
    backgroundColor: '#2F3142E5',
    borderRadius: 12,
    overflow: 'hidden',
  },
  muteModalOption: {
    minHeight: 56,
    justifyContent: 'center',
    paddingVertical: 14,
    backgroundColor: '#2F3142E5',
  },
  muteModalOptionFirst: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  muteModalOptionLast: {
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  muteModalDivider: {
    height: 1,
    backgroundColor: '#FFFFFF1A',
  },
});
