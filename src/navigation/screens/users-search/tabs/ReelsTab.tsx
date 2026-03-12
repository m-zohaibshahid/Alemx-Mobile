import React, { memo, useMemo, useCallback } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useSearchReels } from 'services/reels/get-search-reels';
import { ReelGridItem } from 'components/reels-grid';
import { useNavigation } from '@react-navigation/native';
import type { SearchParams } from 'types/services/search';

interface ReelsTabProps {
    searchParams: SearchParams;
    onRetry: () => void;
    error: string | null;
}

const ReelsTab: React.FC<ReelsTabProps> = ({ searchParams, onRetry, error }) => {
    const navigation = useNavigation();
    const {
        data: reelsDataResponse,
        isLoading,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage
    } = useSearchReels(searchParams, true);

    const reels = useMemo(() => {
        return reelsDataResponse?.pages.flatMap(page => page.data || []) || [];
    }, [reelsDataResponse]);

    const handleReelPress = useCallback((reelId: string) => {
        navigation.navigate('BottomTabs', {
            screen: 'ReelsStack',
            params: {
                screen: 'ReelView',
                params: { reelId }
            }
        } as any);
    }, [navigation]);

    const renderItem = useCallback(({ item }: { item: any }) => (
        // ✅ Pass style directly to avoid double margin (ReelGridItem has margin:8 built in)
        <ReelGridItem
            item={item}
            onReelPress={handleReelPress}
            style={{ margin: 5 }}
        />
    ), [handleReelPress]);

    const handleEndReached = useCallback(() => {
        if (hasNextPage && !isFetchingNextPage) fetchNextPage();
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    const ListFooter = useCallback(() => (
        isFetchingNextPage ? (
            <View className="py-4">
                <ActivityIndicator color="#6366f1" />
            </View>
        ) : <View className="h-20" />
    ), [isFetchingNextPage]);

    if (isLoading && reels.length === 0) {
        return <ActivityIndicator size="large" color="#6366f1" className="mt-10" />;
    }

    if (error && reels.length === 0) {
        return (
            <View className='flex-1 justify-center items-center px-4 mt-10'>
                <Text className='font-inter font-normal text-base text-gray-5 text-center mb-4'>
                    {error}
                </Text>
                <TouchableOpacity
                    className='px-6 py-3 bg-blue-8 rounded-lg'
                    onPress={onRetry}
                    activeOpacity={0.7}>
                    <Text className='font-inter font-medium text-sm text-white'>Try Again</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (searchParams.searchText && reels.length === 0 && !isLoading) {
        return (
            <View className='flex-1 justify-center items-center px-4 mt-10'>
                <Text className='font-inter font-normal text-base text-gray-5 text-center mb-2'>
                    No results found for "{searchParams.searchText}"
                </Text>
                <Text className='font-inter font-normal text-sm text-gray-5 text-center'>
                    Try filtering or using different keywords
                </Text>
            </View>
        );
    }

    return (
        <FlashList<any>
            data={reels}
            numColumns={2}
            // @ts-ignore
            estimatedItemSize={300}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            contentContainerStyle={{ paddingHorizontal: 10 }}
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.5}
            ListFooterComponent={ListFooter}
            removeClippedSubviews={true}
        />
    );
};

export default ReelsTab;
