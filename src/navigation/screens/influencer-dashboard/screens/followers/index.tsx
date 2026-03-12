import React, { useState } from 'react';
import dayjs from 'dayjs';
import { ScrollView, View, TouchableOpacity, Dimensions, StyleSheet } from 'react-native';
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
import BackArrowIcon from 'assets/svgs/backArrowIcon.svg';
import ForwardArrowIcon from 'assets/svgs/ForwardArrowIcon.svg';
import {
  useFollowersByAge,
  useFollowersByGender,
  useFollowersByGrowth,
  useFollowersByAgeGender,
  useFollowersByRegion,
  useFollowersActivity
} from 'services/influencer';
import Skeleton from 'components/skeleton';
import DateRangePickerModal from 'components/influencer-dashboard/molecules/date-picker-model';
import usePeriod from 'hooks/usePeriod';

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const FollowersScreen = ({ route }: MyProfileStackScreenProps<'FollowersScreen'>) => {
  const incomingFilter = (route as any)?.params?.filter;
  const growthRate = (route.params as any)?.growthRate;

  // === STATE ===
  const [activeTab, setActiveTab] = useState<'all_time' | 'this_year' | 'this_month'>(incomingFilter || 'all_time');
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female'>('all');
  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
  const [customRange, setCustomRange] = useState<{ startDate: string; endDate: string } | null>(null);
  const [locationFilter, setLocationFilter] = useState<'cities' | 'countries'>('cities');
  const [activeTimeTab, setActiveTimeTab] = useState<'hours' | 'days'>('hours');
  const [selectedDayIndex, setSelectedDayIndex] = useState(1);

  const period = usePeriod(activeTab, customRange);
  const locationRegionFilter = locationFilter === 'cities' ? 'city' : 'country';
  const currentDay = daysOfWeek[selectedDayIndex];

  const { data: growthData, isLoading: growthLoading } = useFollowersByGrowth(period);
  const { data: followersByAgeData, isLoading: ageLoading } = useFollowersByAge(period);
  const { data: followersByGenderData, isLoading: genderLoading } = useFollowersByGender(period);
  const { data: followersByAgeGenderData, isLoading: ageGenderLoading } = useFollowersByAgeGender(period);
  const { data: followersByRegionData, isLoading: regionLoading } = useFollowersByRegion({ filter_type: locationRegionFilter, ...period });
  const { data: followersActivityData, isLoading: activityLoading } = useFollowersActivity({ view: activeTimeTab, day: daysOfWeek[selectedDayIndex].toLowerCase(), ...period });

  const isAnyLoading = growthLoading || ageLoading || genderLoading || ageGenderLoading || regionLoading || activityLoading;

  const handlePreviousDay = () => setSelectedDayIndex(prev => (prev === 0 ? daysOfWeek.length - 1 : prev - 1));
  const handleNextDay = () => setSelectedDayIndex(prev => (prev === daysOfWeek.length - 1 ? 0 : prev + 1));

  const handleDatePickerApply = (startDate: string, endDate: string) => {
    setCustomRange({ startDate, endDate });
    setIsDatePickerVisible(false);
  };

  const getGenderPercentage = (item: any) => {
    switch (genderFilter) {
      case 'male': return item.male_percentage ?? 0;
      case 'female': return item.female_percentage ?? 0;
      default: return item.all_genders_percentage ?? 0;
    }
  };

  const mapActivityToChartData = (data?: any[]) => data?.map(item => ({
    value: item.percent,
    label: item.label,
    frontColor: '#FF3F5F',
    labelTextStyle: { color: '#9CA3AF', fontSize: 9 }
  })) ?? [];

  const chartData = mapActivityToChartData(followersActivityData?.data);
  const containerWidth = Dimensions.get('window').width - 40;
  const renderGenderSection = () => (
    <View>
      <TextPrimary className="text-white text-xl font-inter-bold mb-4">
        Gender
      </TextPrimary>
      {['female', 'male'].map(g => {
        const percentage = followersByGenderData?.genders?.find((x: any) => x.gender === g)?.percentage ?? 0;
        return <ProgressBar key={g} label={g.charAt(0).toUpperCase() + g.slice(1)} percentage={percentage} color="#FF3F5F" />;
      })}
    </View>
  );

  const renderAgeSection = () => (
    <View className="mb-8">
      <View className="mt-4">
        {followersByAgeGenderData?.age_ranges?.map((item, index) => (
          <ProgressBar key={index} label={item.age_range} percentage={getGenderPercentage(item)} color="#FF3F5F" />
        ))}
      </View>
    </View>
  );

  const renderLocationSection = () => (
    <View className="mb-8">
      <View className="mt-4">
        {followersByRegionData?.regions?.map((item, index) => (
          <ProgressBar key={index} label={item.region} percentage={item.percentage} color="#FF3F5F" />
        ))}
      </View>
    </View>
  );

  const renderActivitySection = () => (
    <View>
      {activeTimeTab === 'hours' && (
        <View className="flex-row items-center justify-center mb-6">
          <TouchableOpacity onPress={handlePreviousDay} className="p-2">
            <BackArrowIcon width={20} height={20} />
          </TouchableOpacity>
          <TextPrimary className="text-white text-base font-inter-medium mx-8 min-w-[100px] text-center">
            {currentDay}
          </TextPrimary>
          <TouchableOpacity onPress={handleNextDay} className="p-2">
            <ForwardArrowIcon width={30} height={30} />
          </TouchableOpacity>
        </View>
      )}
      <View className="mt-8 mb-4">
        <InfluencerBarChart
          key={`${activeTimeTab}-${selectedDayIndex}`}
          barData={chartData}
          activeTab={activeTab}
          height={160}
          maxValue={100}
          frontColor="#FF3F5F"
          noOfSections={3}
          yAxisLabelPrefix=""
          barWidth={activeTimeTab === 'hours' ? 24 : 27}
          spacing={activeTimeTab === 'hours' ? 16 : 18}
          initialSpacing={20}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-[#131420] px-5 py-[8px]">

      <InfluencerHeader
        headerText="Followers"
        showCalenderIcon
        onCalenderPress={() => setIsDatePickerVisible(true)}
      />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="mt-6 mb-3">
          <TextPrimary className="text-[#9CA3AF] text-lg">
            {customRange
              ? `${dayjs(customRange.startDate).format('D MMM YYYY')} - ${dayjs(customRange.endDate).format('D MMM YYYY')}`
              : (incomingFilter === 'this_year' ? 'This year' : incomingFilter === 'this_month' ? 'This month' : 'All')}
          </TextPrimary>
        </View>

        {!growthLoading ? (
          <View style={styles.growthLoading}>
            <View style={styles.skeletonSummaryContainer}>
              <Skeleton width={120} height={40} borderRadius={12} style={styles.skeletonSummaryNumber} />
              <Skeleton width={100} height={18} borderRadius={8} style={styles.skeletonSummaryLabel} />
            </View>
          </View>
        ) : (
          <StatsSummary
            total={growthData?.[activeTab]?.count ?? 0}
            change={growthData?.[activeTab]?.growth_rate ?? 0}
            period={activeTab === 'this_month' ? 'this_month' : 'this_year'}
            compareLabel={customRange ? 'vs. this period' : undefined}
          />
        )}

        <Divider marginBottom={20} marginTop={20} />

        {growthLoading ? (
          <View>
            <View style={styles.skeletonDataBlock}>
              <Skeleton width={120} height={20} borderRadius={6} style={{ marginBottom: 10 }} />
              <View style={styles.skeletonDataBlockRow}>
                <Skeleton width={100} height={18} borderRadius={8} />
                <Skeleton width={40} height={18} borderRadius={8} />
              </View>
            </View>
          </View>
        ) : (
          <DataBlock
            title="Growth"
            labelOne="New followers"
            labelOneValue={growthData?.[activeTab]?.count ?? 0}
          />
        )}

        <Divider marginBottom={26} marginTop={22} />

        {genderLoading ? (
          <View>
            <View style={styles.skeletonProgressBarContainer}>
              {[0, 1].map(i => (
                <View key={i} style={{ marginBottom: 16 }}>
                  <Skeleton width={120} height={16} borderRadius={8} style={styles.skeletonProgressBarLabel} />
                  <Skeleton width={380} height={8} borderRadius={4} style={styles.skeletonProgressBarBar} />
                </View>
              ))}
            </View>
          </View>
        ) : (
          renderGenderSection()
        )}
        <Divider marginBottom={26} marginTop={0} />
        <TextPrimary className="text-white text-xl font-inter-bold mb-6">Age Range</TextPrimary>
        <View className="mb-4 pl-4">
          <CustomFilterTabs
            tabs={[{ value: 'all', label: 'All' }, { value: 'male', label: 'Men' }, { value: 'female', label: 'Women' }]}
            activeTab={genderFilter}
            onTabChange={tab => setGenderFilter(tab as 'all' | 'male' | 'female')}
          />
        </View>
        {(ageGenderLoading || ageLoading) ? (
          <View className='mb-8'>
            <View style={styles.skeletonProgressBarContainer}>
              {[0, 1, 2].map(i => (
                <View key={i} style={{ marginBottom: 16 }}>
                  <Skeleton width={120} height={16} borderRadius={8} style={styles.skeletonProgressBarLabel} />
                  <Skeleton width={380} height={8} borderRadius={4} style={styles.skeletonProgressBarBar} />
                </View>
              ))}
            </View>
          </View>
        ) : (
          renderAgeSection()
        )}
        <Divider marginBottom={26} marginTop={0} />

        <TextPrimary className="text-white text-xl font-inter-bold mb-6">Top Locations</TextPrimary>
        <View className="mb-4 pl-4">
          <CustomFilterTabs
            tabs={[{ value: 'cities', label: 'Cities' }, { value: 'countries', label: 'Countries' }]}
            activeTab={locationFilter}
            onTabChange={tab => setLocationFilter(tab as 'cities' | 'countries')}
          />
        </View>

        {regionLoading ? (
          <View className='mb-8'>
            <View style={styles.skeletonProgressBarContainer}>
              {[0, 1, 2].map(i => (
                <View key={i} style={{ marginBottom: 16 }}>
                  <Skeleton width={120} height={16} borderRadius={8} style={styles.skeletonProgressBarLabel} />
                  <Skeleton width={380} height={8} borderRadius={4} style={styles.skeletonProgressBarBar} />
                </View>
              ))}
            </View>
          </View>
        ) : (
          renderLocationSection()
        )}
        <Divider marginBottom={26} marginTop={0} />

        <TextPrimary className="text-white text-xl font-inter-bold mb-4">Most Active Times</TextPrimary>
        <View className="mb-6 mt-2 pl-4">
          <CustomFilterTabs
            tabs={[{ value: 'hours', label: 'Hours' }, { value: 'days', label: 'Days' }]}
            activeTab={activeTimeTab}
            onTabChange={tab => setActiveTimeTab(tab as 'hours' | 'days')}
          />
        </View>

        {activityLoading ? (
          <View>
            <View style={styles.skeletonActivityContainer}>
              <Skeleton width={160} height={22} borderRadius={6} style={styles.skeletonActivityLabel} />
              <View style={styles.skeletonActivityRow}>
                <Skeleton width={70} height={28} borderRadius={14} style={{ marginRight: 12 }} />
                <Skeleton width={70} height={28} borderRadius={14} />
              </View>
              <Skeleton width={380} height={120} borderRadius={12} style={styles.skeletonActivityBar} />
            </View>
          </View>
        ) : (
          renderActivitySection()
        )}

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

export default FollowersScreen;

const styles = StyleSheet.create({
  skeletonSummaryContainer: {
    backgroundColor: 'transparent',
    elevation: 0,
    shadowOpacity: 0,
    alignItems: 'center',
    borderRadius: 24,
    width: '100%',
  },
  growthLoading: {
    marginTop: 20,
    marginBottom: 20,
    alignItems: 'center',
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
    marginBottom: 10,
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
  skeletonActivityContainer: {
    backgroundColor: 'transparent',
    elevation: 0,
    shadowOpacity: 0,
    borderRadius: 24,
    width: '100%',
    marginBottom: 16,
  },
  skeletonActivityLabel: {
    marginBottom: 18,
  },
  skeletonActivityRow: {
    flexDirection: 'row',
    marginBottom: 18,
  },
  skeletonActivityBar: {},
});
