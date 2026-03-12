import React, { useMemo, useCallback, memo, useState, useEffect } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import { useSearchAll } from 'services/search/use-search-all';
import { ReelGridItem } from 'components/reels-grid';
import SearchedUser from '../user';
import type { SearchParams } from 'types/services/search';
import type { PostData } from 'types/services/posts';
import type { ReelsData } from 'types/services/reels';
import type { SearchedUserType } from 'types/services/user';
import { useNavigation } from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { createThumbnail } from 'react-native-create-thumbnail';
import { isVideo } from 'lib/utils/is-video';

dayjs.extend(relativeTime);

interface AllTabProps {
    searchParams: SearchParams;
    onRetry: () => void;
    error: string | null;
    onShowAll: (tab: 'all' | 'reels' | 'posts' | 'people' | 'videos') => void;
}

// 🚀 Optimized Video Item Component
const VideoItem = memo(({ video, onPress }: { video: PostData; onPress: (id: number) => void }) => {
    const viewCount = video.view_count || 0;
    const formattedViews = useMemo(() => {
        if (viewCount >= 1000000) return `${(viewCount / 1000000).toFixed(1)}M views`;
        if (viewCount >= 1000) return `${(viewCount / 1000).toFixed(1)}K views`;
        return `${viewCount} views`;
    }, [viewCount]);

    // ✅ Get the raw URL from post_images
    const rawUrl = useMemo(() => {
        const url = video.post_images[0]?.images?.image_url;
        if (!url) return '';
        if (url.startsWith('http')) return url;
        const clean = url.startsWith('/') ? url.substring(1) : url;
        return `https://dpgpxxmt6druy.cloudfront.net/${clean}`;
    }, [video.post_images]);

    // ✅ Generate a thumbnail for video URLs since FastImage can't display video files
    const [thumbnailUri, setThumbnailUri] = useState<string | null>(null);

    useEffect(() => {
        if (!rawUrl) return;
        let cancelled = false;
        if (isVideo(rawUrl)) {
            // Extract first frame from video as a static image thumbnail
            createThumbnail({ url: rawUrl, timeStamp: 500 })
                .then(result => {
                    if (!cancelled) setThumbnailUri(result.path);
                })
                .catch(() => {
                    // Silently fail - the gray placeholder will show
                });
        } else {
            // Not a video - use the URL directly as an image
            setThumbnailUri(rawUrl);
        }
        return () => { cancelled = true; };
    }, [rawUrl]);

    return (
        <TouchableOpacity
            onPress={() => onPress(video.id)}
            style={{ width: 200, marginRight: 16 }}
            activeOpacity={0.8}
        >
            <View className="relative">
                <FastImage
                    source={thumbnailUri ? { uri: thumbnailUri, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable } : undefined}
                    className="w-full h-28 rounded-xl bg-gray-4"
                    resizeMode={FastImage.resizeMode.cover}
                />
                {!thumbnailUri && (
                    <View className="absolute inset-0 items-center justify-center rounded-xl">
                        <ActivityIndicator size="small" color="rgba(255,255,255,0.4)" />
                    </View>
                )}
                {(video as any).duration && (
                    <View className="absolute bottom-2 right-2 bg-black/60 px-1.5 py-0.5 rounded">
                        <Text className="text-white text-[10px] font-inter">{(video as any).duration}</Text>
                    </View>
                )}
            </View>
            <Text className="text-white font-inter font-medium text-sm mt-2" numberOfLines={2}>
                {video.caption}
            </Text>
            <View className="flex-row items-center mt-1">
                <Text className="text-gray-5 font-inter text-xs">{formattedViews}</Text>
                <Text className="text-gray-5 font-inter text-xs mx-1">•</Text>
                <Text className="text-gray-5 font-inter text-xs">{dayjs(video.created).fromNow()}</Text>
            </View>
        </TouchableOpacity>
    );
});

