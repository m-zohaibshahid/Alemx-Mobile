import React, { memo, useMemo, useCallback } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import useSearchUsers from 'services/user/use-search-users';
import SearchedUser from '../user';
import type { SearchParams } from 'types/services/search';
import type { SearchedUserType } from 'types/services/user';

interface PeopleTabProps {
    searchParams: SearchParams;
    onRetry: () => void;
    error: string | null;
}

const PeopleTab: React.FC<PeopleTabProps> = ({ searchParams, onRetry, error }) => {
    const {
        data: searchedUsersData,
        isLoading,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage
    } = useSearchUsers(searchParams, true);

    const users = useMemo(() => {
        return searchedUsersData?.pages?.flatMap(i => i.data.users) || [];
    }, [searchedUsersData]);

    const renderItem = useCallback(({ item }: { item: SearchedUserType }) => (
        <SearchedUser user={item} />
    ), []);

    const handleEndReached = useCallback(() => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    const ListFooter = useCallback(() => (
        isFetchingNextPage ? (
            <View className="py-4">
                <ActivityIndicator color="#6366f1" />
            </View>
        ) : <View className="h-20" />
    ), [isFetchingNextPage]);

    if (isLoading && users.length === 0) {
        return <ActivityIndicator size="large" color="#6366f1" className="mt-10" />;
    }

    if (error && users.length === 0) {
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

    if (searchParams.searchText && users.length === 0 && !isLoading) {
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
        <FlashList<SearchedUserType>
            data={users}
            renderItem={renderItem}
            // @ts-ignore
            estimatedItemSize={70}
            keyExtractor={item => item.id.toString()}
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.5}
            contentContainerStyle={{ paddingHorizontal: 16 }}
            ListFooterComponent={ListFooter}
            removeClippedSubviews={true}
        />
    );
};

export default PeopleTab;
