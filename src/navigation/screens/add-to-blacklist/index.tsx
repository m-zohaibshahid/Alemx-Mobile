import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import LoadingModal from 'components/modals/loading';
import StyledFastImage from 'components/styled/fast-image';

import useSearchUsers from 'services/user/use-search-users';
import { useAddToBlackListUser } from 'services/user/use-block-user';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';
import SearchIcon from 'assets/svgs/search.svg';

interface User {
  id: number;
  user_id: string;
  nickname: string;
  username?: string;
  profile_photo?: string;
  level?: any;
}

const AddToBlacklistScreen: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'AddToBlacklist'>['navigation']>();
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
      blockUserMutation.mutateAsync(selectedUsers)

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
    return searchResults
      .filter(user =>
        user.nickname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.username?.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .map(user => ({
        // Ensure all required User fields are present
        id: user.id,
        user_id: user.user_id ?? user.id?.toString() ?? '',
        nickname: user.nickname,
        username: user.username,
        profile_photo: user.profile_photo,
        level: user?.level,
      }));
  }, [searchResults, searchQuery]);

  const renderUser = useCallback(({ item }: { item: User }) => {
    const isSelected = selectedUsers.includes(item.user_id);

    return (
      <TouchableOpacity
        onPress={() => handleUserSelect(item.user_id)}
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

        <View className={`w-6 h-6 rounded-full border-2 ${
          isSelected
            ? 'bg-red-500 border-red-500'
            : 'border-gray-400'
        }`}>
          {isSelected && (
            <View className="w-full h-full rounded-full bg-red-500 items-center justify-center">
              <Text className="text-white text-xs font-bold">✓</Text>
            </View>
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
    <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
      {isLoading && <LoadingModal />}

      <ScreenHeader
        title="Add to blacklist"
        customHandle={handleBack}
        textContainerStyles="ml-20"
        textStyles="text-lg font-bold"
      />

      {/* Search Bar */}
      <View className="px-4 py-3">
        <View className="flex-row items-center bg-gray-800 rounded-lg px-4 py-3">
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

     {/* Users List */}
  <FlatList
  data={filteredUsers}
  keyExtractor={(item, index) => item?.user_id?.toString() ?? `user-${index}`}
  renderItem={useCallback(renderUser, [renderUser])}
  ListEmptyComponent={renderEmptyState}
  showsVerticalScrollIndicator={false}
  className="flex-1"
  windowSize={10}
  initialNumToRender={10}
  maxToRenderPerBatch={8}
  removeClippedSubviews
  contentContainerStyle={{
    flexGrow: 1,
    paddingVertical: 8,
  }}
/>


      {/* Add Button */}
      {selectedUsers.length > 0 && (
        <View className="px-4 py-3 border-t border-gray-700">
          <TouchableOpacity
            onPress={handleAddSelected}
            className="bg-red-500 rounded-lg py-4 items-center"
          >
            <Text className="text-white font-semibold text-base">
              Add {selectedUsers.length}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

export default AddToBlacklistScreen;
