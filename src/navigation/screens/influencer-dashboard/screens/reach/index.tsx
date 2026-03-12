import React, { useState } from 'react';
import { ScrollView, View, Image, TouchableOpacity, Text, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import dayjs from 'dayjs';
import type { MyProfileStackScreenProps } from 'types/navigation';
import CustomFilterTabs from 'components/influencer-dashboard/molecules/custom-filter-tab';
import ProgressBar from 'components/influencer-dashboard/atoms/progress-bar';
import TextPrimary from 'components/typography/text-primary';
import StatsSummary from 'components/influencer-dashboard/molecules/stats-summary';
import DataBlock from 'components/influencer-dashboard/molecules/block-data';
import Divider from 'components/influencer-dashboard/atoms/divider';
import InfluencerHeader from 'components/influencer-dashboard/molecules/influencer-header';
import DateRangePickerModal from 'components/influencer-dashboard/molecules/date-picker-model';
import Skeleton from 'components/skeleton';
import { useProfileActivity, useReachByAgeGender, useReachByContentType, useReachByFollowerStatus, useReachByGender, useReachContents, useReachTotal } from 'services/influencer';
import usePeriod, { formatShareDate } from 'hooks/usePeriod';
import { isVideo } from 'lib/utils/is-video';
import Video from 'react-native-video';
import PlayIcon from 'assets/svgs/voice-play.svg';

const ReachScreen = ({ route }: MyProfileStackScreenProps<'ReachScreen'>) => {
    const incomingFilter = (route as any)?.params?.filter;
    const growthRate = (route.params as any)?.growthRate;
    const defaultTab = (incomingFilter as 'all_time' | 'this_month' | 'this_year') || 'this_month';
    const [activeTab, setActiveTab] = useState<'all_time' | 'this_month' | 'this_year'>(defaultTab);
    const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
    const [customRange, setCustomRange] = useState<{ startDate: string; endDate: string } | null>(null);
    const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female'>('all');
    const [showAllTopContent, setShowAllTopContent] = useState(false);

    const period = usePeriod(activeTab, customRange);

    const handleDatePickerApply = (startDate: string, endDate: string) => {
        setCustomRange({ startDate, endDate });
        setIsDatePickerVisible(false);
    };

    const { data, isLoading } = useReachTotal(period);
    const { data: contentData, isLoading: contentLoading } = useReachContents(period);
    const { data: reachGenderData, isLoading: genderLoading } = useReachByGender(period);
    const { data: reachByAgeGenderData, isLoading: reachByAgeGenderLoading } = useReachByAgeGender(period);
    const { data: contentTypeData, isLoading: contentTypeLoading } = useReachByContentType(period);
    const { data: reachByFollowerStatusData, isLoading: followerStatusLoading } = useReachByFollowerStatus(period);
    const { data: profileActivityData, isLoading: profileActivityLoading } = useProfileActivity();

    const isAnyLaoder = isLoading || contentLoading || genderLoading || reachByAgeGenderLoading || contentTypeLoading || followerStatusLoading || profileActivityLoading;
    const containerWidth = Dimensions.get('window').width - 40;

    const male = reachGenderData?.genders.find(g => g.gender === 'male')?.percentage ?? 0;
    const female = reachGenderData?.genders.find(g => g.gender === 'female')?.percentage ?? 0;

    const displayedTopContent = showAllTopContent
        ? contentData?.contents ?? []
        : contentData?.contents?.slice(0, 4) ?? [];

    const getGenderPercentage = (
        item: {
            all_genders_percentage: number;
            male_percentage: number;
            female_percentage: number;
        },
        genderFilter: 'all' | 'male' | 'female'
    ): number => {
        switch (genderFilter) {
            case 'male':
                return item.male_percentage ?? 0;
            case 'female':
                return item.female_percentage ?? 0;
            default:
                return item.all_genders_percentage ?? 0;
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-[#131420] px-5 py-[8px]">
            <InfluencerHeader headerText="Reach"
                showCalenderIcon={true}
                onCalenderPress={() => {
                    setIsDatePickerVisible(true);
                }}
            />
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>

                <View className="mt-6 mb-3">
                    <TextPrimary className="text-[#9CA3AF] text-lg">{customRange ? `${dayjs(customRange.startDate).format('D MMM YYYY')} - ${dayjs(customRange.endDate).format('D MMM YYYY')}` : (incomingFilter === 'this_year' ? 'This year' : incomingFilter === 'this_month' ? 'This month' : 'All')}</TextPrimary>
                </View>

                {isLoading ? (
                    <View >
                        <View style={styles.skeletonSummaryContainer}>
                            <Skeleton width={80} height={40} borderRadius={8} style={styles.skeletonSummaryNumber} />
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
                                <Skeleton width={160} height={14} borderRadius={6} style={{ marginRight: 12 }} />
                            </View>
                        </View>
                    </View>
                ) : (
                    <StatsSummary
                        total={data?.total_reach ?? 0}
                        change={growthRate.reach?.growth_rate ?? 0}
                        period={activeTab === 'this_month' ? 'month' : 'year'}
                        compareLabel={customRange ? 'vs. this period' : undefined}
                    />
                )}

                <Divider marginBottom={30} marginTop={18} />

                {followerStatusLoading ? (
                    <View>
                        <View style={styles.skeletonDataBlock}>
                            <View style={styles.skeletonDataBlockRow}>
                                <Skeleton width={140} height={20} borderRadius={6} style={{ marginBottom: 12 }} />
                                <Skeleton width={40} height={20} borderRadius={6} style={{ marginBottom: 12 }} />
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
                        labelOneValue={reachByFollowerStatusData?.followers?.count ?? 0}
                        labelTwoValue={reachByFollowerStatusData?.non_followers?.count ?? 0}
                    />
                )}

                <Divider marginBottom={30} />

                <View>
                    <TextPrimary className="text-white text-xl font-inter-bold mb-6">
                        By Content Type
                    </TextPrimary>

                    {contentTypeLoading ? (
                        <View style={styles.skeletonProgressBarContainer}>
                            {[0, 1, 2].map(i => (
                                <View key={i} style={{ marginBottom: 16 }}>
                                    <View style={styles.contentSkel}>
                                        <Skeleton width={containerWidth * 0.6} height={12} borderRadius={6} style={{ marginRight: 8 }} />
                                        <Skeleton width={40} height={12} borderRadius={6} />
                                    </View>
                                    <Skeleton width={380} height={10} borderRadius={6} />
                                </View>
                            ))}
                        </View>
                    ) : (
                        contentTypeData?.content_types.map((item, index) => (
                            <ProgressBar
                                key={index}
                                label={item.content_type.charAt(0).toUpperCase() + item.content_type.slice(1)}
                                percentage={item.percentage ?? 0}
                                color="#FF3F5F"
                            />
                        ))
                    )}

                </View>

                <View>
                    <View className="flex-row items-center justify-between mb-8">
                        <TextPrimary className="text-white text-xl font-inter-bold">
                            By Top Content
                        </TextPrimary>
                        <TouchableOpacity onPress={() => setShowAllTopContent((v) => !v)} activeOpacity={0.7}>
                            <TextPrimary className="text-gray-400 text-sm font-inter-medium">{showAllTopContent ? 'Show Less' : 'See All'}</TextPrimary>
                        </TouchableOpacity>
                    </View>
                    <View className="flex-row flex-wrap">
                        {contentLoading ? (
                            <View style={styles.skeletonTopContentContainer}>
                                <View style={styles.topSkel}>
                                    {[0, 1, 2, 3].map((_, index) => (
                                        <View key={index} style={[styles.skeletonTopContentItem, { marginRight: index % 4 === 3 ? 0 : '2.66%' }]}>
                                            <Skeleton width={86} height={160} borderRadius={12} />
                                        </View>
                                    ))}
                                </View>
                            </View>
                        ) : (
                            displayedTopContent.map((content, index) => {
                                const video = isVideo(content?.content_url);

                                return (
                                    <View
                                        key={content.content_uuid}
                                        className="w-[23%] mb-2"
                                        style={{ marginRight: index % 4 === 3 ? 0 : '2.66%' }}
                                    >
                                        <View className="relative rounded-xl overflow-hidden">
                                            {video ? (
                                                <Video
                                                    source={{ uri: content.content_url }}
                                                    style={{ width: '100%', height: 160 }}
                                                    resizeMode="cover"
                                                    muted={true}
                                                    paused={false}
                                                    repeat={true}
                                                />
                                            ) : (
                                                <Image
                                                    source={{ uri: content.content_url }}
                                                    className="w-full h-[160px] rounded-xl"
                                                    resizeMode="cover"
                                                />
                                            )}

                                            {video && (
                                                <View className="absolute inset-0 items-center justify-center">
                                                    <View>
                                                        <PlayIcon width={24} height={24} />
                                                    </View>
                                                </View>
                                            )}

                                            <View className="absolute bottom-2 right-5 left-5 bg-white rounded-full px-2 py-1 flex-row items-center justify-center">
                                                <Text className="text-black text-xs font-inter-semibold">
                                                    {content.view_count ?? 0}
                                                </Text>
                                            </View>
                                        </View>

                                        <TextPrimary className="text-gray-400 text-xs font-inter-medium mt-2 text-center">
                                            {formatShareDate(content.share_date) ?? ''}
                                        </TextPrimary>
                                    </View>
                                );
                            })
                        )}
                    </View>
                </View>

                <Divider marginBottom={30} />

                <View>
                    <TextPrimary className="text-white text-xl font-inter-bold mb-4">Gender</TextPrimary>
                    {genderLoading ? (
                        <View style={styles.skeletonProgressBarContainer}>
                            <View className='flex-row items-center justify-between'>
                                <Skeleton width={50} height={12} borderRadius={6} style={styles.skeletonProgressBarLabel} />
                                <Skeleton width={30} height={12} borderRadius={6} style={styles.skeletonProgressBarLabel} />
                            </View>
                            <Skeleton width={400} height={12} borderRadius={6} style={styles.skeletonProgressBarLabel} />
                            <View className='flex-row items-center justify-between'>
                                <Skeleton width={50} height={12} borderRadius={6} style={styles.skeletonProgressBarLabel} />
                                <Skeleton width={30} height={12} borderRadius={6} style={styles.skeletonProgressBarLabel} />
                            </View>
                            <Skeleton width={400} height={12} borderRadius={6} />
                        </View>
                    ) : (
                        <>
                            <ProgressBar label="Female" percentage={female} color="#FF3F5F" />
                            <ProgressBar label="Male" percentage={male} color="#FF3F5F" />
                        </>
                    )}
                </View>

                <Divider marginBottom={30} />

                <View>
                    <TextPrimary className="text-white text-xl font-inter-bold mb-8">
                        Age range
                    </TextPrimary>

                    <View className="mb-8 pl-4">
                        <CustomFilterTabs
                            tabs={[
                                { value: 'all', label: 'All' },
                                { value: 'male', label: 'Men' },
                                { value: 'female', label: 'Women' },
                            ]}
                            activeTab={genderFilter}
                            onTabChange={(tab) => setGenderFilter(tab as 'all' | 'male' | 'female')}
                        />
                    </View>

                    {reachByAgeGenderLoading ? (
                        <View style={styles.skeletonProgressBarContainer}>
                            {[0, 1, 2].map(i => (
                                <View key={i} style={{ marginBottom: 16 }}>
                                    <View style={styles.contentSkel}>
                                        <Skeleton width={containerWidth * 0.6} height={12} borderRadius={6} style={{ marginRight: 8 }} />
                                        <Skeleton width={48} height={12} borderRadius={6} />
                                    </View>
                                    <Skeleton width={400} height={10} borderRadius={6} />
                                </View>
                            ))}
                        </View>
                    ) : (
                        reachByAgeGenderData?.age_ranges.map((item, index) => (
                            <ProgressBar
                                key={index}
                                label={item.age_range}
                                percentage={getGenderPercentage(item, genderFilter)}
                                color="#FF3F5F"
                            />
                        ))
                    )}
                </View>

                <Divider marginBottom={30} />

                <View>
                    <TextPrimary className="text-white text-xl font-inter-bold mb-8">Profile activity</TextPrimary>

                    {profileActivityLoading ? (
                        <View style={styles.skeletonDataBlock}>
                            <View style={{ marginBottom: 16 }}>
                                <View style={styles.skeletonDataBlockRow}>
                                    <Skeleton width={140} height={18} borderRadius={6} />
                                    <Skeleton width={80} height={18} borderRadius={6} />
                                </View>
                                <Skeleton width={80} height={12} borderRadius={6} style={{ alignSelf: 'flex-end' }} />
                            </View>

                            <View>
                                <View style={styles.skeletonDataBlockRow}>
                                    <Skeleton width={200} height={18} borderRadius={6} />
                                    <Skeleton width={80} height={18} borderRadius={6} />
                                </View>
                                <Skeleton width={80} height={12} borderRadius={6} style={{ alignSelf: 'flex-end' }} />
                            </View>
                        </View>
                    ) : (
                        <>
                            <View className="mb-4">
                                <View className="flex-row justify-between items-center mb-2">
                                    <TextPrimary className="text-gray-400 text-base font-inter-medium">Profile visits</TextPrimary>
                                    <TextPrimary className="text-white text-base font-inter-semibold">
                                        {profileActivityData?.profileVisits?.count ?? 0}
                                    </TextPrimary>
                                </View>
                                <TextPrimary className="text-gray-400 text-sm font-inter-regular text-right">
                                    {profileActivityData?.profileVisits?.percent ?? 0}%
                                </TextPrimary>
                            </View>

                            <View>
                                <View className="flex-row justify-between items-center mb-2">
                                    <TextPrimary className="text-gray-400 text-base font-inter-medium">External link taps</TextPrimary>
                                    <TextPrimary className="text-white text-base font-inter-semibold">
                                        {profileActivityData?.externalLinkTaps?.count ?? 0}
                                    </TextPrimary>
                                </View>
                                <TextPrimary className="text-gray-400 text-sm font-inter-regular text-right">
                                    {profileActivityData?.externalLinkTaps?.percent ?? 0}%
                                </TextPrimary>
                            </View>
                        </>
                    )}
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

export default ReachScreen;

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
    skeletonSummaryNumber: {
        marginBottom: 12,
    },
    skeletonSummaryLabel: {},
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
    skeletonProgressBarContainer: {
        backgroundColor: 'transparent',
        elevation: 0,
        shadowOpacity: 0,
        borderRadius: 24,
        width: '100%',
        marginBottom: 12,
    },
    contentSkel: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        justifyContent: 'space-between',
    },
    skeletonProgressBarLabel: {
        marginBottom: 8,
    },
    skeletonProgressBarBar: {},
    skeletonTopContentContainer: {
        backgroundColor: 'transparent',
        elevation: 0,
        shadowOpacity: 0,
        borderRadius: 24,
        width: '100%',
        marginBottom: 16,
    },
    topSkel: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    skeletonTopContentItem: {
        marginRight: '2.66%',
        marginBottom: 8,
        width: '23%',
        paddingHorizontal: 4,
    },
    skeletonTopContentBar: {
        marginTop: 8,
    },
});
