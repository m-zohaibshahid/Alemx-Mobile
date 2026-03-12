import React, { useState, useMemo } from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import ScreenHeader from 'components/screen-header';
import DonutChart from 'components/attention-statistic/donut-chart';
import StatCard from 'components/attention-statistic/stat-card';
import { PAID_ATTENTION_STATS_DATA } from 'components/attention-statistic/data';
import TextPrimary from 'components/typography/text-primary';

const TABS = [
    { id: 'all', label: 'All' },
    { id: 'thisYear', label: 'This year' },
    { id: 'thisMonth', label: 'This month' }
];

const AttentionStatisticScreen = () => {
    const [activeTab, setActiveTab] = useState('all');

    const currentData = useMemo(() => {
        return PAID_ATTENTION_STATS_DATA[activeTab as keyof typeof PAID_ATTENTION_STATS_DATA];
    }, [activeTab]);

    return (
        <>
            <ScreenHeader title='Attention statistic' />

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

                {/* Donut Chart */}
                <View className="items-center justify-center mt-4">
                    <DonutChart
                        data={currentData.segments}
                        totalAmount={currentData.totalValue}
                        label="Total earned"
                    />
                </View>

                {/* Categories Grid */}
                <View className="flex-row flex-wrap px-2 mt-4">
                    {currentData.cards.map((card) => (
                        <View key={card.id} className="w-1/2 p-2">
                            <StatCard
                                title={card.title}
                                amount={card.amount}
                                Icon={card.icon}
                                iconColor={card.color}
                            />
                        </View>
                    ))}
                </View>
            </ScrollView>
        </>
    );
};

export default AttentionStatisticScreen;
