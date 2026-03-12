import Divider from "components/influencer-dashboard/atoms/divider";
import DataBlock from "components/influencer-dashboard/molecules/block-data";
import InfluencerHeader from "components/influencer-dashboard/molecules/influencer-header";
import StatsSummary from "components/influencer-dashboard/molecules/stats-summary";
import InfluencerBarChart from "components/influencer-dashboard/organisms/influencer-bar-chart";
import DateRangePickerModal from "components/influencer-dashboard/molecules/date-picker-model";
import { useState } from "react";
import dayjs from 'dayjs';
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { MyProfileStackScreenProps } from 'types/navigation';
import TextPrimary from "components/typography/text-primary";

const barDataAll = [
    { value: 30, label: 'Jan', frontColor: '#FF3F5F', labelTextStyle: { color: 'rgba(255, 255, 255, 0.60)', fontSize: 12 } },
    { value: 100, label: 'Feb', frontColor: '#FF3F5F', labelTextStyle: { color: 'rgba(255, 255, 255, 0.60)', fontSize: 12 } },
    { value: 40, label: 'Mar', frontColor: '#FF3F5F', labelTextStyle: { color: 'rgba(255, 255, 255, 0.60)', fontSize: 12 } },
    { value: 65, label: 'Apr', frontColor: '#FF3F5F', labelTextStyle: { color: 'rgba(255, 255, 255, 0.60)', fontSize: 12 } },
    { value: 55, label: 'May', frontColor: '#FF3F5F', labelTextStyle: { color: 'rgba(255, 255, 255, 0.60)', fontSize: 12 } },
    { value: 75, label: 'Jun', frontColor: '#FF3F5F', labelTextStyle: { color: 'rgba(255, 255, 255, 0.60)', fontSize: 12 } },
    { value: 45, label: 'Jul', frontColor: 'rgba(255, 255, 255, 0.30)', labelTextStyle: { color: 'rgba(255, 255, 255, 0.30)', fontSize: 12 } },
    { value: 72, label: 'Aug', frontColor: 'rgba(255, 255, 255, 0.30)', labelTextStyle: { color: 'rgba(255, 255, 255, 0.30)', fontSize: 12 } },
    { value: 60, label: 'Sep', frontColor: 'rgba(255, 255, 255, 0.30)', labelTextStyle: { color: 'rgba(255, 255, 255, 0.30)', fontSize: 12 } },
    { value: 30, label: 'Oct', frontColor: 'rgba(255, 255, 255, 0.30)', labelTextStyle: { color: 'rgba(255, 255, 255, 0.30)', fontSize: 12 } },
    { value: 100, label: 'Nov', frontColor: 'rgba(255, 255, 255, 0.30)', labelTextStyle: { color: 'rgba(255, 255, 255, 0.30)', fontSize: 12 } },
    { value: 50, label: 'Dec', frontColor: 'rgba(255, 255, 255, 0.30)', labelTextStyle: { color: 'rgba(255, 255, 255, 0.30)', fontSize: 12 } },
];

const barDataThisYear = [
    { value: 10.90, label: 'Jan', frontColor: '#FF3F5F', labelTextStyle: { color: 'rgba(255, 255, 255, 0.60)', fontSize: 12 } },
    { value: 80, label: 'Feb', frontColor: '#FF3F5F', labelTextStyle: { color: 'rgba(255, 255, 255, 0.60)', fontSize: 12 } },
    { value: 90, label: 'Mar', frontColor: '#FF3F5F', labelTextStyle: { color: 'rgba(255, 255, 255, 0.60)', fontSize: 12 } },
    { value: 15, label: 'Apr', frontColor: '#FF3F5F', labelTextStyle: { color: 'rgba(255, 255, 255, 0.60)', fontSize: 12 } },
    { value: 75, label: 'May', frontColor: '#FF3F5F', labelTextStyle: { color: 'rgba(255, 255, 255, 0.60)', fontSize: 12 } },
    { value: 100, label: 'Jun', frontColor: '#FF3F5F', labelTextStyle: { color: 'rgba(255, 255, 255, 0.60)', fontSize: 12 } },
    { value: 10, label: 'Jul', frontColor: 'rgba(255, 255, 255, 0.30)', labelTextStyle: { color: 'rgba(255, 255, 255, 0.30)', fontSize: 12 } },
    { value: 28.9, label: 'Aug', frontColor: 'rgba(255, 255, 255, 0.30)', labelTextStyle: { color: 'rgba(255, 255, 255, 0.30)', fontSize: 12 } },
    { value: 92, label: 'Sep', frontColor: 'rgba(255, 255, 255, 0.30)', labelTextStyle: { color: 'rgba(255, 255, 255, 0.30)', fontSize: 12 } },
    { value: 30, label: 'Oct', frontColor: 'rgba(255, 255, 255, 0.30)', labelTextStyle: { color: 'rgba(255, 255, 255, 0.30)', fontSize: 12 } },
    { value: 84, label: 'Nov', frontColor: 'rgba(255, 255, 255, 0.30)', labelTextStyle: { color: 'rgba(255, 255, 255, 0.30)', fontSize: 12 } },
    { value: 100, label: 'Dec', frontColor: 'rgba(255, 255, 255, 0.30)', labelTextStyle: { color: 'rgba(255, 255, 255, 0.30)', fontSize: 12 } },
];

