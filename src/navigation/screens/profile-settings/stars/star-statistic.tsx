import React, { useState, useMemo } from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { MyProfileStackParamList } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import UserAvatar from 'components/avatar/user';
import TextPrimary from 'components/typography/text-primary';
import StarIcon from 'assets/svgs/fillStarIcon.svg';
import BarChart from 'components/attention-statistic/bar-chart';
import { WATCH_EARN_STATS_DATA } from 'components/attention-statistic/data';

const TABS = [
    { id: 'all', label: 'All' },
    { id: 'thisYear', label: 'This year' },
    { id: 'thisMonth', label: 'This month' }
];

type StarStatisticRouteProp = RouteProp<MyProfileStackParamList, 'StarStatistic'>;

const StarStatistic = () => {
    const route = useRoute<StarStatisticRouteProp>();
    const navigation = useNavigation<any>();
    const { user } = route.params;
    const [activeTab, setActiveTab] = useState('all');

    const userInfo = useMemo(() => {
        if (!user) return null;
        const profile = user.profile || user;
        return {
            nickname: profile.nickname || 'Unknown User',
            photo: profile.profile_photo || '',
            category: profile.category || 'Creator'
        };
    }, [user]);

    const currentData = useMemo(() => {
        return WATCH_EARN_STATS_DATA[activeTab as keyof typeof WATCH_EARN_STATS_DATA];
    }, [activeTab]);

    const totalLabel = useMemo(() => {
        switch (activeTab) {
            case 'thisYear': return 'Earned on your\nactivity this year';
            case 'thisMonth': return 'Earned on your\nactivity this month';
            default: return 'Total earned\non your activity';
        }
    }, [activeTab]);

    const userNameInCapitalletters = useMemo(() => {
        if (!userInfo) return '';
        return userInfo?.nickname?.toUpperCase();
    }, [userInfo]);

    return (
        <SafeAreaView className="flex-1 bg-[#181A2A]" edges={['bottom', 'left', 'right']}>
            <ScreenHeader
                title={userNameInCapitalletters || 'Statistics'}
                backIcon={true}
                customHandle={() => navigation.goBack()}
            />

            <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Profile Header */}
                <View className="items-center mt-6 justify-center align-center">
                    <UserAvatar
                        category="GRAY"
                        className="w-20 h-20"
                        source={{ uri: userInfo?.photo }}
                    />
                    <View className="flex-row items-center mt-3">
                        <TextPrimary className="text-lg font-bold text-white">
                            {userInfo?.nickname}
                        </TextPrimary>
                        <StarIcon width={14} height={14} color="#FFC700" />
                    </View>
                    <TextPrimary className="text-[#FFFFFF66] text-sm mt-1">
                        {userInfo?.category}
                    </TextPrimary>
                </View>

                {/* Tab Switcher */}
                <View className="flex-row bg-[#11121C] mx-5 mt-8 p-1 rounded-2xl h-[48px]">
                    {TABS.map(tab => (
                        <TouchableOpacity
                            key={tab.id}
                            onPress={() => setActiveTab(tab.id)}
                            className={`flex-1 justify-center items-center rounded-xl ${activeTab === tab.id ? 'bg-[#2D2E3E]' : ''}`}
                        >
                            <TextPrimary className={`text-center text-sm font-semibold ${activeTab === tab.id ? 'text-white' : 'text-[#FFFFFF66]'}`}>
                                {tab.label}
                            </TextPrimary>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Value Section */}
                <View className="items-center mt-10 mb-6">
                    <TextPrimary className="text-[#FFFFFF66] text-sm font-medium  text-center leading-5">
                        {totalLabel}
                    </TextPrimary>
                    <TextPrimary className="text-white text-[38px] pt-9 font-bold">
                        {currentData.totalEarned.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </TextPrimary>
                </View>

                {/* Chart Section */}
                <View className="mt-4">
                    <BarChart
                        data={currentData.chartData}
                        yAxisLabels={currentData.yAxisLabels}
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default StarStatistic;
