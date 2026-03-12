import React, { useCallback, useEffect, useMemo, useState, } from 'react';
import { View, Dimensions, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { BottomSheetModal, BottomSheetFlatList } from '@gorhom/bottom-sheet';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import SearchReels from 'components/search-reels';
import UserAvatar from 'components/avatar/user';
import { ReelCreateData } from 'navigation/screens/add-reel';
import useSearchUsers from 'services/user/use-search-users';
import type { SearchedUserType } from 'types/services/user';

import CloseIcon from 'assets/svgs/close.svg';

interface PollReelProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  reel: ReelCreateData;
  setReel: (value: ReelCreateData) => void;
}

const UserListItem = React.memo(({
  item,
  isSelected,
  onPress
}: {
  item: SearchedUserType;
  isSelected: boolean;
  onPress: (user: { id: string; nickname: string; profile_photo: string; username: string; user_id?: string }) => void;
}) => {
  return (
    <TouchableOpacity
      className='flex-row items-center justify-between py-3'
      onPress={() =>
        onPress({
          id: String(item.id),
          nickname: item.nickname,
          profile_photo: (item.profile_photo as string) || '',
          username: item.username,
          user_id: item.user_id
        })
      }>
      <View className='flex-row items-center'>
        <UserAvatar
          category={'GRAY'}
          className='w-11 h-11'
          source={{ uri: item?.profile_photo as string }}
        />
        <Text className='font-int-medium text-[17px] text-white ml-4'>
          {item?.username || item?.nickname}
        </Text>
      </View>
      <View
        className={`w-7 h-7 rounded-full border-2 items-center justify-center ${isSelected
          ? 'border-[#e63855]'
          : 'border-[#ffffff66]'
          }`}>
        {isSelected && (
          <View className='w-4 h-4 bg-[#e63855] rounded-full' />
        )}
      </View>
    </TouchableOpacity>
  );
});

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

function AddPeopleReel({ sheetRef, reel, setReel }: PollReelProps) {
  const [tempUsers, setTempUsers] = useState<
    {
      id: string;
      nickname: string;
      profile_photo: string;
      user_id?: string;
    }[]
  >([]);
  const [searchValue, setSearchValue] = useState('');

  // Use search API with alwaysEnabled=true so it fetches all users on open,
  // and filters by searchValue when the user types
  const {
    data: searchedUsersData,
    isLoading: usersLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useSearchUsers(searchValue, true) as any;

  const users: SearchedUserType[] = useMemo(() => {
    if (!searchedUsersData?.pages) return [];
    // Flatten all pages into a single array of users
    return searchedUsersData.pages
      .map((page: any) => page?.data?.users || [])
      .flat();
  }, [searchedUsersData]);

  const handleSheetDismiss = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, []);

  function handleSearch(value: string) {
    setSearchValue(value);
  }

  // Optimize selection lookup with a Set
  const selectedUserIds = useMemo(() => {
    if (!Array.isArray(tempUsers)) return new Set();
    return new Set(tempUsers.map(u => u.id));
  }, [tempUsers]);

  const toggleActiveUser = useCallback((user: {
    id: string;
    nickname: string;
    profile_photo: string;
    username: string;
    user_id?: string;
  }) => {
    setTempUsers(prev => {
      // Safety check if prev somehow became non-array
      const current = Array.isArray(prev) ? prev : [];
      const exists = current.some(u => u.id === user.id);
      if (exists) {
        return current.filter(u => u.id !== user.id);
      } else {
        return [...current, user];
      }
    });
  }, []);

  const handleSavePeople = useCallback(() => {
    setReel({
      ...reel,
      people: Array.isArray(tempUsers) ? [...tempUsers] : []
    });
    handleSheetDismiss();
  }, [reel, tempUsers, setReel, handleSheetDismiss]);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderItem = useCallback(({ item }: { item: SearchedUserType }) => {
    const isSelected = selectedUserIds.has(String(item.id));
    return (
      <UserListItem
        item={item}
        isSelected={isSelected}
        onPress={toggleActiveUser}
      />
    );
  }, [selectedUserIds, toggleActiveUser]);

  const keyExtractor = useCallback((item: SearchedUserType) => item.id.toString(), []);

  useEffect(() => {
    if (reel.people && Array.isArray(reel.people)) {
      setTempUsers(reel.people);
    } else {
      setTempUsers([]);
    }
  }, [reel.people]);

  return (
    <ActionSheet
      ref={sheetRef}
      height={sheetHeight}
      bg='#11121E'
      title='Add people'
      btnClose
      handleBtnCustomClose={handleSheetDismiss}
      rightElement={
        <TouchableOpacity onPress={handleSavePeople}>
          <Text
            className={`font-int-medium text-[17px] ${tempUsers.length !== 0 ? 'text-white' : 'text-[#FFFFFF4D]'
              }`}>
            Done
          </Text>
        </TouchableOpacity>
      }>
      <View className='flex-1'>
        <View className='mb-6 mt-2'>
          <SearchReels
            placeholder='Search friends and groups...'
            value={searchValue}
            handleChange={handleSearch}
          />
        </View>
        <View className='flex-1'>
          <BottomSheetFlatList
            data={users}
            keyExtractor={keyExtractor}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 40 }}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
            renderItem={renderItem}
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={5}
            removeClippedSubviews={true}
            extraData={selectedUserIds}
            ListFooterComponent={
              isFetchingNextPage ? (
                <View className='py-3 items-center justify-center'>
                  <ActivityIndicator size="small" color="#ffffff" />
                </View>
              ) : null
            }
          />
        </View>

      </View>
    </ActionSheet>
  );
}

export default AddPeopleReel;
