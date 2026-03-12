import React from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import Divider from 'components/influencer-dashboard/atoms/divider';
import InfluencerBarChart from 'components/influencer-dashboard/organisms/influencer-bar-chart';
import SearchBar from 'components/ui/search-bar';
import StarUserItem from '../../molecules/star-user-item';
import TextSecondary from 'components/typography/text-secondary';
interface StarsContentProps {
    type: 'my-stars' | 'received-stars';
    activeTab: string;
    stats: {
        total: number;
        change: string;
        isPositive: boolean;
    };
    barChartData: Array<{
        value: number;
        label: string;
        frontColor: string;
        labelTextStyle: {
            color: string;
            fontSize: number;
        };
    }>;
    data: Array<any>;
    searchQuery?: string;
    onPeriodChange: (period: string) => void;
    onSearchChange?: (text: string) => void;
    onUserPress: (userId: string) => void;
    getPeriod: () => string;
}

const StarsContent = React.memo<StarsContentProps>(({
    type,
    activeTab,
    stats,
    barChartData,
    data,
    searchQuery,
    onPeriodChange,
    onSearchChange,
    onUserPress,
    getPeriod,
}) => {
    const isMyStars = type === 'my-stars';

    const renderMyStarsItem = React.useCallback(
        ({ item }: { item: any }) => (
            <StarUserItem
                type="my-stars"
                user={item}
                onPress={onUserPress}
            />
        ),
        [onUserPress]
    );

    const renderReceivedStarItem = React.useCallback(
        ({ item }: { item: any }) => (
            <StarUserItem
                type="received-stars"
                star={item}
                onPress={onUserPress}
            />
        ),
        [onUserPress]
    );

    const renderReceivedDateGroup = React.useCallback(
        ({ item, index, lastIndex }: { item: any; index: number; lastIndex: number }) => (
            <View className="mb-6">
                <TextPrimary className="text-base mb-3">
                    {item.date}
                </TextPrimary>

                <FlatList
                    data={item.stars}
                    scrollEnabled={false}
                    keyExtractor={(star) => star.id}
                    renderItem={renderReceivedStarItem}
                />

                {index < lastIndex && <Divider marginTop={14} marginBottom={-4} />}
            </View>
        ),
        [renderReceivedStarItem]
    );

    return (
        <>
            <View className="flex-1 justify-center items-center mt-12 mb-12">
                <TextPrimary className="text-white text-xl font-bold ">
                    Coming Soon
                </TextPrimary>
            </View>

            {/* Todo */}
            {/*
            <View className="items-center mb-6 mt-2">
                <TextSecondary className="text-[#9CA3AF] text-sm font-inter-medium text-center leading-5 mb-2">
                    Total earned on your{'\n'}activity this {getPeriod()}
                </TextSecondary>
                <Text className="text-white text-4xl font-inter-bold">
                    ${stats.total.toLocaleString()}
                </Text>
            </View>

            <View className="mb-6">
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
            </View>
            */}

            {!isMyStars && onSearchChange && (
                <View className="mt-6 mb-6">
                    <SearchBar
                        value={searchQuery || ''}
                        handleValueChange={onSearchChange}
                    />
                </View>
            )}

            {isMyStars && (
                <View className="mt-2">
                    <TextPrimary className="text-lg mb-2">Starred users</TextPrimary>
                    <FlatList
                        data={data}
                        scrollEnabled={false}
                        keyExtractor={(item) => item.id}
                        renderItem={renderMyStarsItem}
                    />
                </View>
            )}

            {!isMyStars && (
                <FlatList
                    data={data}
                    scrollEnabled={false}
                    keyExtractor={(item) => item.date}
                    renderItem={({ item, index }) =>
                        renderReceivedDateGroup({ item, index, lastIndex: data.length - 1 })
                    }
                />
            )}
        </>
    );
});

StarsContent.displayName = 'StarsContent';

export default StarsContent;

const styles = StyleSheet.create({
    container: {
        marginTop: 8,
    },
});
