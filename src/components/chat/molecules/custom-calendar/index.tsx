import React, { useState } from 'react';
import { View, TouchableOpacity, Modal, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Calendar } from 'react-native-calendars';
import TextPrimary from 'components/typography/text-primary';
import { COLORS } from 'lib/colors';

interface CustomCalendarProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (date: Date) => void;
  minDate?: Date;
  maxDate?: Date;
}

export function CustomCalendar({
  visible,
  onClose,
  onConfirm,
  minDate,
  maxDate
}: CustomCalendarProps) {
  const insets = useSafeAreaInsets();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const handleConfirm = () => {
    if (selectedDate) {
      onConfirm(new Date(selectedDate));
      onClose();
    }
  };

  const handleDayPress = (day: { dateString: string }) => {
    setSelectedDate(day.dateString);
  };

  const getMarkedDates = () => {
    if (!selectedDate) return {};
    return {
      [selectedDate]: {
        selected: true,
        selectedColor: COLORS.primary,
        selectedTextColor: 'white'
      }
    };
  };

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
        <Pressable
          style={[styles.container, { paddingBottom: insets.bottom }]}
          onPress={(e) => e.stopPropagation()}
          activeOpacity={1}>
          <View style={styles.calendarContainer}>
            <Calendar
              markedDates={getMarkedDates()}
              onDayPress={handleDayPress}
              minDate={minDate?.toISOString().split('T')[0]}
              maxDate={maxDate?.toISOString().split('T')[0]}
              theme={{
                todayTextColor: COLORS.primary,
                arrowColor: 'white',
                textDayFontFamily: 'Inter',
                textDayFontSize: 16,
                textMonthFontSize: 18,
                textDayHeaderFontSize: 14,
                calendarBackground: COLORS.bottomSheetBg,
                dayTextColor: 'white',
                monthTextColor: 'white',
                textDayHeaderFontColor: COLORS.txtDmSecondary,
                textDisabledColor: COLORS.txtDmTertiary,
                selectedDayBackgroundColor: COLORS.primary,
                selectedDayTextColor: 'white',
                dotColor: COLORS.primary,
                selectedDotColor: 'white'
              }}
            />
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
              activeOpacity={0.7}>
              <TextPrimary className='text-xl text-white font-semibold'>
                Cancel
              </TextPrimary>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
                styles.confirmButton,
                !selectedDate && styles.confirmButtonDisabled
              ]}
              onPress={handleConfirm}
              disabled={!selectedDate}
              activeOpacity={0.7}>
              <TextPrimary className='text-xl text-white font-semibold'>
                Done
              </TextPrimary>
            </TouchableOpacity>
          </View>
        </Pressable>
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
    backgroundColor: COLORS.bottomSheetBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingHorizontal: 12,
    paddingBottom: 12
  },
  calendarContainer: {
    backgroundColor: COLORS.bottomSheetBg,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 12
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 8
  },
  button: {
    flex: 1,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
    backgroundColor: 'rgba(47, 49, 66, 0.9)'
  },
  cancelButton: {
    backgroundColor: 'rgba(47, 49, 66, 0.9)'
  },
  confirmButton: {
    backgroundColor: COLORS.primary
  },
  confirmButtonDisabled: {
    backgroundColor: 'rgba(47, 49, 66, 0.5)',
    opacity: 0.5
  }
});

