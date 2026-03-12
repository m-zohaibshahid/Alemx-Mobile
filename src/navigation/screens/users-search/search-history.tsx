import React, { useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useSearchHistory, useClearSearchHistory, useRemoveSearchHistoryItem } from 'services/search/use-search-history';
import { useSearchAll } from 'services/search/use-search-all';
import { ReelGridItem } from 'components/reels-grid';
import { useNavigation } from '@react-navigation/native';
import HistoryIcon from 'assets/svgs/history-icon.svg';
import CloseIcon from 'assets/svgs/close.svg';
import type { ReelsData } from 'types/services/reels';

interface SearchHistoryProps {
    searchType: string;
    onSelectQuery: (query: string) => void;
}

const SearchHistory: React.FC<SearchHistoryProps> = ({ searchType, onSelectQuery }) => {
    const navigation = useNavigation();
    const { data: historyData, isLoading: isHistoryLoading } = useSearchHistory(searchType);
    const { data: recommendationData, isLoading: isRecommendationLoading } = useSearchAll({ searchText: '' }, true);

    const clearHistoryMutation = useClearSearchHistory();
    const removeHistoryItemMutation = useRemoveSearchHistoryItem();

    const history = historyData?.history || [];

    const recommendations = useMemo(() => {
        const results = recommendationData?.pages?.flatMap(page => page.results) || [];
        return results
            .filter(res => res.type === 'reel')
            .map(res => res.data as ReelsData);
    }, [recommendationData]);

    const handleReelPress = useCallback((reelId: string) => {
        navigation.navigate('BottomTabs', {
            screen: 'ReelsStack',
            params: {
                screen: 'ReelView',
                params: { reelId }
            }
        } as any);
    }, [navigation]);

    if (isHistoryLoading && history.length === 0) {
        return (
            <View className="flex-1 justify-center items-center py-10">
                <ActivityIndicator color="#6366f1" />
            </View>
        );
    }

    return (
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {/* Recent Searches Section */}
            {history.length > 0 && (
                <View className="px-4 mt-2">
                    <View className="flex-row justify-between items-center mb-4">
                        <Text className="text-white font-inter font-semibold text-lg">Recent searches</Text>
                        <TouchableOpacity onPress={() => clearHistoryMutation.mutate(searchType)}>
                            <Text className="text-gray-5 font-inter font-medium text-sm">Clear All</Text>
                        </TouchableOpacity>
                    </View>

                    <View>
                        {history.map((item, index) => (
                            <View key={`${item.query}-${index}`} className="flex-row items-center py-3">
                                <TouchableOpacity
                                    className="flex-1 flex-row items-center"
                                    onPress={() => onSelectQuery(item.query)}
                                >
                                    <HistoryIcon width={20} height={20} color="#9CA3AF" />
                                    <Text className="text-white font-inter text-base ml-3">{item.query}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => removeHistoryItemMutation.mutate({ query: item.query, searchType })}
                                    className="p-1"
                                >
                                    <CloseIcon width={16} height={16} color="#9CA3AF" />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                </View>
            )}

            {/* Recommendations Section */}
            {recommendations.length > 0 && (
                <View className="mt-6 mb-10">
                    <Text className="text-white font-inter font-semibold text-lg px-4 mb-4">Recommendations</Text>
                    <View className="flex-row flex-wrap px-2">
                        {recommendations.map((reel) => (
                            <View key={reel.id} style={{ width: '50%' }}>
                                <ReelGridItem
                                    item={reel}
                                    onReelPress={handleReelPress}
                                />
                            </View>
                        ))}
                    </View>
                </View>
            )}

            {isRecommendationLoading && recommendations.length === 0 && (
                <View className="py-10 items-center">
                    <ActivityIndicator color="#6366f1" />
                </View>
            )}
        </ScrollView>
    );
};

export default SearchHistory;
