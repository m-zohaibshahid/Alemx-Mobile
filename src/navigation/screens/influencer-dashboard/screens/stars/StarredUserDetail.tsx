import React, { useState } from 'react';
import { ScrollView, View, Image, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { MyProfileStackScreenProps, MyProfileStackParamList } from 'types/navigation';

import InfluencerBarChart from 'components/influencer-dashboard/organisms/influencer-bar-chart';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';

import Divider from 'components/influencer-dashboard/atoms/divider';
import InfluencerHeader from 'components/influencer-dashboard/molecules/influencer-header';
import FilterTabs from 'components/influencer-dashboard/molecules/filter-tabs';

interface UserEarningsData {
    stats: {
        total: number;
        change: string;
        isPositive: boolean;
    };
}

const statsDataAll = {
    total: 81.74,
    change: '+12.9%',
    isPositive: true,
};

const statsDataYear = {
    total: 81.74,
    change: '+12.9%',
    isPositive: true,
};

const statsDataMonth = {
    total: 12.45,
    change: '+5.3%',
    isPositive: true,
};

const StarredUserDetailScreen: React.FC = () => {
    const navigation = useNavigation<MyProfileStackScreenProps<'StarredUserDetailScreen'>['navigation']>();
    const route = useRoute<RouteProp<MyProfileStackParamList, 'StarredUserDetailScreen'>>();

    const { userId, userName, userTitle, userImage, isStarred } = route.params;

    const [activeTab, setActiveTab] = useState('all');
    const [currentData, setCurrentData] = useState<UserEarningsData>({
        stats: statsDataAll,
    });

    const handleBack = () => {
        navigation.goBack();
    };

    const handleTabChange = (tab: string) => {
        setActiveTab(tab);

        switch (tab) {
            case 'year':
                setCurrentData({ stats: statsDataYear });
                break;
            case 'month':
                setCurrentData({ stats: statsDataMonth });
                break;
            case 'all':
            default:
                setCurrentData({ stats: statsDataAll });
                break;
        }
    };

    const barChartDataAll = [
        { value: 50, label: 'Jan', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 120, label: 'Feb', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 150, label: 'Mar', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 180, label: 'Apr', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 150, label: 'May', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 95, label: 'Jun', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 60, label: 'Jul', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 80, label: 'Aug', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 120, label: 'Sep', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 190, label: 'Oct', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 200, label: 'Nov', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 180, label: 'Dec', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
    ];

    const barChartDataYear = [
        { value: 50, label: 'Jan', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 120, label: 'Feb', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 150, label: 'Mar', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 180, label: 'Apr', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 110, label: 'May', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 95, label: 'Jun', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 60, label: 'Jul', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 80, label: 'Aug', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 120, label: 'Sep', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 190, label: 'Oct', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 200, label: 'Nov', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 180, label: 'Dec', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
    ];

    const barChartDataMonth = [
        { value: 45, label: 'Week 1', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 60, label: 'Week 2', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 55, label: 'Week 3', frontColor: '#FF3F5F', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
        { value: 70, label: 'Week 4', frontColor: '#6B7280', labelTextStyle: { color: '#9CA3AF', fontSize: 10 } },
    ];

    const barChartData = activeTab === 'month' ? barChartDataMonth : activeTab === 'year' ? barChartDataYear : barChartDataAll;

    const getPeriod = (): 'month' | 'year' => {
        return activeTab === 'month' ? 'month' : 'year';
    };

    return (
        <SafeAreaView className="flex-1 bg-[#131420] px-5" edges={['top', 'bottom', 'left', 'right']}>
            <View className='pb-4'>
                <InfluencerHeader headerText={userName} showBorder={false} />
            </View>
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>

                <View className="items-center mt-8 ">
                    <Image
                        source={{ uri: userImage }}
                        className="w-[80px] h-[80px] rounded-full mb-4"
                    />
                    <View className="flex-row items-center mb-1">
                        <TextPrimary className="text-[17px] mr-2">
                            {userName}
                        </TextPrimary>
                        {isStarred && (
                            <TextPrimary className="text-yellow-500 text-xl">⭐</TextPrimary>
                        )}
                    </View>
                    <TextSecondary className="text-[15px]" style={styles.userTitle}>
                        {userTitle}
                    </TextSecondary>
                </View>

                <Divider marginBottom={10} />

                <View className="mb-6">
                    <FilterTabs activeTab={activeTab} onTabChange={handleTabChange} />
                </View>

                <View className="flex-1 justify-center items-center mt-12 mb-12">
                    <TextPrimary className="text-white text-xl font-bold ">
                        Coming Soon
                    </TextPrimary>
                </View>
                {/* TODO */}
                {/* <View className="items-center mb-6 mt-1">
                    <TextSecondary className="text-[#9CA3AF] text-sm font-inter-medium text-center leading-5 mb-2">
                        Earned on your{'\n'}activity this {getPeriod()}
                    </TextSecondary>
                    <Text className="text-white text-4xl font-semibold">
                        ${currentData.stats.total.toLocaleString()}
                    </Text>
                </View>


                <View className="mb-6 mt-6">
                    <InfluencerBarChart
                        barData={barChartData}
                        activeTab={activeTab}
                        height={150}
                        maxValue={200}
                        barWidth={18}
                        spacing={activeTab === 'month' ? 50 : 8}
                        initialSpacing={activeTab === 'month' ? 25 : 14}
                        noOfSections={3}
                        yAxisLabelPrefix=""
                    />
                </View> */}
            </ScrollView>
        </SafeAreaView>
    );
};

export default StarredUserDetailScreen;

const styles = StyleSheet.create({
    userTitle: {
        color: 'rgba(255, 255, 255, 0.80)',
    },
})
