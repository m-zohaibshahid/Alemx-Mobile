import React, { memo, useMemo, useState, useRef, useCallback } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, ViewToken } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import useSearchPosts from 'services/posts/get-search-posts';
import ProfilePosts from 'components/profile-posts';
import { isVideo } from 'lib/utils/is-video';
import type { SearchParams } from 'types/services/search';
import type { PostData } from 'types/services/posts';

interface FeedTabProps {
    searchParams: SearchParams;
    activeTab: 'all' | 'posts' | 'videos';
    onRetry: () => void;
    error: string | null;
}

const FeedTab: React.FC<FeedTabProps> = ({ searchParams, activeTab, onRetry, error }) => {
    const [visiblePostIds, setVisiblePostIds] = useState<Set<number>>(new Set());

    const {
        data: postsDataResponse,
        isLoading,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        refetchSearchPosts
    } = useSearchPosts(searchParams, true);

    // 🚀 Memoize filtered posts to avoid re-calculating on every render
    const posts = useMemo(() => {
        if (!postsDataResponse?.pages) return [];

        const allPosts = postsDataResponse.pages.flatMap(page => {
            const postsData = (page as any)?.posts?.data || (page as any)?.data?.posts || (page as any)?.data || [];
            return Array.isArray(postsData) ? (postsData as PostData[]) : [];
        });

        if (activeTab === 'posts') {
            return allPosts.filter(post => !post.post_images?.some(img => isVideo(img?.images?.image_url || '')));
        }
        if (activeTab === 'videos') {
            return allPosts.filter(post => post.post_images?.some(img => isVideo(img?.images?.image_url || '')));
        }
        return allPosts;
    }, [postsDataResponse, activeTab]);

    const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
        setVisiblePostIds(new Set(viewableItems.map(item => item.item.id)));
    }).current;

    const viewabilityConfig = useRef({
        itemVisiblePercentThreshold: 50
    }).current;

    const dummyToggle = useCallback(() => { }, []);

    const renderItem = useCallback(({ item }: { item: PostData }) => (
        <View className='px-4'>
            <ProfilePosts
                item={item}
                refetchPosts={refetchSearchPosts}
                isFeed
                toggleFeedSavePost={dummyToggle}
                toggleFeedFollow={dummyToggle}
                toggleFeedLike={dummyToggle}
                toggleFeedComents={dummyToggle}
                isInView={visiblePostIds.has(item?.id)}
            />
        </View>
    ), [refetchSearchPosts, visiblePostIds, dummyToggle]);

    const handleEndReached = useCallback(() => {
        if (hasNextPage && !isFetchingNextPage) fetchNextPage();
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    const ListFooter = useCallback(() => (
        isFetchingNextPage ? <ActivityIndicator color="#6366f1" className="py-4" /> : <View className="h-20" />
    ), [isFetchingNextPage]);

    if (isLoading && posts.length === 0) {
        return <ActivityIndicator size="large" color="#6366f1" className="mt-10" />;
    }

    if (error && posts.length === 0) {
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

    if (searchParams.searchText && posts.length === 0 && !isLoading) {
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
        <FlashList<PostData>
            data={posts}
            // @ts-ignore
            estimatedItemSize={400}
            keyExtractor={item => item.id.toString()}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={viewabilityConfig}
            renderItem={renderItem}
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.5}
            ListFooterComponent={ListFooter}
            removeClippedSubviews={true}
        />
    );
};

export default FeedTab;
