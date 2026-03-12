import dayjs from 'dayjs';
import isToday from 'dayjs/plugin/isToday';
import isYesterday from 'dayjs/plugin/isYesterday';

// Atomic Molecules
import StarRating from './StarRating';
import StarUserItem from './StarUserItem';

dayjs.extend(isToday);
dayjs.extend(isYesterday);


interface StarsTabContentProps {
    activeTab: 'my' | 'received';
    searchTerm: string;
    setSearchTerm: (val: string) => void;
    usedCount: number;
    availableCount: number;
    data: any[];
    myStarredUserIds: Set<string>;
    isLoading: boolean;
    onGiveStarPress: () => void;
    onItemActionPress: (event: any, item: any) => void;
    onStarPress: (userId: string) => void;
    onProfilePress: (userId: string) => void;
    onFilterPress?: () => void;
    selectedRange?: { startDate: string | null; endDate: string | null };
    onClearRange?: () => void;
}

import React, { useMemo } from 'react';
import { View, FlatList, TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import PlusIcon from 'assets/svgs/plus.svg';
import SearchBar from 'components/ui/search-bar';



const StarsTabContent = ({
    activeTab,
    searchTerm,
    setSearchTerm,
    usedCount,
    availableCount,
    data,
    myStarredUserIds,
    isLoading,
    onGiveStarPress,
    onItemActionPress,
    onStarPress,
    onProfilePress,
    selectedRange,
    onClearRange
}: StarsTabContentProps) => {

    const formattedRange = useMemo(() => {
        if (selectedRange?.startDate && selectedRange?.endDate) {
            return `${selectedRange.startDate} - ${selectedRange.endDate}`;
        }
        return '';
    }, [selectedRange]);

    const renderHeader = () => (
        <View>
            {activeTab === 'my' && (
                <View className="items-center py-10 border-b border-[#FFFFFF11]">
                    <StarRating availableCount={usedCount === 5 ? 0 : availableCount} />
                    <TextPrimary className="text-[#FFFFFF99] text-center mt-5 px-14 text-sm leading-5">
                        {usedCount < 5
                            ? `You can still mark ${availableCount} more users as starred. Choose wisely!`
                            : "You've already used all your stars. To reassign a star, remove it from another user"}
                    </TextPrimary>
                </View>
            )}

            {activeTab === 'received' && (
                <View className="px-5 mt-6 mb-2">
                    <SearchBar
                        value={searchTerm || formattedRange}
                        handleValueChange={setSearchTerm}
                        showCancelButton={(searchTerm || formattedRange).length > 0}
                        onCancel={() => {
                            if (searchTerm) {
                                setSearchTerm('');
                            } else if (formattedRange) {
                                onClearRange?.();
                            }
                        }}
                    />
                </View>
            )}

            {activeTab === 'my' && (
                <View className="flex-row items-center justify-between px-5 pt-8 pb-4">
                    <TextPrimary className="text-lg font-bold text-white">
                        Starred users
                    </TextPrimary>
                    <TouchableOpacity onPress={onGiveStarPress} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                        <PlusIcon width={18} height={18} color="white" />
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );

    const renderItem = ({ item }: { item: any }) => {
        if (item.type === 'header') {
            return (
                <View className="px-5 pt-6 pb-2">
                    <TextPrimary className="text-[#FFFFFF66] text-base font-semibold">
                        {item.title}
                    </TextPrimary>
                </View>
            );
        }

        const isSearchResult = activeTab === 'received' && searchTerm.length > 0;
        const isReceivedHistory = activeTab === 'received' && searchTerm.length === 0;

        const nickname = isSearchResult ? item.username : (item.profile?.username || 'Starred user');
        const photo = isSearchResult ? item.profile_photo : item.profile?.profile_photo;
        const category = isSearchResult ? item.nickname : item.profile?.nickname;
        
        // Navigation should always use UUID (user_id)
        const profileId = isSearchResult ? item.user_id : (item.profile?.user_id || item.user_id);
        
        // Add Star action typically uses numeric ID (item.id) in this codebase's stars flow
        const actionId = isSearchResult ? item.id : (item.profile?.id || item.id);

        const isMutualStar = myStarredUserIds.has(String(profileId));

        return (
            <StarUserItem
                nickname={nickname}
                photo={photo}
                category={category}
                userId={profileId}
                isSearchResult={isSearchResult}
                showForward={isReceivedHistory}
                showStarBadge={isMutualStar}
                onPress={() => onProfilePress(profileId)}
                onActionPress={(e) => {
                    if (isSearchResult) {
                        onStarPress(actionId);
                    } else if (isReceivedHistory) {
                        onItemActionPress(e, item);
                    } else {
                        onItemActionPress(e, item);
                    }
                }}
            />
        );
    };

    const displayData = useMemo(() => {
        if (activeTab !== 'received' || searchTerm.length > 0) return data;

        const groups: any[] = [];
        let lastHeader = '';

        data.forEach(item => {
            if (!item.starred_at) {
                groups.push(item);
                return;
            }

            const date = dayjs(item.starred_at);
            let header = '';
            if (date.isToday()) {
                header = 'Today';
            } else if (date.isYesterday()) {
                header = 'Yesterday';
            } else {
                header = date.format('MMMM DD');
            }

            if (header !== lastHeader) {
                groups.push({ type: 'header', title: header });
                lastHeader = header;
            }
            groups.push(item);
        });
        return groups;
    }, [activeTab, searchTerm, data]);

    return (
        <FlatList
            data={displayData}
            renderItem={renderItem}
            keyExtractor={(item, index) => item.record_id?.toString() || item.id?.toString() || index.toString()}
            className="flex-1"
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={renderHeader}
            ListEmptyComponent={() => (
                <View className="flex-1 items-center justify-center mt-10">
                    <TextPrimary className="text-[#FFFFFF66]">
                        {isLoading ? 'Loading...' : 'No users found'}
                    </TextPrimary>
                </View>
            )}
            onEndReachedThreshold={0.5}
            contentContainerStyle={{ paddingBottom: 20 }}
        />
    );
};

export default StarsTabContent;
