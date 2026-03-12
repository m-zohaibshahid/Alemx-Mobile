import React, { useState, useMemo } from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import ScreenHeader from 'components/screen-header';
import BarChart from 'components/attention-statistic/bar-chart';
import StatCard from 'components/attention-statistic/stat-card';
import { WATCH_EARN_STATS_DATA, CARD_ICONS } from 'components/attention-statistic/data';
import TextPrimary from 'components/typography/text-primary';

const TABS = [
    { id: 'all', label: 'All' },
    { id: 'thisYear', label: 'This year' },
    { id: 'thisMonth', label: 'This month' }
];

const WatchEarnStatisticScreen = () => {
    const [activeTab, setActiveTab] = useState('all');

    const currentData = useMemo(() => {
        return WATCH_EARN_STATS_DATA[activeTab as keyof typeof WATCH_EARN_STATS_DATA];
    }, [activeTab]);

    const totalLabel = useMemo(() => {
        switch (activeTab) {
            case 'thisYear': return 'Earned this year';
            case 'thisMonth': return 'Earned this month';
            default: return 'Total earned';
        }
    }, [activeTab]);

    return (
        <>
            <ScreenHeader title='Watch & Earn statistic' />

            <ScrollView className='flex-1' showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
                {/* Tabs */}
                <View className='flex-row bg-[#1A1B2B] mx-4 mt-6 rounded-2xl p-1'>
                    {TABS.map(tab => (
                        <TouchableOpacity
                            key={tab.id}
                            onPress={() => setActiveTab(tab.id)}
                            className={`flex-1 py-3 rounded-xl ${activeTab === tab.id ? 'bg-[#2E3246]' : 'bg-transparent'
                                }`}
                        >
                            <TextPrimary
                                className={`text-center font-inter-medium text-sm ${activeTab === tab.id ? 'text-white' : 'text-gray-400'
                                    }`}
                            >
                                {tab.label}
                            </TextPrimary>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Total Section */}
                <View className="items-center mt-8 mb-6">
                    <TextPrimary className="text-gray-400 text-sm font-inter-regular mb-1">
                        {totalLabel}
                    </TextPrimary>
                    <TextPrimary className="text-white text-[32px] font-bold">
                        ${currentData.totalEarned.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </TextPrimary>
                </View>

                {/* Bar Chart */}
                <BarChart
                    data={currentData.chartData}
                    yAxisLabels={currentData.yAxisLabels}
                />

                {/* Stats Cards Bottom */}
                <View className="flex-row px-2">
                    <View className="flex-1 m-2">
                        <StatCard
                            title="Profit per ad"
                            amount={currentData.profitPerAd}
                            Icon={CARD_ICONS.PROFIT}
                            iconColor="#FF4D67"
                        />
                    </View>
                    <View className="flex-1 m-2">
                        <StatCard
                            title="Views"
                            amount={currentData.views}
                            Icon={CARD_ICONS.VIEWS}
                            iconColor="#5B8DEF"
                        />
                    </View>
                </View>
            </ScrollView>
        </>
    );
};

export default WatchEarnStatisticScreen;
