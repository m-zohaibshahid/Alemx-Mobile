import React, { useState } from 'react';
import dayjs from 'dayjs';
import { ScrollView, View, Dimensions, StyleSheet } from 'react-native';
import type { MyProfileStackScreenProps } from 'types/navigation';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomFilterTabs from 'components/influencer-dashboard/molecules/custom-filter-tab';
import InfluencerBarChart from 'components/influencer-dashboard/organisms/influencer-bar-chart';
import ProgressBar from 'components/influencer-dashboard/atoms/progress-bar';
import TextPrimary from 'components/typography/text-primary';
import StatsSummary from 'components/influencer-dashboard/molecules/stats-summary';
import DataBlock from 'components/influencer-dashboard/molecules/block-data';
import Divider from 'components/influencer-dashboard/atoms/divider';
import InfluencerHeader from 'components/influencer-dashboard/molecules/influencer-header';
import { useInteractionBreakdown, useInteractionByAge, useInteractionByMonth, useInteractionByGender, useInteractionByFollowerStatus, useInteractionByRegion } from 'services/influencer';
import Skeleton from 'components/skeleton';
import DateRangePickerModal from 'components/influencer-dashboard/molecules/date-picker-model';
import usePeriod from 'hooks/usePeriod';

type DemographicItem = {
    key: string;
    label: string;
    percentage: number;
};

