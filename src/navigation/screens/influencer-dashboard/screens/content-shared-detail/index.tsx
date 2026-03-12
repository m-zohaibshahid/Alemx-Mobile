import React from 'react';
import { useRoute, RouteProp } from "@react-navigation/native";
import { View, ScrollView, TouchableOpacity, Animated, FlatList, Dimensions } from "react-native";
import ContentSharedListItem from "components/influencer-dashboard/molecules/content-share-item";
import DataBlock from "components/influencer-dashboard/molecules/block-data";
import TextPrimary from "components/typography/text-primary";
import { SafeAreaView } from "react-native-safe-area-context";
import { MyProfileStackParamList } from "types/navigation";
import Divider from "components/influencer-dashboard/atoms/divider";
import InfluencerHeader from "components/influencer-dashboard/molecules/influencer-header";
import { useContentInsight } from "services/influencer";
import Loader from "components/influencer-dashboard/atoms/influencer-loader";
import Skeleton from 'components/skeleton';
import { ContentItem } from "services/influencer/types";

type ContentSharedDetailRouteProp = RouteProp<MyProfileStackParamList, 'ContentSharedDetail'>;

function ContentSharedDetail() {
    const route = useRoute<ContentSharedDetailRouteProp>();
    const { item, contents: contentsParam, index: incomingIndex } = (route.params as any) || {};

    const contents: any[] = contentsParam ?? [];
    const [currentIndex, setCurrentIndex] = React.useState<number>(incomingIndex ?? 0);

    const flatListRef = React.useRef<FlatList<any> | null>(null);
    const ITEM_LARGE_W = 140;
    const ITEM_LARGE_H = 240;
    const ITEM_SMALL_W = 110;
    const ITEM_SMALL_H = 180;
    const SPACING = 6;
    const ITEM_FULL = ITEM_LARGE_W + SPACING;

    const containerWidth = Dimensions.get('window').width - 40; 

    const displayItems = contents.length > 0 ? contents : (item ? [item] : []);

    const scrollX = React.useRef(new Animated.Value((incomingIndex ?? 0) * ITEM_FULL)).current;

    // Only scroll to initial index on mount
    React.useEffect(() => {
        if (flatListRef.current && incomingIndex) {
            flatListRef.current.scrollToOffset({ offset: incomingIndex * ITEM_FULL, animated: false });
        }
    }, []);

    const currentItem = contents.length > 0 ? contents[currentIndex] : item;

    const { data: mainData, isLoading: isLoading, error, refetch } = useContentInsight({
        content_type: currentItem?.content_type,
        content_uuid: currentItem?.content_uuid,
        date_range: 'all_time',
        force_refresh: false,
    }, { enabled: !!currentItem?.content_uuid });

    const contentItem: ContentItem = mainData?.content;

    const nextIndex = contents.length > 0 ? (currentIndex + 1) % contents.length : null;
    const nextItem = nextIndex !== null ? contents[nextIndex] : null;

    const { data: nextData, isLoading: isNextLoading } = useContentInsight({
        content_type: nextItem?.content_type,
        content_uuid: nextItem?.content_uuid,
        date_range: 'all_time',
        force_refresh: false,
    }, { enabled: !!nextItem?.content_uuid });

    return (
        <SafeAreaView className="flex-1 bg-[#131420]">

            <View className="px-5 pt-[8px]">
                <InfluencerHeader headerText="Insights" />
            </View>

            <ScrollView
                className="flex-1 px-5"
                showsVerticalScrollIndicator={false}
            >

                <Animated.FlatList
                    ref={flatListRef}
                    data={displayItems}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(d: any, i: number) => d?.content_uuid ?? `c-${i}`}
                    contentContainerStyle={{ paddingHorizontal: (Dimensions.get('window').width - ITEM_LARGE_W) / 2 - SPACING / 2 }}
                    snapToInterval={ITEM_FULL}
                    decelerationRate="fast"
                    onMomentumScrollEnd={({ nativeEvent }) => {
                        const newIndex = Math.round(nativeEvent.contentOffset.x / ITEM_FULL);
                        if (newIndex !== currentIndex) setCurrentIndex(newIndex);
                    }}
                    onScroll={Animated.event([
                        { nativeEvent: { contentOffset: { x: scrollX } } }
                    ], { useNativeDriver: true })}
                    renderItem={({ item: contentItemLocal, index }) => {
                        const inputRange = [(index - 1) * ITEM_FULL, index * ITEM_FULL, (index + 1) * ITEM_FULL];
                        const scale = scrollX.interpolate({ inputRange, outputRange: [0.86, 1, 0.86], extrapolate: 'clamp' });
                        const translateY = scrollX.interpolate({ inputRange, outputRange: [12, 0, 12], extrapolate: 'clamp' });
                        const isCenter = index === currentIndex;

                        return (
                            <View style={{ width: ITEM_FULL, alignItems: 'center' }}>
                                <Animated.View style={{ transform: [{ scale }, { translateY }] }}>
                                    <TouchableOpacity activeOpacity={0.9} onPress={() => setCurrentIndex(index)}>
                                        {isLoading && index === currentIndex ? (
                                            <Skeleton
                                                width={ITEM_LARGE_W}
                                                height={ITEM_LARGE_H}
                                                borderRadius={12}
                                            />
                                        ) : isLoading ? (
                                            <Skeleton width={ITEM_SMALL_W} height={ITEM_SMALL_H} borderRadius={10} />
                                        ) : (
                                            <ContentSharedListItem
                                                data={contentItemLocal}
                                                showDate={true}
                                                width={isCenter ? ITEM_LARGE_W : ITEM_SMALL_W}
                                                height={isCenter ? ITEM_LARGE_H : ITEM_SMALL_H}
                                                showImgBorder={true}
                                            />
                                        )}
                                    </TouchableOpacity>
                                </Animated.View>
                            </View>
                        );
                    }}
                />

                <View className="mt-6" />

                {isLoading ? (
                    <View>
                        <Skeleton width={140} height={22} borderRadius={6} style={{ marginBottom: 12 }} />
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Skeleton width={120} height={14} borderRadius={6} />
                            <View>
                                <Skeleton width={80} height={22} borderRadius={6} />
                                <Skeleton width={48} height={12} borderRadius={6} style={{ marginTop: 6 }} />
                            </View>
                        </View>
                    </View>
                ) : (
                    <DataBlock
                        title="Views"
                        labelOne="Followers"
                        labelOneValue={mainData?.views_by_follower_status?.followers_views | 0}
                        labelTwo="Non-followers"
                        labelTwoValue={mainData?.views_by_follower_status?.non_followers_views | 0}
                    />
                )}

                <Divider marginBottom={24} marginTop={18} />

                {isLoading ? (
                    <View style={{ marginTop: 10 }}>
                        <Skeleton width={140} height={22} borderRadius={6} style={{ marginBottom: 12 }} />
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Skeleton width={containerWidth} height={36} borderRadius={8} />
                        </View>
                    </View>
                ) : (
                    <DataBlock
                        title="Interactions"
                        labelOne="Likes"
                        labelOneValue={mainData?.like_count | 0}
                        labelTwo="Replies"
                        labelTwoValue={mainData?.comment_count | 0}
                        labelThree="Shares"
                        labelThreeValue={mainData?.share_count | 0}
                    />
                )}

                <Divider marginBottom={24} marginTop={-16} />

                {isLoading ? (
                    <View style={{ marginTop: 10 }}>
                        <Skeleton width={140} height={22} borderRadius={6} style={{ marginBottom: 12 }} />
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Skeleton width={120} height={20} borderRadius={6} />
                            <Skeleton width={120} height={20} borderRadius={6} />
                            <Skeleton width={120} height={20} borderRadius={6} />
                        </View>
                    </View>
                ) : (
                    <DataBlock
                        title="Navigation"
                        labelOne="Forward"
                        labelOneValue={mainData?.navigation?.forward | 0}
                        labelTwo="Next story"
                        labelTwoValue={mainData?.navigation?.nextStory | 0}
                        labelThree="Exited"
                        labelThreeValue={mainData?.navigation?.exited | 0}
                    />
                )}

                <TextPrimary className="text-white text-xl font-inter-bold mb-6">
                    Profile activity
                </TextPrimary>
                <View className="mb-6">
                    <View className="flex-row justify-between items-center mb-5">
                        <TextPrimary className="text-white text-base font-inter-regular">
                            Profile visits
                        </TextPrimary>
                        <View className="items-end">
                            <TextPrimary className="text-white text-lg font-inter-semibold">
                                {mainData?.profile_activity.profile_visits.toLocaleString() | 0}
                            </TextPrimary>
                            <TextPrimary className="text-white/50 text-[13px] font-inter-regular mt-0.5">
                                {mainData?.profile_activity?.profile_visits_percentage ?? 0}%
                            </TextPrimary>
                        </View>
                    </View>
                    <View className="flex-row justify-between items-center">
                        <TextPrimary className="text-white text-base font-inter-regular">
                            External link taps
                        </TextPrimary>
                        <View className="items-end">
                            <TextPrimary className="text-white text-lg font-inter-semibold">
                                {mainData?.profile_activity.external_link_taps.toLocaleString() | 0}
                            </TextPrimary>
                            <TextPrimary className="text-white/50 text-[13px] font-inter-regular mt-0.5">
                                {mainData?.profile_activity?.external_link_taps_percentage ?? 0}%
                            </TextPrimary>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

export default ContentSharedDetail;
