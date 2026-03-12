import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import ScreenHeader from 'components/screen-header';
import LoadingModal from 'components/modals/loading';
import StyledFastImage from 'components/styled/fast-image';

import useSearchUsers from 'services/user/use-search-users';
import { useAddToBlackListUser } from 'services/user/use-block-user';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';
import type { SearchedUserType } from 'types/services/user';
import SearchIcon from 'assets/svgs/search.svg';

const AddPeopleScreen = () => {
    const navigation = useNavigation();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    // API hooks
    const { data: searchData } = useSearchUsers(searchQuery);
    const blockUserMutation = useAddToBlackListUser();

    // Flatten the infinite query data
    const searchResults = useMemo(() => {
        if (!searchData?.pages) return [];
        return searchData.pages.flatMap(page => page.data?.users || []);
    }, [searchData]);

    const handleBack = useCallback(() => {
        navigation.goBack();
    }, [navigation]);

    const handleUserSelect = useCallback((userId: string) => {
        setSelectedUsers(prev =>
            prev.includes(userId)
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );
    }, []);

    const handleAddSelected = useCallback(async () => {
        if (selectedUsers.length === 0) {
            showErrorToast('Please select at least one user');
            return;
        }

        setIsLoading(true);
        try {
            // Block all selected users
            await blockUserMutation.mutateAsync(selectedUsers);

            showSuccessToast(`${selectedUsers.length} user(s) added to blacklist`);
            navigation.goBack();
        } catch (error: any) {
            console.error('Error blocking users:', error);
            showErrorToast(error.message || 'Failed to block users');
        } finally {
            setIsLoading(false);
        }
    }, [selectedUsers, blockUserMutation, navigation]);

    const filteredUsers = useMemo(() => {
        return searchResults.filter(user =>
            user.nickname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.username?.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchResults, searchQuery]);

    const renderUser = useCallback(({ item }: { item: SearchedUserType }) => {
        const userId = item.id;
        const isSelected = selectedUsers.includes(userId);

        return (
            <TouchableOpacity
                onPress={() => handleUserSelect(userId)}
                className="flex-row items-center py-4 px-5"
            >
                <View className="w-12 h-12 rounded-full overflow-hidden mr-4">
                    <StyledFastImage
                        source={{
                            uri: item.profile_photo || 'https://via.placeholder.com/48x48/666/fff?text=' + (item.nickname?.[0] || 'U')
                        }}
                        className="w-full h-full"
                    />
                </View>

                <View className="flex-1">
                    <Text className="text-white text-base font-medium">
                        {item.nickname}
                    </Text>
                    {item.username && (
                        <Text className="text-gray-400 text-sm">
                            {item.username}
                        </Text>
                    )}
                </View>

                <View
                    className={`w-[26px] h-[26px] rounded-full p-[6px] border ${isSelected
                        ? 'border-red-8'
                        : 'border-gray-21'
                        }`}>
                    {isSelected && (
                        <View className='w-full h-full bg-red-8 rounded-full' />
                    )}
                </View>
            </TouchableOpacity>
        );
    }, [selectedUsers, handleUserSelect]);

    const renderEmptyState = useCallback(() => (
        <View className="flex-1 items-center justify-center px-8">
            <Text className="text-gray-400 text-center">
                {searchQuery ? 'No users found' : 'Start typing to search for users'}
            </Text>
        </View>
    ), [searchQuery]);

    return (
        <SafeAreaView className="flex-1" edges={['bottom', 'left', 'right']}>
            {isLoading && <LoadingModal />}

            <ScreenHeader
                title="Add people"
                customHandle={handleBack}
                textContainerStyles="justify-center items-center"
                textStyles="text-lg font-bold text-center"
            />

            {/* Search Bar */}
            <View className="px-4 py-3">
                <View className="flex-row items-center bg-gray-800 rounded-[64px] px-4 py-3">
                    <SearchIcon color="#9CA3AF" width={20} height={20} />
                    <TextInput
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholder="Search"
                        placeholderTextColor="#9CA3AF"
                        className="flex-1 ml-3 text-white text-base"
                    />
                </View>
            </View>

            <FlatList
                data={filteredUsers}
                keyExtractor={(item) => item.id?.toString()}
                renderItem={renderUser}
                className="flex-1"
                showsVerticalScrollIndicator={false}
                windowSize={10}
                initialNumToRender={8}
                maxToRenderPerBatch={8}
                removeClippedSubviews
                ListEmptyComponent={renderEmptyState}
                contentContainerStyle={{
                    flexGrow: 1,
                    paddingBottom: selectedUsers.length > 0 ? 100 : 20,
                }}
            />

            {/* Add Button - Your Custom Style */}
            {selectedUsers.length > 0 && (
                <View className="absolute bottom-6 left-4 right-4">
                    <TouchableOpacity
                        onPress={handleAddSelected}
                        className="bg-white rounded-lg py-3 flex-row items-center justify-center shadow-lg mb-[10]"
                        style={{
                            shadowColor: '#000',
                            shadowOffset: {
                                width: 0,
                                height: 4,
                            },
                            shadowOpacity: 0.3,
                            shadowRadius: 8,
                            elevation: 8,
                        }}
                    >
                        <Text className="text-black text-base font-semibold mr-2">
                            Add
                        </Text>
                        <View className="bg-black w-6 h-6 rounded-full justify-center items-center">
                            <Text className="text-white text-xs font-bold">
                                {selectedUsers.length}
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>
            )}
        </SafeAreaView>
    );
};

export default AddPeopleScreen;