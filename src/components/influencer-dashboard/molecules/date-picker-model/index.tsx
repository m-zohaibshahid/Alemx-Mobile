import React, { useState } from 'react';
import { View, TouchableOpacity, Modal, Dimensions } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import RedBackArrow from 'assets/svgs/RedBackArrow.svg';
import RedForwardArrow from 'assets/svgs/RedForwardArrow.svg';
import CustomFilterTabs from 'components/influencer-dashboard/molecules/custom-filter-tab';
import TextPrimary from 'components/typography/text-primary';

interface DateRangePickerModalProps {
    visible: boolean;
    onClose: () => void;
    onApply: (startDate: string, endDate: string) => void;
    initialStartDate?: string;
    initialEndDate?: string;
    onReset?: () => void;
}

const { width } = Dimensions.get('window');

const DateRangePickerModal: React.FC<DateRangePickerModalProps> = ({
    visible,
    onClose,
    onApply,
    initialStartDate,
    initialEndDate,
    onReset,
}) => {
    const [selectedFilter, setSelectedFilter] = useState<'all' | 'year' | 'month'>('all');
    const [startDate, setStartDate] = useState<string | undefined>(initialStartDate);
    const [endDate, setEndDate] = useState<string | undefined>(initialEndDate);
    const [currentDate, setCurrentDate] = useState(new Date());
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];

    const handleDayPress = (day: DateData) => {
        // prevent selecting future dates
        if (day.dateString > todayString) return;
        if (!startDate || (startDate && endDate)) {
            setStartDate(day.dateString);
            setEndDate(undefined);
        } else {
            if (day.dateString < startDate) {
                setEndDate(startDate);
                setStartDate(day.dateString);
            } else {
                setEndDate(day.dateString);
            }
        }
    };

    const handlePreviousPress = () => {
        const newDate = new Date(currentDate);
        if (selectedFilter === 'month') {
            newDate.setMonth(newDate.getMonth() - 1);
        } else {
            newDate.setFullYear(newDate.getFullYear() - 1);
        }
        setCurrentDate(newDate);
    };

    const handleNextPress = () => {
        const newDate = new Date(currentDate);
        if (selectedFilter === 'month') {
            newDate.setMonth(newDate.getMonth() + 1);
        } else {
            newDate.setFullYear(newDate.getFullYear() + 1);
        }
        if (newDate > new Date()) {
            return;
        }
        setCurrentDate(newDate);
    };

    const getDisplayText = () => {
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                           'July', 'August', 'September', 'October', 'November', 'December'];
        
        if (selectedFilter === 'all') {
            return `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
        } else if (selectedFilter === 'year') {
            return currentDate.getFullYear().toString();
        } else {
            return `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
        }
    };

    const getMarkedDates = () => {
        const marked: any = {};

        if (startDate && !endDate) {
            marked[startDate] = {
                selected: true,
                selectedColor: '#FF3F5F',
                color: '#FF3F5F',
            };
        }

        if (startDate && endDate) {
            marked[startDate] = {
                startingDay: true,
                color: '#FF3F5F',
                textColor: 'white',
            };
            marked[endDate] = {
                endingDay: true,
                color: '#FF3F5F',
                textColor: 'white',
            };

            let tempDate = new Date(startDate);
            const end = new Date(endDate);

            while (tempDate < end) {
                tempDate.setDate(tempDate.getDate() + 1);
                const dateString = tempDate.toISOString().split('T')[0];
                if (dateString !== endDate) {
                    marked[dateString] = {
                        color: '#FF3F5F',
                        textColor: 'white',
                    };
                }
            }
        }

        return marked;
    };

    const handleReset = () => {
        setStartDate(undefined);
        setEndDate(undefined);
        setSelectedFilter('all');
        setCurrentDate(new Date());
        if (onReset) onReset();
    };

    const handleApply = () => {
        if (startDate && endDate) {
            onApply(startDate, endDate);
        } else if (startDate) {
            onApply(startDate, startDate);
        }
        onClose();
    };


    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableOpacity
                activeOpacity={1}
                onPress={onClose}
                className="flex-1 bg-[#131420]/60 mt-8 justify-start items-center pt-20"
            >
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={(e) => e.stopPropagation()}
                    className="bg-[#1C1E2E] rounded-3xl mx-5"
                    style={{ width: width - 20 }}
                >
                    <View className="px-4 pt-3 pb-1">
                        <View className="flex-row justify-between items-center mb-1">
                            <TextPrimary className="text-white text-lg font-medium">{getDisplayText()}</TextPrimary>
                            <View className="flex-row items-center gap-x-3">
                                <TouchableOpacity className="p-2" onPress={handlePreviousPress}>
                                    <RedBackArrow width={18} height={18} fill="#E63855" />
                                </TouchableOpacity>
                                <TouchableOpacity className="p-2" onPress={handleNextPress}>
                                    <RedForwardArrow width={18} height={18} fill="#E63855" /> 
                                </TouchableOpacity>
                            </View>
                        </View>

                        <CustomFilterTabs
                            tabs={[
                                { value: 'all', label: 'All' },
                                { value: 'year', label: 'This year' },
                                { value: 'month', label: 'This month' },
                            ]}
                            activeTab={selectedFilter}
                            onTabChange={(tab) => setSelectedFilter(tab as 'all' | 'year' | 'month')}
                        />
                    </View>

                    <View className="px-3 -mt-1">
                        <Calendar
                            current={currentDate.toISOString().split('T')[0]}
                            key={currentDate.toISOString().split('T')[0]}
                            onDayPress={handleDayPress}
                            markingType={'period'}
                            markedDates={getMarkedDates()}
                            // prevent picking dates in the future
                            maxDate={todayString}
                            hideExtraDays={false}
                            theme={{
                                calendarBackground: '#1C1D30',
                                textSectionTitleColor: '#6B7280',
                                selectedDayBackgroundColor: '#FF3F5F',
                                selectedDayTextColor: '#ffffff',
                                todayTextColor: '#FF3F5F',
                                dayTextColor: '#ffffff',
                                textDisabledColor: '#4B5563',
                                monthTextColor: '#ffffff',
                                textDayFontSize: 13,
                                textDayHeaderFontSize: 10,
                                textMonthFontSize: 0,
                                arrowColor: 'transparent',
                            }}
                            style={{
                                paddingBottom: 0,
                            }}
                            hideDayNames={false}
                            renderArrow={() => null}
                        />
                    </View>

                    <View className="flex-row justify-between items-center px-6 pb-3 pt-0">
                        <TouchableOpacity onPress={handleReset}>
                            <TextPrimary className="text-white text-base">Reset</TextPrimary>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleApply}>
                            <TextPrimary className="text-white text-base font-semibold">Done</TextPrimary>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    );
};

export default DateRangePickerModal;