const InteractionsScreen = ({ route }: MyProfileStackScreenProps<'InteractionsScreen'>) => {
    const incomingFilter = (route as any)?.params?.filter;
    const growthRate = (route.params as any)?.growthRate;
    const defaultTab = (incomingFilter as 'all_time' | 'this_month' | 'this_year') || 'this_month';
    const [activeTab, setActiveTab] = useState<'all_time' | 'this_month' | 'this_year'>(defaultTab);
    const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
    const [customRange, setCustomRange] = useState<{ startDate: string; endDate: string } | null>(null);
    const [demographicTab, setDemographicTab] = useState<'age' | 'gender' | 'location'>('age');
    const period = usePeriod(activeTab, customRange);

    const { data, isLoading, error } = useInteractionBreakdown(period);
    const { data: interactionByAgeData, isLoading: ageLoading } = useInteractionByAge(period);
    const { data: interactionByMonthData, isLoading: monthLoading } = useInteractionByMonth(period);
    const { data: interactionByGenderData, isLoading: genderLoading } = useInteractionByGender(period);
    const { data: interactionByFollowerStatusData, isLoading: followerStatusLoading } = useInteractionByFollowerStatus(period);
    const { data: interactionByRegionData, isLoading: regionLoading } =
        useInteractionByRegion({
            filter_type: 'country',
            ...period,
        });

    const isAnyLoading =
        isLoading ||
        ageLoading ||
        monthLoading ||
        genderLoading ||
        followerStatusLoading ||
        regionLoading;

    const containerWidth = Dimensions.get('window').width - 40;


    const chartBarData = interactionByMonthData?.months?.map(m => ({
        value: m.count,
        label: ((m as any).month_name ?? m.month ?? '').toString().slice(0, 3),
        frontColor: m.count > 0 ? '#FF3F5F' : '#6B7280',
        labelTextStyle: { color: '#9CA3AF', fontSize: 10 },
    }));

    const axisMaxValue = (() => {
        if (!chartBarData || chartBarData.length === 0) return 200;
        const maxCount = Math.max(...chartBarData.map((b: any) => b.value));
        const buckets = [50, 100, 150, 200];
        const found = buckets.find((b) => maxCount <= b);
        return found ?? 200;
    })();

    const handleDatePickerApply = (startDate: string, endDate: string) => {
        setCustomRange({ startDate, endDate });
        setIsDatePickerVisible(false);
    };

    const demographicConfig: Record<
        'age' | 'gender' | 'location',
        { data?: DemographicItem[]; loading: boolean }
    > = {
        age: {
            loading: ageLoading,
            data: interactionByAgeData?.age_ranges?.map((item, index) => ({
                key: `${index}`,
                label: item.age_range,
                percentage: item.percentage ?? 0,
            })),
        },

        gender: {
            loading: genderLoading,
            data: interactionByGenderData?.genders?.map((item) => ({
                key: item.gender,
                label: item.gender
                    ? item.gender[0].toUpperCase() + item.gender.slice(1)
                    : '',
                percentage: item.percentage ?? 0,
            })),
        },

        location: {
            loading: regionLoading,
            data: interactionByRegionData?.regions?.map((item, index) => ({
                key: `${index}`,
                label: item.region,
                percentage: item.percentage ?? 0,
            })),
        },
    };

    const activeDemographic = demographicConfig[demographicTab];


    return (
        <SafeAreaView className="flex-1 bg-[#131420] px-5 pt-[8px]" edges={['top', 'bottom', 'left', 'right']}>

            <InfluencerHeader
                headerText="Interactions"
                showCalenderIcon={true}
                onCalenderPress={() => {
                    setIsDatePickerVisible(true);
                }}
            />

            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>

                <View className="mt-6 mb-3">
                    <TextPrimary className="text-[#9CA3AF] text-lg">{customRange ? `${dayjs(customRange.startDate).format('D MMM YYYY')} - ${dayjs(customRange.endDate).format('D MMM YYYY')}` : (activeTab === 'this_year' ? 'This year' : activeTab === 'this_month' ? 'This month' : 'All')}</TextPrimary>
                </View>

                {isLoading ? (
                    <View style={styles.isSkelContainer}>
                        <View style={styles.skeletonSummaryContainer}>
                            <Skeleton width={Math.min(120, containerWidth - 40)} height={40} borderRadius={8} style={styles.skeletonSummaryNumber} />
                            <View style={styles.loadingContainer}>
                                <Skeleton width={100} height={14} borderRadius={6} style={{ marginRight: 12 }} />
                            </View>
                        </View>
                    </View>
                ) : (
                    <StatsSummary
                        total={data?.total_interactions}
                        change={growthRate.interactions?.growth_rate}
                        period={activeTab}
                        compareLabel={customRange ? 'vs. this period' : undefined}
                    />
                )}

                {monthLoading ? (
                    <View style={styles.monthlyChartContainer}>
                        <View style={styles.skeletonChartContainer}>
                            <Skeleton width={380} height={130} borderRadius={12} style={styles.skeletonChartBar} />
                        </View>
                    </View>
                ) : (
                    <InfluencerBarChart
                        barData={chartBarData}
                        activeTab={activeTab}
                        height={150}
                        maxValue={axisMaxValue}
                        barWidth={activeTab === 'this_month' ? 26 : 18}
                        spacing={8}
                        initialSpacing={14}
                        noOfSections={axisMaxValue / 50}
                        yAxisLabelPrefix=""
                    />
                )}

                <Divider marginBottom={20} />

                {followerStatusLoading ? (
                    <View className='mb-4'>
                        <View style={styles.skeletonDataBlock}>
                            <View style={styles.skeletonDataBlockRow}>
                                <Skeleton width={140} height={20} borderRadius={6} style={styles.skeletonDataBlockValue} />
                                <Skeleton width={50} height={20} borderRadius={6} style={styles.skeletonDataBlockValue} />
                            </View>
                            <View style={styles.skeletonDataBlockRow}>
                                <Skeleton width={containerWidth * 0.45} height={18} borderRadius={6} />
                                <Skeleton width={80} height={18} borderRadius={6} />
                            </View>
                        </View>
                    </View>
                ) : (
                    <DataBlock
                        labelOne="Followers"
                        labelTwo="Non-Followers"
                        labelOneValue={interactionByFollowerStatusData?.followers?.count ?? 0}
                        labelTwoValue={interactionByFollowerStatusData?.non_followers?.count ?? 0}
                    />
                )}

                <Divider marginBottom={20} />

                <View>
                    <TextPrimary className="text-white text-xl font-inter-bold mb-4">
                        By interaction
                    </TextPrimary>
                    {isLoading ? (
                        <View style={styles.skeletonProgressBarContainer}>
                            {[0, 1, 2].map((i) => (
                                <View key={i} className='mb-4'>
                                    <Skeleton width={120} height={16} borderRadius={8} style={styles.skeletonProgressBarLabel} />
                                    <Skeleton width={380} height={8} borderRadius={4} style={styles.skeletonProgressBarBar} />
                                </View>
                            ))}
                        </View>
                    ) : (
                        <>
                            <ProgressBar label="Likes" percentage={data?.likes ?? 0} color="#FF3F5F" />
                            <ProgressBar label="Comments" percentage={data?.comments ?? 0} color="#FF3F5F" />
                            <ProgressBar label="Reposts" percentage={data?.reposts ?? 0} color="#FF3F5F" />
                        </>
                    )}
                </View>

                <Divider marginBottom={24} marginTop={0} />

                <View className="mb-8">
                    <TextPrimary className="text-white text-xl font-inter-bold mb-6">
                        By demographic
                    </TextPrimary>

                    <View className="mb-4 pl-4">
                        <CustomFilterTabs
                            tabs={[
                                { value: 'age', label: 'Age' },
                                { value: 'gender', label: 'Gender' },
                                { value: 'location', label: 'Top Locations' }
                            ]}
                            activeTab={demographicTab}
                            onTabChange={(tab) => setDemographicTab(tab as 'age' | 'gender' | 'location')}
                        />
                    </View>

                    <View className="mt-4">
                        {activeDemographic?.loading ? (
                            <View style={styles.skeletonProgressBarContainer}>
                                {[0, 1, 2].map((i) => (
                                    <View key={i} style={{ marginBottom: 16 }}>
                                        <Skeleton width={100} height={16} borderRadius={8} style={styles.skeletonProgressBarLabel} />
                                        <Skeleton width={380} height={8} borderRadius={4} style={styles.skeletonProgressBarBar} />
                                    </View>
                                ))}
                            </View>
                        ) : (
                            activeDemographic?.data?.map((item) => (
                                <ProgressBar
                                    key={item.key}
                                    label={item.label}
                                    percentage={item.percentage ?? 0}
                                    color="#FF3F5F"
                                />
                            ))
                        )}
                    </View>

                </View>
                <DateRangePickerModal
                    visible={isDatePickerVisible}
                    onClose={() => setIsDatePickerVisible(false)}
                    onApply={handleDatePickerApply}
                    onReset={() => setCustomRange(null)}
                />

            </ScrollView>
        </SafeAreaView>
    );
};