// 🚀 Optimized Post Item Component
const PostItem = memo(({ post }: { post: PostData }) => {
    // ✅ Normalize image URL to ensure CDN prefix for iOS compatibility
    const thumbnailUrl = useMemo(() => {
        const rawUrl = post.post_images[0]?.images?.image_url;
        if (!rawUrl) return undefined;
        if (rawUrl.startsWith('http')) return rawUrl;
        const clean = rawUrl.startsWith('/') ? rawUrl.substring(1) : rawUrl;
        return `https://dpgpxxmt6druy.cloudfront.net/${clean}`;
    }, [post.post_images]);

    return (
        <TouchableOpacity className="flex-row items-center mb-4" activeOpacity={0.7}>
            <FastImage
                source={thumbnailUrl ? { uri: thumbnailUrl, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable } : undefined}
                className="w-16 h-16 rounded-lg bg-gray-4"
                resizeMode={FastImage.resizeMode.cover}
            />
            <View className="ml-3 flex-1 justify-center">
                <Text className="text-white font-inter font-medium text-sm" numberOfLines={2}>
                    {post.caption}
                </Text>
                <View className="flex-row items-center mt-1">
                    <Text className="text-gray-5 font-inter text-xs">{post.profile_data.nickname}</Text>
                    <Text className="text-gray-5 font-inter text-xs mx-1">•</Text>
                    <Text className="text-gray-5 font-inter text-xs">{dayjs(post.created).format('MMMM D, HH:mm')}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
});

const AllTab: React.FC<AllTabProps> = ({ searchParams, onRetry, error, onShowAll }) => {
    const navigation = useNavigation();
    const {
        data: searchData,
        isLoading,
        isError,
    } = useSearchAll(searchParams, true);

    const results = useMemo(() => {
        return searchData?.pages?.flatMap(page => page.results) || [];
    }, [searchData]);

    const groupedResults = useMemo(() => {
        const reels: ReelsData[] = [];
        const posts: PostData[] = [];
        const users: SearchedUserType[] = [];
        const videos: PostData[] = [];

        results.forEach(res => {
            if (res.type === 'reel') reels.push(res.data as ReelsData);
            else if (res.type === 'user') users.push(res.data as SearchedUserType);
            else if (res.type === 'post_image') posts.push(res.data as PostData);
            else if (res.type === 'post_video') videos.push(res.data as PostData);
        });

        return {
            reels,
            posts: posts.slice(0, 3),
            users: users.slice(0, 3),
            videos
        };
    }, [results]);

    const handleReelPress = useCallback((reelId: string) => {
        navigation.navigate('BottomTabs', {
            screen: 'ReelsStack',
            params: {
                screen: 'ReelView',
                params: { reelId }
            }
        } as any);
    }, [navigation]);

    const handleVideoPress = useCallback((videoId: number) => {
        // Handle video press if needed
    }, []);

    const renderSectionHeader = useCallback((title: string, tab: any) => (
        <View className="flex-row justify-between items-center px-4 mt-6 mb-3">
            <Text className="text-white font-inter font-bold text-lg">{title}</Text>
            <TouchableOpacity onPress={() => onShowAll(tab)} activeOpacity={0.6}>
                <Text className="text-red-5 font-inter font-medium text-sm">Show All</Text>
            </TouchableOpacity>
        </View>
    ), [onShowAll]);

    if (isLoading && results.length === 0) {
        return (
            <View className="flex-1 justify-center items-center py-10">
                <ActivityIndicator color="#6366f1" size="large" />
            </View>
        );
    }

    if (error && results.length === 0) {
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

    return (
        <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            removeClippedSubviews={true}
        >
            {/* Reels Section */}
            {groupedResults.reels.length > 0 && (
                <View>
                    {renderSectionHeader('Reels', 'reels')}
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 4 }}
                        decelerationRate="fast"
                    >
                        {groupedResults.reels.map((reel) => (
                            // ✅ Pass width and zero margin directly to ReelGridItem to avoid double-gap
                            <ReelGridItem
                                key={reel.id}
                                item={reel}
                                onReelPress={handleReelPress}
                                width={140}
                                style={{ margin: 0, marginRight: 10 }}
                            />
                        ))}
                    </ScrollView>
                </View>
            )}

            {/* Posts Section */}
            {groupedResults.posts.length > 0 && (
                <View>
                    {renderSectionHeader('Posts', 'posts')}
                    <View className="px-4">
                        {groupedResults.posts.map((post) => (
                            <PostItem key={post.id} post={post} />
                        ))}
                    </View>
                </View>
            )}

            {/* People Section */}
            {groupedResults.users.length > 0 && (
                <View>
                    {renderSectionHeader('People', 'people')}
                    <View className="px-4">
                        {groupedResults.users.map((user) => (
                            <SearchedUser key={user.id} user={user} />
                        ))}
                    </View>
                </View>
            )}

            {/* Videos Section */}
            {groupedResults.videos.length > 0 && (
                <View className="mb-10">
                    {renderSectionHeader('Videos', 'videos')}
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: 16 }}
                        decelerationRate="fast"
                    >
                        {groupedResults.videos.map((video) => (
                            <VideoItem key={video.id} video={video} onPress={handleVideoPress} />
                        ))}
                    </ScrollView>
                </View>
            )}
        </ScrollView>
    );
};

export default AllTab;
