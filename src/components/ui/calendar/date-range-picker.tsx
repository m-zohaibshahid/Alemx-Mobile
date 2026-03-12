import React, { useState, useCallback, useMemo } from 'react';
import { View, Modal, TouchableOpacity, StyleSheet, Pressable } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import TextPrimary from 'components/typography/text-primary';

interface DateRange {
    startDate: string | null;
    endDate: string | null;
}

interface DateRangePickerProps {
    visible: boolean;
    onClose: () => void;
    onSelectRange: (range: DateRange) => void;
    initialRange?: DateRange;
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({
    visible,
    onClose,
    onSelectRange,
    initialRange = { startDate: null, endDate: null }
}) => {
    const [range, setRange] = useState<DateRange>(initialRange);

    const handleDayPress = useCallback((day: DateData) => {
        const { dateString } = day;

        if (!range.startDate || (range.startDate && range.endDate)) {
            // Start a new range
            setRange({ startDate: dateString, endDate: null });
        } else {
            // Complete the range
            if (dateString < range.startDate) {
                setRange({ startDate: dateString, endDate: range.startDate });
            } else if (dateString > range.startDate) {
                setRange({ ...range, endDate: dateString });
            } else {
                // Same day selected twice
                setRange({ startDate: dateString, endDate: dateString });
            }
        }
    }, [range]);

    const handleDone = useCallback(() => {
        onSelectRange(range);
        onClose();
    }, [onSelectRange, range, onClose]);

    const handleReset = useCallback(() => {
        setRange({ startDate: null, endDate: null });
    }, []);

    const markedDates = useMemo(() => {
        if (!range.startDate) return {};

        const marked: any = {};

        if (range.startDate && !range.endDate) {
            marked[range.startDate] = {
                selected: true,
                startingDay: true,
                endingDay: true,
                color: '#FF4D67',
                textColor: 'white',
            };
        } else if (range.startDate && range.endDate) {
            let start = new Date(range.startDate);
            let end = new Date(range.endDate);

            let curr = new Date(start);
            while (curr <= end) {
                const dateStr = curr.toISOString().split('T')[0];
                const isStart = dateStr === range.startDate;
                const isEnd = dateStr === range.endDate;

                marked[dateStr] = {
                    selected: true,
                    startingDay: isStart,
                    endingDay: isEnd,
                    color: '#FF4D67',
                    textColor: 'white',
                };
                curr.setDate(curr.getDate() + 1);
            }
        }

        return marked;
    }, [range]);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable style={styles.backdrop} onPress={onClose}>
                <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>
                    <View className="p-4 bg-[#181A2A] rounded-[24px] w-[90%] max-w-[400px]">
                        <Calendar
                            markingType={'period'}
                            markedDates={markedDates}
                            onDayPress={handleDayPress}
                            theme={{
                                calendarBackground: '#181A2A',
                                textSectionTitleColor: '#9CA3AF',
                                selectedDayBackgroundColor: '#FF4D67',
                                selectedDayTextColor: '#ffffff',
                                todayTextColor: '#FF4D67',
                                dayTextColor: '#ffffff',
                                textDisabledColor: '#374151',
                                dotColor: '#FF4D67',
                                selectedDotColor: '#ffffff',
                                arrowColor: '#ffffff',
                                monthTextColor: '#ffffff',
                                textMonthFontWeight: 'bold',
                                textDayFontSize: 16,
                                textMonthFontSize: 18,
                                textDayHeaderFontSize: 13,
                                'stylesheet.calendar.header': {
                                    dayHeader: {
                                        marginTop: 2,
                                        marginBottom: 7,
                                        width: 32,
                                        textAlign: 'center',
                                        color: '#9CA3AF',
                                    },
                                },
                            }}
                        />

                        <View className="flex-row justify-between items-center mt-4 border-t border-gray-800 pt-4 px-2">
                            <TouchableOpacity onPress={handleReset}>
                                <TextPrimary className="text-white text-base">Reset</TextPrimary>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={handleDone}>
                                <TextPrimary className="text-white text-base font-bold">Done</TextPrimary>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Pressable>
            </Pressable>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '100%',
        alignItems: 'center',
    }
});

export default DateRangePicker;
