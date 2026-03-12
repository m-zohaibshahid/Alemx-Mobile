import StatsSummary from "components/influencer-dashboard/molecules/stats-summary";
import TextPrimary from "components/typography/text-primary";
import { useRef, useState } from "react";
import dayjs from 'dayjs';
import { FlatList, View, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { MyProfileStackScreenProps } from 'types/navigation';
import type { ReachType } from 'services/influencer/types';
import { statsDataAll } from "../influencer-earnings";
import Divider from "components/influencer-dashboard/atoms/divider";
import SortIcon from "assets/svgs/sort.svg"
import IconButton from "components/icon-button";
import ContentSharedListItem from "components/influencer-dashboard/molecules/content-share-item";
import CustomBottomSheet from "components/influencer-dashboard/organisms/sort-modal";
import { useNavigation } from "@react-navigation/native";
import InfluencerHeader from "components/influencer-dashboard/molecules/influencer-header";
import DateRangePickerModal from "components/influencer-dashboard/molecules/date-picker-model";
import { useContentShared } from "services/influencer";
import usePeriod from "hooks/usePeriod";
import Loader from "components/influencer-dashboard/atoms/influencer-loader";
import Skeleton from "components/skeleton";

export interface ViwerItem {
    id?: number | string;
    image?: any | string;
    views?: number | string;
}

type SortOrder = 'highest' | 'lowest';

function InfluencerContentShared({ route }: MyProfileStackScreenProps<'InfluencerContentShared'>) {
    const navigation = useNavigation<any>();
    const incomingFilter = (route as any)?.params?.filter;
    const growthRate = (route.params as any)?.growthRate;
    const defaultTab = (incomingFilter as 'all_time' | 'this_month' | 'this_year') || 'this_month';
    const [activeTab, setActiveTab] = useState<'all_time' | 'this_month' | 'this_year'>(defaultTab);
    const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
    const [customRange, setCustomRange] = useState<{ startDate: string; endDate: string } | null>(null);
    const [sortValue, setSortValue] = useState<SortOrder | null>('highest');
    const [matrixValue, setMatrixValue] = useState<ReachType | null>('view');
    const [currentData, setCurrentData] = useState({
        stats: statsDataAll
    });
    const period = usePeriod(activeTab, customRange);

    const {
        data,
        isLoading,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        refetch,
    } = useContentShared({
        sort_order: sortValue ?? "highest",
        metrics: matrixValue ?? "all",
        ...period,
    });

    const contents =
        data?.pages.flatMap(page => page.contents) ?? [];

    const containerWidth = Dimensions.get('window').width - 40;
    const cardSize = Math.floor((containerWidth - 24) / 3);

    const handleSortChange = (value: SortOrder) => {
        setSortValue(value);
    };

    const handleMatrixChange = (value: ReachType) => {
        setMatrixValue(value);
    };

    const bottomSheetRef = useRef<any>(null);

    const handleClose = () => {
        bottomSheetRef.current.close()
    }

    const handleAvatarPress = (item: ViwerItem, index: number) => {
        navigation.navigate('ContentSharedDetail', { item, contents, index });
    };

    const handleDatePickerApply = (startDate: string, endDate: string) => {
        setCustomRange({ startDate, endDate });
        setIsDatePickerVisible(false);
    };

    const renderHeader = () => {
        if (isLoading) {
            return (
                <View>
                    <View className="mt-6 mb-3">
                        <TextPrimary className="text-[#9CA3AF] text-lg">{customRange ? `${dayjs(customRange.startDate).format('D MMM YYYY')} - ${dayjs(customRange.endDate).format('D MMM YYYY')}` : (incomingFilter === 'this_year' ? 'This year' : incomingFilter === 'this_month' ? 'This month' : 'All')}</TextPrimary>
                    </View>

                    <View className="rounded-3xl items-center justify-center">
                        <Skeleton width={100} height={40} borderRadius={8} style={{marginBottom: 10}} />
                        <Skeleton width={180} height={20} borderRadius={8} />
                    </View>

                    <Divider marginTop={24} />

                    <View className="flex-row items-center justify-between mt-10 mb-10">
                        <Skeleton width={120} height={18} borderRadius={6} />
                        <IconButton onPress={() => bottomSheetRef.current.open()}>
                            <SortIcon />
                        </IconButton>
                    </View>
                </View>
            );
        }

        return (
            <View>

                <StatsSummary
                    total={growthRate.content_shared?.value}
                    change={growthRate.content_shared?.growth_rate}
                    isPositive={currentData.stats.isPositive}
                    period={currentData.stats.period}
                    compareLabel={customRange ? 'vs. this period' : undefined}
                />

                <Divider marginTop={24} />

                <View className="flex-row items-center justify-between mt-10 mb-10">
                    <TextPrimary className="text-[18px] font-[500]" >
                        By {matrixValue ? matrixValue : 'all'}
                    </TextPrimary>
                    <IconButton onPress={() => bottomSheetRef.current.open()}>
                        <SortIcon />
                    </IconButton>
                </View>
            </View>
        )
    }

    const renderFooter = () => {
        if (!isFetchingNextPage) return null;
        return <Loader size={12} />;
    };

    return (
        <SafeAreaView className="flex-1 bg-[#131420] px-5 py-[8px]">
            <InfluencerHeader
                headerText="Content shared"
                showCalenderIcon={true}
                onCalenderPress={() => {
                    setIsDatePickerVisible(true);
                }}
            />

            <FlatList
                data={isLoading ? Array.from({ length: 9 }) : contents}
                keyExtractor={(item: any, index) => item?.content_uuid ?? `skeleton-${index}`}
                numColumns={3}
                renderItem={({ item, index }) => {
                    if (isLoading) {
                        return (
                            <View style={{ width: cardSize, height: cardSize + 60, margin: 4 }}>
                                <Skeleton width={cardSize} height={cardSize + 60} borderRadius={12} />
                            </View>
                        );
                    }

                    return (
                        <ContentSharedListItem
                            data={item}
                            matrixValue={matrixValue}
                            onAvatarPress={() => handleAvatarPress(item, index)}
                        />
                    );
                }}
                ListHeaderComponent={renderHeader}
                showsVerticalScrollIndicator={false}
                onEndReached={() => {
                    if (!hasNextPage || isFetchingNextPage) return;
                    fetchNextPage();
                }}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter}
            />

            <CustomBottomSheet
                ref={bottomSheetRef}
                handleClose={handleClose}
                sortValue={sortValue}
                matrixValue={matrixValue ?? 'all'}
                onSortChange={handleSortChange}
                onMatrixChange={handleMatrixChange}
            />
            <DateRangePickerModal
                visible={isDatePickerVisible}
                onClose={() => setIsDatePickerVisible(false)}
                onApply={handleDatePickerApply}
                onReset={() => setCustomRange(null)}
            />
        </SafeAreaView>
    )
}

export default InfluencerContentShared;