export default InteractionsScreen;

const styles = StyleSheet.create({
    skeletonSummaryContainer: {
        backgroundColor: 'transparent',
        elevation: 0,
        shadowOpacity: 0,
        alignItems: 'center',
        borderRadius: 24,
        padding: 20,
        width: '100%',
    },
    isSkelContainer: {
        paddingHorizontal: 24,
        marginTop: 8,
        marginBottom: 8,
    },
    skeletonSummaryNumber: {
        marginBottom: 12,
    },
    loadingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 12
    },
    skeletonChartContainer: {
        backgroundColor: 'transparent',
        elevation: 0,
        shadowOpacity: 0,
        borderRadius: 24,
        marginBottom: 32,
        width: 200,
    },
    monthlyChartContainer: {
        paddingHorizontal: 8,
        marginBottom: 32,
    },
    skeletonChartBar: {
        marginBottom: 16,
    },
    skeletonDataBlock: {
        backgroundColor: 'transparent',
        elevation: 0,
        shadowOpacity: 0,
        borderRadius: 24,
        width: '100%',
    },
    skeletonDataBlockRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    skeletonDataBlockValue: {
        marginBottom: 12,
    },
    skeletonProgressBarContainer: {
        backgroundColor: 'transparent',
        elevation: 0,
        shadowOpacity: 0,
        borderRadius: 24,
        width: '100%',
        marginBottom: 12,
    },
    skeletonProgressBarLabel: {
        marginBottom: 8,
    },
    skeletonProgressBarBar: {},
});
