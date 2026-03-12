import React, { useState, useMemo } from 'react';
import { View, SectionList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from 'components/screen-header';
import SearchBar from 'components/ui/search-bar';
import TextPrimary from 'components/typography/text-primary';
import CalendarIcon from 'assets/svgs/calendar.svg';
import TransactionTabs from './components/transaction-tabs';
import TransactionItem from './components/transaction-item';
import { TRANSACTIONS_DATA } from './data';
import DateRangePicker from 'components/ui/calendar/date-range-picker';

const TransactionsScreen = () => {
    const [searchText, setSearchText] = useState('');
    const [isCalendarVisible, setIsCalendarVisible] = useState(false);
    const [selectedRange, setSelectedRange] = useState<{ startDate: string | null; endDate: string | null }>({
        startDate: null,
        endDate: null
    });

    const filteredTransactions = useMemo(() => {
        let results = TRANSACTIONS_DATA.map(section => ({
            ...section,
            data: section.data.filter(item => {
                const searchLower = searchText.toLowerCase();
                const matchesSearch =
                    item.name.toLowerCase().includes(searchLower) ||
                    item.date.includes(searchText);

                let matchesDate = true;
                if (selectedRange.startDate && selectedRange.endDate) {
                    matchesDate = item.date >= selectedRange.startDate && item.date <= selectedRange.endDate;
                } else if (selectedRange.startDate) {
                    matchesDate = item.date === selectedRange.startDate;
                }

                return matchesSearch && matchesDate;
            })
        })).filter(section => section.data.length > 0);

        return results;
    }, [searchText, selectedRange]);

    const handleSelectRange = (range: { startDate: string | null; endDate: string | null }) => {
        setSelectedRange(range);
        if (range.startDate) {
            const dateText = range.endDate && range.endDate !== range.startDate
                ? `${range.startDate} to ${range.endDate}`
                : range.startDate;
            setSearchText(dateText);
        } else {
            setSearchText('');
        }
    };

    return (
        <>
            <ScreenHeader
                title="Transactions"
                RightIcon={CalendarIcon}
                onRightPress={() => setIsCalendarVisible(true)}
            />

            <DateRangePicker
                visible={isCalendarVisible}
                onClose={() => setIsCalendarVisible(false)}
                onSelectRange={handleSelectRange}
                initialRange={selectedRange}
            />

            <View className="px-4 mt-2 bg-[#121421] pb-4">
                <SearchBar
                    value={searchText}
                    handleValueChange={setSearchText}
                />
            </View>

            <SectionList
                className="flex-1"
                sections={filteredTransactions}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <TransactionItem
                        name={item.name}
                        avatar={item.avatar}
                        duration={item.duration}
                        amount={item.amount}
                    />
                )}
                renderSectionHeader={({ section: { title } }) => (
                    <View className="px-5 py-3 mt-2">
                        <TextPrimary className="text-white text-lg font-bold">
                            {title}
                        </TextPrimary>
                    </View>
                )}
                ListEmptyComponent={() => (
                    <View className="flex-1 items-center justify-center pt-20">
                        <TextPrimary className="text-gray-500 text-base font-inter-medium">
                            Transaction not found
                        </TextPrimary>
                    </View>
                )}
                stickySectionHeadersEnabled={false}
                contentContainerStyle={{ paddingBottom: 40 }}
            />
        </>
    );
};

export default TransactionsScreen;