const barDataThisMonth = [
    { value: 75, label: 'Week 1', frontColor: '#FF3F5F', labelTextStyle: { color: 'rgba(255, 255, 255, 0.60)', fontSize: 12 } },
    { value: 60, label: 'Week 2', frontColor: '#FF3F5F', labelTextStyle: { color: 'rgba(255, 255, 255, 0.60)', fontSize: 12 } },
    { value: 90, label: 'Week 3', frontColor: '#FF3F5F', labelTextStyle: { color: 'rgba(255, 255, 255, 0.60)', fontSize: 12 } },
    { value: 45, label: 'Week 4', frontColor: 'rgba(255, 255, 255, 0.30)', labelTextStyle: { color: 'rgba(255, 255, 255, 0.30)', fontSize: 12 } },
];

const earningSourceDataAll = {
    labelOneValue: '25%',
    labelTwoValue: '57%',
    labelThreeValue: '80%'
};

const earningSourceDataThisYear = {
    labelOneValue: '35%',
    labelTwoValue: '45%',
    labelThreeValue: '20%'
};

const earningSourceDataThisMonth = {
    labelOneValue: '40%',
    labelTwoValue: '35%',
    labelThreeValue: '25%'
};

export const statsDataAll = {
    total: 12450,
    change: "+12%",
    isPositive: true,
    period: "month"
};

export const statsDataThisYear = {
    total: 8500,
    change: "+8%",
    isPositive: true,
    period: "year"
};

export const statsDataThisMonth = {
    total: 3200,
    change: "+15%",
    isPositive: true,
    period: "month"
};

function InfluencerEarningScreen({ route }: MyProfileStackScreenProps<'InfluencerEarningScreen'>) {
    const incomingFilter = (route as any)?.params?.filter;
    const growthRate = (route.params as any)?.growthRate;

    const mapFilterToTab = (f?: string) => {
        switch (f) {
            case 'this_year':
                return 'year';
            case 'this_month':
                return 'month';
            case 'all_time':
            default:
                return 'all';
        }
    };

    const mapFilterToLabel = (f?: string) => {
        switch (f) {
            case 'this_year':
                return 'This year';
            case 'this_month':
                return 'This month';
            case 'all_time':
            default:
                return 'All';
        }
    };

    const [activeTab, setActiveTab] = useState(mapFilterToTab(incomingFilter));
    const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
    const [customRange, setCustomRange] = useState<{ startDate: string; endDate: string } | null>(null);
    const [currentData, setCurrentData] = useState({
        barData: barDataAll,
        earningSource: earningSourceDataAll,
        stats: statsDataAll
    });

    const handleTabChange = (tab: string) => {
        setActiveTab(tab);

        switch (tab) {
            case 'year':
                setCurrentData({
                    barData: barDataThisYear,
                    earningSource: earningSourceDataThisYear,
                    stats: statsDataThisYear
                });
                break;
            case 'month':
                setCurrentData({
                    barData: barDataThisMonth,
                    earningSource: earningSourceDataThisMonth,
                    stats: statsDataThisMonth
                });
                break;
            case 'all':
            default:
                setCurrentData({
                    barData: barDataAll,
                    earningSource: earningSourceDataAll,
                    stats: statsDataAll
                });
                break;
        }
    };

    const handleDatePickerApply = (startDate: string, endDate: string) => {
        setCustomRange({ startDate, endDate });
        setIsDatePickerVisible(false);
        console.log('Date range selected:', startDate, 'to', endDate);
    };

    return (
        <SafeAreaView className="flex-1 bg-[#131420] px-5 py-[8px]">
            <InfluencerHeader
                headerText="Earnings"
                showCalenderIcon={true}
                onCalenderPress={() => {
                    setIsDatePickerVisible(true);
                }}
            />
            <ScrollView showsVerticalScrollIndicator={false}>

                <View className="mt-6 mb-3">
                    <TextPrimary className="text-[#9CA3AF] text-lg">{customRange ? `${dayjs(customRange.startDate).format('D MMM YYYY')} - ${dayjs(customRange.endDate).format('D MMM YYYY')}` : mapFilterToLabel(incomingFilter)}</TextPrimary>
                </View>

                <StatsSummary
                    total={currentData.stats.total}
                    change={growthRate.earnings?.growth_rate}
                    isPositive={currentData.stats.isPositive}
                    period={activeTab}
                    compareLabel={customRange ? 'vs. this period' : undefined}
                    showCurrency={true}
                />

                <InfluencerBarChart
                    marginTop={44}
                    barData={currentData.barData}
                    activeTab={activeTab}
                />

                <Divider marginBottom={22} marginTop={38} />

                <DataBlock
                    title="By earning source"
                    labelOne={'Source 1'}
                    labelTwo={'Source 2'}
                    labelThree={'Source 3'}
                    labelOneValue={currentData.earningSource.labelOneValue}
                    labelTwoValue={currentData.earningSource.labelTwoValue}
                    labelThreeValue={currentData.earningSource.labelThreeValue}
                />
            </ScrollView>

            <DateRangePickerModal
                visible={isDatePickerVisible}
                onClose={() => setIsDatePickerVisible(false)}
                onApply={handleDatePickerApply}
                onReset={() => setCustomRange(null)}
            />
        </SafeAreaView>
    )
}

export default InfluencerEarningScreen;
