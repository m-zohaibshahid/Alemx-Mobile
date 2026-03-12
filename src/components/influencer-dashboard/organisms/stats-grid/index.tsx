import StatCard from 'components/influencer-dashboard/atoms/stat-card';
import React from 'react';
import { View } from 'react-native';
import { InfluencerDashboardResponse } from 'services/influencer/types';

interface StatsGridProps {
  activeTab: string;
  onStatPress?: (statType: string) => void;
  data?: InfluencerDashboardResponse | null;
}

const StatsGrid: React.FC<StatsGridProps> = ({ activeTab, onStatPress, data }) => {

  const formatCurrency = (value: number | undefined) => {
    if (value === undefined || value === null) return '$0';
    return `$${value.toLocaleString()}`;
  };

  const stats = [
    { key: 'earnings', title: 'Earnings', value: formatCurrency(data?.earnings?.value), growth: data?.earnings?.growth_rate },
    { key: 'interactions', title: 'Interactions', value: data?.interactions?.value, growth: data?.interactions?.growth_rate },
    { key: 'followers', title: 'Followers', value: data?.followers?.value, growth: data?.followers?.growth_rate },
    { key: 'reach', title: 'Reach', value: data?.reach?.value, growth: data?.reach?.growth_rate },
    { key: 'content', title: 'Content shared', value: data?.content_shared?.value, growth: data?.content_shared?.growth_rate },
    { key: 'stars', title: 'Stars', value: data?.stars?.value, growth: data?.stars?.growth_rate },
  ];

  const chunkedStats = [];

  for (let i = 0; i < stats.length; i += 2) {
    chunkedStats.push(stats.slice(i, i + 2));
  }

  return (
    <View className="mt-4">
      {chunkedStats.map((row, rowIndex) => (
        <View key={rowIndex} className="flex-row gap-4">
          {row.map(stat => (
            <StatCard
              key={stat.key}
              title={stat.title}
              value={stat.value || 0}
              percentage={`${stat.growth || 0}%`}
              onPress={() => onStatPress?.(stat.key)}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

export default StatsGrid;
