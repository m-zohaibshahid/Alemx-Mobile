import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { View, FlatList, TouchableOpacity, TextInput, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { RootStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import TextPrimary from 'components/typography/text-primary';
import SearchIcon from 'assets/svgs/search.svg';
import XIcon from 'assets/svgs/unBlockIcon.svg';
import useSearchUsers from 'services/user/use-search-users';
import type { SearchedUserType } from 'types/services/user';
import { useAddUserToSelectedFriendList, usePrivacySettings, useRemoveUserFromSelectedFriendList } from 'services/privacy/use-privacy-settings';

const AddSelectedFriendsScreen: React.FC = () => {
  const navigation = useNavigation<RootStackScreenProps<'AddSelectedFriends'>['navigation']>();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [newlySelectedUsers, setNewlySelectedUsers] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // API hooks
  const addSelectedFriendsMutation = useAddUserToSelectedFriendList();
  const removeSelectedFriendsMutation = useRemoveUserFromSelectedFriendList();
  const {data: privacySettingData, refetch: refetchPrivacySettingData, isLoading: isLoadingPrivacySettingData} = usePrivacySettings();
  const { data: searchResults, isLoading: isLoadingSearch, refetch: refetchSearchResults } = useSearchUsers(searchTerm);

  useFocusEffect(
    useCallback(() => {
      refetchPrivacySettingData();
      refetchSearchResults();
    }, [refetchPrivacySettingData, refetchSearchResults])
  );
  // Load initial selected friends
  useEffect(() => {
    if (!isLoadingPrivacySettingData && privacySettingData && privacySettingData.data.selected_friends.length > 0) {
      setSelectedUsers(privacySettingData.data.selected_friends);
    }
  }, [privacySettingData,privacySettingData?.data.selected_friends]);

  // Get all users for display (from search)
  const allUsers = useMemo(() => {
    return searchResults?.pages?.map(page => page.data.users).flat() || [];
  }, [searchResults]);

  // Get other users (not selected friends)
  const otherUsers = useMemo(() => {
    if (!allUsers.length) return [];
    return allUsers.filter(user => !selectedUsers?.includes(user.id));
  }, [allUsers, selectedUsers]);

  const selectedFriendsData = useMemo(() => {
    if (!allUsers.length) return [];
    return allUsers.filter(user => selectedUsers?.includes(user.id));
  }, [allUsers, selectedUsers]);

  // Get newly selected users (for the floating button)
  const newlySelectedUsersData = useMemo(() => {
    if (!allUsers.length) return [];
    return allUsers.filter(user => newlySelectedUsers?.includes(user.id));
  }, [allUsers, newlySelectedUsers]);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleClear = useCallback(() => {
    setSearchTerm('');
  }, []);

  const handleClearAll = useCallback(() => {
    Alert.alert(
      'Clear All',
      'Are you sure you want to remove all selected friends?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            if (selectedUsers.length > 0) {
              try {
                await removeSelectedFriendsMutation.mutateAsync({
                  friend_id: selectedUsers
                });
                setSelectedUsers([]);
                Alert.alert('Success', 'All friends have been removed');
              } catch (error) {
                Alert.alert('Error', 'Failed to remove friends');
              }
            }
          }
        }
      ]
    );
  }, [selectedUsers, removeSelectedFriendsMutation]);

  const handleSearchFocus = useCallback(() => {
    setIsSearching(true);
  }, []);

  const handleSearchCancel = useCallback(() => {
    setSearchTerm('');
    setIsSearching(false);
  }, []);

  const handleUserSelect = useCallback((userId: string) => {
    setNewlySelectedUsers(prev => {
      if (prev.includes(userId)) {
        return prev.filter(id => id !== userId);
      } else {
        return [...prev, userId];
      }
    });
  }, []);

  const handleRemoveUser = useCallback(async (userId: string) => {
    try {
      await removeSelectedFriendsMutation.mutateAsync({
        friend_id: [userId]
      });
      setSelectedUsers(prev => prev.filter(id => id !== userId));
      Alert.alert('Success', 'Friend has been removed');
    } catch (error) {
      Alert.alert('Error', 'Failed to remove friend');
    }
  }, [removeSelectedFriendsMutation]);

  const handleAddSelected = useCallback(async () => {
    if (newlySelectedUsers.length === 0) {
      Alert.alert('No Selection', 'Please select at least one friend to add.');
      return;
    }

    try {
      await addSelectedFriendsMutation.mutateAsync({
        friend_id: newlySelectedUsers
      });
      Alert.alert('Success', `${newlySelectedUsers.length} friend(s) have been added`);

      // Clear newly selected users and refresh data
      setNewlySelectedUsers([]);
      refetchPrivacySettingData();
      refetchSearchResults();
    } catch (error) {
      Alert.alert('Error', 'Failed to add friends');
    }
  }, [newlySelectedUsers, addSelectedFriendsMutation, refetchPrivacySettingData, refetchSearchResults]);

  const renderSelectedFriendItem = useCallback((user: SearchedUserType) => {
    return (
      <TouchableOpacity
        key={user.id}
        className='flex-row items-center justify-between py-4 px-4 rounded-xl mb-2'
        activeOpacity={0.7}
      >
        <View className='flex-row items-center flex-1'>
          <View className='w-10 h-10 bg-gray-500 rounded-full mr-3 items-center justify-center'>
            {user.profile_photo ? (
              <Image
                source={{ uri: user.profile_photo }}
                className='w-8 h-8 rounded-full'
                resizeMode='cover'
              />
            ) : (
              <TextPrimary className='text-white text-sm font-int-regular'>
                {user.nickname?.charAt(0).toUpperCase() || 'U'}
              </TextPrimary>
            )}
          </View>
          <View className='flex-1'>
            <TextPrimary className='text-[16px] font-int-regular text-white'>
              {user.nickname || 'Unknown User'}
            </TextPrimary>
            {user.username && (
              <TextPrimary className='text-[13px] font-inter font-normal text-[#FFFFFF99]'>
                @{user.username}
              </TextPrimary>
            )}
          </View>
        </View>

        {/* X button for removing selected friend */}
        <TouchableOpacity
          onPress={() => handleRemoveUser(user.id)}
          className='w-6 h-6 rounded-full  items-center justify-center'
        >
          <XIcon width={16} height={16} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }, [handleRemoveUser]);

  const renderUserItem = useCallback((user: SearchedUserType) => {
    const isSelected = newlySelectedUsers.includes(user.id);

    return (
      <TouchableOpacity
        key={user.id}
        className='flex-row items-center justify-between py-4 px-4 rounded-xl mb-2'
        onPress={() => handleUserSelect(user.id)}
        activeOpacity={0.7}
      >
        <View className='flex-row items-center flex-1'>
          <View className='w-10 h-10 bg-gray-500 rounded-full mr-3 items-center justify-center'>
            {user.profile_photo ? (
              <Image
                source={{ uri: user.profile_photo }}
                className='w-8 h-8 rounded-full'
                resizeMode='cover'
              />
            ) : (
              <TextPrimary className='text-white text-sm font-int-regular'>
                {user.nickname?.charAt(0).toUpperCase() || 'U'}
              </TextPrimary>
            )}
          </View>
          <View className='flex-1'>
            <TextPrimary className='text-[16px] font-int-regular text-white'>
              {user.nickname || 'Unknown User'}
            </TextPrimary>
            {user.username && (
              <TextPrimary className='text-[13px] font-inter font-normal text-[#FFFFFF99]'>
                @{user.username}
              </TextPrimary>
            )}
          </View>
        </View>

        {/* Show selection circle for other users */}
        <View
          className={`w-[26px] h-[26px] rounded-full p-[6px] border ${
            isSelected
              ? 'border-red-8'
              : 'border-gray-21'
          }`}>
          {isSelected && (
            <View className='w-full h-full bg-red-8 rounded-full' />
          )}
        </View>
      </TouchableOpacity>
    );
  }, [newlySelectedUsers, handleUserSelect]);

  const keyExtractor = useCallback((item: SearchedUserType) => item.id, []);

  return (
    <SafeAreaView className="flex-1" edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title="Close Friends"
        customHandle={handleBack}
        rightComponent={
          (selectedUsers.length > 0 || newlySelectedUsers.length > 0) ? (
            <TouchableOpacity onPress={handleClearAll}>
              <TextPrimary className="text-white text-base font-int-regular">
                Clear all
              </TextPrimary>
            </TouchableOpacity>
          ) : null
        }
        textContainerStyles="ml-12"
        textStyles="text-lg font-bold"
      />

      <View className="flex-1 px-4">
        {/* Search Bar */}
        <View className='flex-row items-center px-2'>
       <View className={`flex-1 flex-row items-center bg-zinc-700 rounded-3xl px-3 ${
          searchTerm.length > 0 ? 'border border-blue-15' : 'border-0'
        }`}>
          <SearchIcon width={20} height={20} color="#9CA3AF" />
          <TextInput
            value={searchTerm}
            onChangeText={setSearchTerm}
            onFocus={handleSearchFocus}
            placeholder="Search"
            placeholderTextColor="#9CA3AF"
            className="flex-1 ml-3 text-white text-base font-int-regular"
          />
           {searchTerm.length > 0 && (
             <TouchableOpacity  onPress={handleClear} className='p-1'>
               <XIcon width={16} height={16} color="#FFFFFF" />
             </TouchableOpacity>
           )}
        </View>
        {searchTerm.length > 0 && (
           <TouchableOpacity onPress={handleSearchCancel} className='ml-2'>
           <TextPrimary className='text-white text-[16px] font-int-regular'>
             Cancel
           </TextPrimary>
           </TouchableOpacity>
          )}
    </View>

    <FlatList
      data={[
    ...(isLoadingPrivacySettingData || isLoadingSearch
      ? [{ type: 'loading', id: 'loading' }]
      : selectedFriendsData?.length
        ? selectedFriendsData.map(user => ({ type: 'selectedFriend', ...user }))
        : []),
    ...otherUsers.map(user => ({ type: 'otherUser', ...user })),
  ]}
  keyExtractor={(item, index) => item.id?.toString() ?? `${item.type}-${index}`}
  renderItem={useCallback(({ item }) => {
    switch (item.type) {
      case 'loading':
        return (
          <View className="mb-4 py-4">
            <TextPrimary className="text-white text-center">
              Loading selected friends...
            </TextPrimary>
          </View>
        );

      case 'selectedFriend': {
        const { type, ...userData } = item;
        return renderSelectedFriendItem(userData);
      }

      case 'otherUser': {
        const { type, ...userData } = item;
        return renderUserItem(userData);
      }

      default:
        return null;
    }
  }, [renderSelectedFriendItem, renderUserItem])}
  showsVerticalScrollIndicator={false}
  windowSize={10} // better performance for mixed content
  initialNumToRender={10}
  maxToRenderPerBatch={8}
  removeClippedSubviews
  contentContainerStyle={{
    flexGrow: 1,
    paddingBottom: newlySelectedUsers.length > 0 ? 100 : 20,
  }}
/>

      </View>

      {/* Floating Add Button - Only show when newly selected users */}
      {newlySelectedUsers.length > 0 && (
   <View className='px-4 pb-4'>
          <TouchableOpacity
            onPress={handleAddSelected}
            activeOpacity={0.8}
            className={`rounded-lg py-4 items-center shadow-lg ${addSelectedFriendsMutation.isPending ? 'bg-gray-400' : 'bg-white'}`}
            disabled={addSelectedFriendsMutation.isPending}
          >
             <View className='flex-row items-center justify-center gap-2'>
            <TextPrimary className={`text-[16px] font-int-regular ${
              addSelectedFriendsMutation.isPending ? 'text-gray-600' : 'text-dark-blue-3'
            }`}>
              {addSelectedFriendsMutation.isPending ? 'Adding...' : 'Add'}
            </TextPrimary>

            {!addSelectedFriendsMutation.isPending && (
              <View className='w-6 h-6 rounded-full bg-dark-blue-3 items-center justify-center mt-1'>
                <TextPrimary className='text-white text-[14px] font-int-regular'>
                  {newlySelectedUsers.length}
                </TextPrimary>
              </View>
            )}
        </View>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

export default AddSelectedFriendsScreen;
