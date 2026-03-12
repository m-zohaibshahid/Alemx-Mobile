import React, { useCallback, useEffect, useState, useMemo } from 'react'
import { View, FlatList, TouchableOpacity, TextInput, Image, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native'
import type { MyProfileStackScreenProps, MyProfileStackParamList } from 'types/navigation'

import ScreenHeader from 'components/screen-header'
import TextPrimary from 'components/typography/text-primary'
import SearchIcon from 'assets/svgs/search.svg'
import useSearchUsers from 'services/user/use-search-users'
import type { SearchedUserType } from 'types/services/user'
import XIcon from 'assets/svgs/close.svg'
import { useBlockUsers } from 'services/privacy/user-privacy-setting-block-user'
import { usePrivacySettings } from 'services/privacy/use-privacy-settings'
import { mapSettingIdToPrivacySection } from 'services/privacy/privacy-setting-block-user'
import { useAddToBlackListUser } from 'services/user/use-block-user'
import useGetBlackListUsers from 'services/user/block-users'
import { User } from 'types/base/User'
import { addStarUser } from 'services/user/assign-starred-user'
import { showSuccessToast, showErrorToast } from 'lib/utils/toast'
import { QUERY_KEYS } from 'lib/constants/query-keys'
import useStarredUsers from 'services/user/get-starred-users'
import { useQueryClient } from '@tanstack/react-query'

type AddPeopleRouteProp = RouteProp<
  MyProfileStackParamList,
  'addPeople'
>

const AddPeople = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'addPeople'>['navigation']>();
  const queryClient = useQueryClient();
  const { data: privacyData, refetch: refetchPrivacyData } = usePrivacySettings();
  const { data: blackListUsers, refetch: refetchBlackListUsers } = useGetBlackListUsers();
  const route = useRoute<AddPeopleRouteProp>();
  const { settingId, settingTitle, onUsersSelected, mode, remainingLimit = 0 } = route.params;
  const { data: starredUsersData } = useStarredUsers();

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [initialSelectedUsers, setInitialSelectedUsers] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (mode === 'BLACKLIST_SETTING') {
        refetchBlackListUsers();
      } else {
        refetchPrivacyData();
      }
    }, [refetchPrivacyData, refetchBlackListUsers, mode])
  );


  // Determine screen title based on mode
  const getScreenTitle = () => {
    switch (mode) {
      case 'STARRED_USERS_SETTING':
        return `Give a star (${selectedUsers?.length || 0}/${remainingLimit})`;
      case 'BLACKLIST_SETTING':
        return 'Add to blacklist';
      case 'PRIVACY_SELECTED_FRIENDS_SETTING':
        return 'Selected Friends';
      default:
        return settingTitle || 'Add People';
    }
  };

  const screenTitle = getScreenTitle();

  useEffect(() => {
    if (mode === 'PRIVACY_SELECTED_FRIENDS_SETTING') {
      if (!privacyData?.data.blocked_users || !settingId) return;
      const selectedFriendsIds = privacyData.data.selected_friends;
      if (Array.isArray(selectedFriendsIds) && selectedFriendsIds.length > 0) {
        setSelectedUsers(selectedFriendsIds)
        setInitialSelectedUsers(selectedFriendsIds)
      }
    } else if (mode === 'PRIVACY_BLOCKED_USERS_SETTING') {
      if (!privacyData?.data.blocked_users || !settingId) return;
      const blockedUsersKey = mapSettingIdToPrivacySection(settingId) as keyof typeof privacyData.data.blocked_users;
      const blockedUsersIds = privacyData.data.blocked_users[blockedUsersKey] as string[] | undefined;
      if (Array.isArray(blockedUsersIds) && blockedUsersIds.length > 0) {
        setSelectedUsers(blockedUsersIds)
        setInitialSelectedUsers(blockedUsersIds)
      }
    } else if (mode === 'BLACKLIST_SETTING') {
      if (Array.isArray(blackListUsers) && blackListUsers.length > 0) {
        const blackListUserIds = blackListUsers.map((user: User) => user.user_id)
        setSelectedUsers(blackListUserIds)
        setInitialSelectedUsers(blackListUserIds)
      }
    }
  }, [
    privacyData?.data?.blocked_users,
    privacyData?.data?.selected_friends,
    settingId,
    mode,
    privacyData,
    blackListUsers
  ]);


  // Use React Query with axios client
  const {
    data: searchData,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useSearchUsers({ searchText: searchTerm }, true)

  // Block users mutation (for privacy settings)
  const blockUsersMutation = useBlockUsers()

  // Block user mutation (for blacklist)
  const addToBlackListUserMutation = useAddToBlackListUser()

  // Extract users from infinite query data structure
  const users = searchData?.pages?.flatMap(page => page.data?.users || []) || []

  // Check if there are changes from initial state
  const hasChanges = useMemo(() => {
    if (mode === 'STARRED_USERS_SETTING') return selectedUsers?.length > 0;
    if (selectedUsers?.length !== initialSelectedUsers?.length) return true;
    return !selectedUsers?.every(userId => initialSelectedUsers?.includes(userId));
  }, [selectedUsers, initialSelectedUsers, mode])

  const isLimitReached = useMemo(() => {
    if (mode === 'STARRED_USERS_SETTING') {
      return selectedUsers?.length >= remainingLimit;
    }
    return false;
  }, [selectedUsers, remainingLimit, mode]);

  const handleUserSelect = useCallback((userId: string) => {
    setSelectedUsers(prev => {
      if (prev.includes(userId)) {
        return prev.filter(id => id !== userId)
      } else {
        if (mode === 'STARRED_USERS_SETTING' && prev.length >= remainingLimit) {
          return prev;
        }
        return [...prev, userId]
      }
    })
  }, [mode, remainingLimit]);

  const handleClear = () => {
    setSearchTerm('')
  }

  const handleCancel = () => {
    setSearchTerm('')
  }
  const handleAddUsers = async () => {
    if (selectedUsers.length === 0) {
      showErrorToast('Please select at least one user to add.')
      return
    }

    try {
      if (mode === 'PRIVACY_BLOCKED_USERS_SETTING' && settingId) {
        // Handle privacy settings mode - block users for specific privacy section
        await blockUsersMutation.mutateAsync({
          userIds: selectedUsers,
          privacySection: settingId
        })

        refetchPrivacyData();
        // Call the callback with selected user IDs
        onUsersSelected?.(selectedUsers)

        // Show success message
        showSuccessToast(`${selectedUsers.length} user(s) blocked.`)
      } else if (mode === 'BLACKLIST_SETTING') {
        const userIds: string[] = selectedUsers.map((item: User) =>
          typeof item === 'string' ? item : (item && typeof item.user_id === 'string' ? item.user_id : '')
        ).filter(Boolean);

        const response = await addToBlackListUserMutation.mutateAsync(userIds)
        if (response.success) {
          refetchBlackListUsers();
          showSuccessToast(`${selectedUsers.length} user(s) added to blacklist.`)
        }
      } else if (mode === 'STARRED_USERS_SETTING') {
        // Assign stars to each selected user
        await addStarUser(selectedUsers);
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getStarredUsers] });
        showSuccessToast(`${selectedUsers.length} user(s) starred successfully.`);
      }

      // Navigate back
      navigation.goBack()
    } catch (error) {
      console.error('Error adding users:', error)
      showErrorToast('Failed to add users. Please try again.')
    }
  }

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }

  const renderRadioButton = (isSelected: boolean, disabled: boolean) => (
    <View
      className={`w-7 h-7 rounded-full  border-2 ${isSelected
        ? 'border-red-8'
        : (disabled ? 'border-gray-800' : 'border-gray-21')
        }`}>
      {isSelected && (
        <View className='w-4 h-4 bg-red-8 rounded-full m-auto' />
      )}
    </View>
  )

  const renderUserItem = useCallback((user: SearchedUserType) => {
    const isSelected = selectedUsers.includes(user.id)
    const isInitialSelected = initialSelectedUsers.includes(user.id)
    const isAlreadyStarred = mode === 'STARRED_USERS_SETTING' && starredUsersData?.users?.some(u => u.profile?.user_id === user.id);
    const isDisabled = (isInitialSelected || isAlreadyStarred || (isLimitReached && !isSelected)) && mode === 'STARRED_USERS_SETTING';

    return (
      <TouchableOpacity
        key={user.id}
        disabled={isDisabled}
        style={{ opacity: isDisabled ? 0.3 : 1 }}
        className='flex-row items-center justify-between py-4 px-4 mx-2 rounded-xl mb-2'
        onPress={() => handleUserSelect(user.id)}
        activeOpacity={0.7}
      >
        <View className='flex-row items-center flex-1'>
          <View className='w-12 h-12 bg-gray-500 rounded-full mr-3 items-center justify-center overflow-hidden'>
            {user.profile_photo ? (
              <Image
                source={{ uri: user.profile_photo }}
                className='w-12 h-12 rounded-full'
                resizeMode='cover'
              />
            ) : (
              <TextPrimary className='text-white text-sm font-int-regular'>
                {user.nickname?.charAt(0).toUpperCase() || 'U'}
              </TextPrimary>
            )}
          </View>
          <View className='flex-1'>
            <TextPrimary className='text-[17px] font-int-bold text-white mb-0.5'>
              {user.nickname || 'Unknown User'}
            </TextPrimary>
            {user.username && (
              <TextPrimary className='text-[14px] font-int-regular font-normal text-[#FFFFFF99]'>
                @{user.username}
              </TextPrimary>
            )}
          </View>
        </View>
        {renderRadioButton(isSelected, isDisabled)}
      </TouchableOpacity>
    )

  }, [selectedUsers, initialSelectedUsers, handleUserSelect, isLimitReached, mode, starredUsersData]);

  return (
    <SafeAreaView className='flex-1 bg-[#181A2A]' edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title={screenTitle}
        textStyles='text-xl font-int-bold text-white'
        backIcon={true}
        customHandle={() => navigation.goBack()}
      />

      {/* Search Bar */}
      <View className='px-4 mb-4'>
        <View className={`flex-row items-center bg-[#1F2232] rounded-2xl pl-4 pr-4 min-h-[52px] ${searchTerm.length > 0 ? 'border border-[#2869C3]' : ''}`}>
          <View className='items-center justify-center' style={{ width: 20, height: 20 }}>
            <SearchIcon width={20} height={20} color="#FFFFFF66" />
          </View>
          <TextInput
            className='flex-1 ml-3 text-white text-[16px] font-int-regular py-0'
            style={{ paddingVertical: 0, textAlignVertical: 'center' }}
            placeholder="Search"
            placeholderTextColor="#FFFFFF66"
            value={searchTerm}
            onChangeText={setSearchTerm}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchTerm.length > 0 && (
            <TouchableOpacity onPress={handleClear} className='p-1'>
              <XIcon width={16} height={16} color="#FFFFFF66" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={users}
        renderItem={({ item }) => renderUserItem(item)}
        keyExtractor={(item) => item.id.toString()}
        className='flex-1'
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        initialNumToRender={10}
        maxToRenderPerBatch={15}
        windowSize={5}
        removeClippedSubviews
        ListEmptyComponent={() => {
          if (isLoading) {
            return (
              <View className='px-4 py-8'>
                <TextPrimary className='text-center text-[#FFFFFF99] text-[16px] font-int-regular'>
                  Loading users...
                </TextPrimary>
              </View>
            )
          }

          if (error) {
            return (
              <View className='px-4 py-8'>
                <TextPrimary className='text-center text-red-500 text-[16px] font-int-regular'>
                  Error loading users. Please try again.
                </TextPrimary>
              </View>
            )
          }

          if (searchTerm.trim() && users.length === 0) {
            return (
              <View className='px-4 py-8'>
                <TextPrimary className='text-center text-[#FFFFFF99] text-[16px] font-int-regular'>
                  No users found for "{searchTerm}"
                </TextPrimary>
              </View>
            )
          }

          return null
        }}
        contentContainerStyle={{ paddingVertical: 8 }}
      />

      {/* Add Button */}
      <View className='px-6 pb-6 pt-2'>
        <TouchableOpacity
          className={`py-4 rounded-3xl items-center justify-center ${(!hasChanges || isLoading) ? 'bg-[#2D2E3E]' : 'bg-[#2869C3]'}`}
          onPress={handleAddUsers}
          activeOpacity={0.8}
          disabled={!hasChanges || isLoading}
        >
          <Text className={`text-[17px] font-int-bold ${(!hasChanges || isLoading) ? 'text-[#FFFFFF33]' : 'text-white'}`}>
            Add
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

export default AddPeople
