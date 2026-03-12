import React, { useState } from 'react';
import { View, TouchableOpacity, Modal, StyleSheet, Pressable, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DatePicker from 'react-native-date-picker';
import TextPrimary from 'components/typography/text-primary';
import { COLORS } from 'lib/colors';

interface CustomDateTimePickerProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (date: Date) => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function CustomDateTimePicker({
  visible,
  onClose,
  onConfirm
}: CustomDateTimePickerProps) {
  const insets = useSafeAreaInsets();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  function handleConfirm() {
    onConfirm(selectedDate);
    onClose();
  }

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
        <View
          style={[
            styles.container,
            {
              paddingBottom: insets.bottom + 20,
              paddingTop: insets.top + 20
            }
          ]}
          onStartShouldSetResponder={() => true}>
          {/* Date Picker */}
          <View style={styles.pickerWrapper}>
            <DatePicker
              date={selectedDate}
              onDateChange={setSelectedDate}
              mode='datetime'
              minimumDate={new Date()}
              textColor='white'
              theme='dark'
              style={styles.picker}
            />
          </View>

          {/* Set Button */}
          <TouchableOpacity
            style={styles.setButton}
            onPress={handleConfirm}
            activeOpacity={0.8}>
            <TextPrimary className='text-xl font-inter font-semibold' style={{ color: COLORS.primaryBg }}>
              Set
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
    width: SCREEN_WIDTH,
    backgroundColor: COLORS.bottomSheetBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    alignItems: 'center'
  },
  pickerWrapper: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 20
  },
  picker: {
    backgroundColor: 'transparent'
  },
  setButton: {
    width: '100%',
    height: 56,
    backgroundColor: 'white',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20
  }
});

