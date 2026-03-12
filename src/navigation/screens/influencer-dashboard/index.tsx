import React, { useState } from 'react';
import { View, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';
import FilterTabs from 'components/influencer-dashboard/molecules/filter-tabs';
import StatsGrid from 'components/influencer-dashboard/organisms/stats-grid';
import InfluencerHeader from 'components/influencer-dashboard/molecules/influencer-header';
import { useInfluencerMyDashboard } from 'services/influencer';
import Loader from 'components/influencer-dashboard/atoms/influencer-loader';
import Skeleton from 'components/skeleton';

const InfluencerDashboard: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'InfluencerDashboard'>['navigation']>();
  const [activeTab, setActiveTab] = useState<'all_time' | 'this_month' | 'this_year'>('all_time');
  const { data, isLoading } = useInfluencerMyDashboard({ timeframe: activeTab });
  const containerWidth = Dimensions.get('window').width - 40;
  const columnGap = 16;
  const cardWidth = (containerWidth - columnGap) / 2;
  const cardInnerWidth = cardWidth - 40; 

  const handleStatPress = (statType: string) => {
    const params = {
      filter: activeTab,
      growthRate: data,
    } as const;

    const navAny = navigation as any;

    switch (statType) {
      case 'earnings':
        navAny.navigate('CommingSoonScreen');
        // TODO:
        // navAny.navigate('InfluencerEarningScreen', params);
        break;
      case 'content':
        navAny.navigate('InfluencerContentShared', params);
        break;
      case 'interactions':
        navAny.navigate('InteractionsScreen', params);
        break;
      case 'followers':
        navAny.navigate('FollowersScreen', params);
        break;
      case 'reach':
        navAny.navigate('ReachScreen', params);
        break;
      case 'stars':
        navAny.navigate('MyStarsScreen');
        break;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#131420] px-4" edges={['top', 'bottom', 'left', 'right']}>
      <View className="mt-2">
        <InfluencerHeader headerText="Analytics" showBorder={false} />
      </View>

      <View className="mt-6 flex-1">
        <FilterTabs activeTab={activeTab} onTabChange={setActiveTab} />

        {isLoading ? (
          <View className="mt-4">
            {[0, 1, 2].map((row) => (
              <View key={row} className="flex-row gap-4 mb-4">
                {[0, 1].map((col) => (
                  <View key={col} className="flex-1 bg-[#181A2A] rounded-3xl p-5 my-2 min-h-[140px]">
                    <Skeleton width={Math.round(cardInnerWidth * 0.5)} height={12} borderRadius={6} style={{ marginBottom: 12 }} />
                    <Skeleton width={Math.round(cardInnerWidth * 0.6)} height={28} borderRadius={6} style={{ marginBottom: 8 }} />
                    <Skeleton width={Math.round(cardInnerWidth * 0.2)} height={14} borderRadius={6} />
                  </View>
                ))}
              </View>
            ))}
          </View>
        ) : (
          <StatsGrid activeTab={activeTab} onStatPress={handleStatPress} data={data} />
        )}
      </View>

    </SafeAreaView>
  );
};

export default InfluencerDashboard;
