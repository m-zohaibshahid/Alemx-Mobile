import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  View,
  Dimensions,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  ScrollView
} from 'react-native';

import { BottomSheetModal, SCREEN_HEIGHT, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { FlashList } from '@shopify/flash-list';

import ActionSheet from 'components/bottom-sheets/action-sheet';
import SearchReels from 'components/search-reels';
import UserAvatar from 'components/avatar/user';
import EyeIcon from 'assets/svgs/eye-reels.svg';
import CoupPeopleIcon from 'assets/svgs/group-people-2.svg';
import GroupPeopleIcon from 'assets/svgs/group-people-3.svg';
import useSavedSearchResults from 'services/user/use-saved-search';
import useSearchUsers from 'services/user/use-search-users';
import { SAVED_SEARCH_USERS_LIMIT } from 'lib/constants/pagination';
import useUser from 'store/user';
import { changeCloseFriends } from 'services/user/chane-close-friends';
import PlusIcon from 'assets/svgs/plus.svg';
import { changeWhoCanSeeReel } from 'services/reels/change-who-can-see-reel';
import { changeDoNotShow } from 'services/reels/change-do-not-show';
import { useAppToast } from 'wallet/common/components/AppToast/useAppToast';

interface PollReelProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  reelId: string;
  whoCanSee: 'CLOSE_FRIENDS' | 'EVERYONE' | 'FOLLOWERS';
  blocked_people?: Record<string, string>;
  onChangeWhoCanSee?: (val: 'CLOSE_FRIENDS' | 'EVERYONE' | 'FOLLOWERS') => void;
}

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.8;

function ChangeWhoCanSeeReel({
  sheetRef,
  reelId,
  whoCanSee,
  blocked_people,
  onChangeWhoCanSee
}: PollReelProps) {
  const [step, setStep] = useState(1);
  const [tempWhoCanSee, setTempWhoCanSee] = useState<
    'CLOSE_FRIENDS' | 'EVERYONE' | 'FOLLOWERS'
  >(whoCanSee || 'EVERYONE');
  const [tempBlockedUsers, setTempBlockedUsers] = useState<
    {
      id: string;
      nickname: string;
      profile_photo: string;
    }[]
  >([]);
  const [tempCloseFriends, setTempCloseFriends] = useState<string[]>([]);
  const [searchValue, setSearchValue] = useState('');
  const { data: savedUsersData, isLoading: savedUsersLoading } =
    useSavedSearchResults(true);
  const { data: searchedUsersData, isLoading: usersLoading } =
    useSearchUsers({ searchText: searchValue }, true);
  const { showSuccess, showError } = useAppToast();
  const user = useUser(state => state.user);

  const [loading, setLoading] = useState(false);

  const users = useMemo(() => {
    const searchUsers = searchedUsersData?.pages
      ?.map(page => page?.data?.users ?? [])
      .flat() ?? [];

    if (searchValue) {
      return searchUsers;
    }

    const savedUsers = savedUsersData?.data?.users ?? [];
    
    // Show saved users first, then default search results
    if (savedUsers.length > 0) {
      const savedUserIds = new Set(savedUsers.map(u => u.id));
      const otherUsers = searchUsers.filter(u => !savedUserIds.has(u.id));
      return [...savedUsers, ...otherUsers].slice(0, SAVED_SEARCH_USERS_LIMIT * 2);
    }

    return searchUsers;
  }, [searchedUsersData, savedUsersData, searchValue]);

  function handleSearch(value: string) {
    setSearchValue(value);
  }

  const handleSheetDismiss = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, []);

  function toggleTempCloseFriend(id: string) {
    setTempCloseFriends(prev => {
      if (prev.includes(id)) {
        return prev.filter(userId => userId !== id);
      } else {
        return [...prev, id];
      }
    });
  }

  function toggleTempBlockUsers(user: {
    id: string;
    nickname: string;
    profile_photo: string;
  }) {
    setTempBlockedUsers(prev => {
      const isBlocked = prev.some(u => u.id === user.id);
      if (isBlocked) {
        return prev.filter(u => u.id !== user.id);
      } else {
        return [...prev, user];
      }
    });
  }

  function handleDismissCloseFriends() {
    setStep(1);
    setTempCloseFriends([]);
  }

  function handlePressCloseFriends() {
    if (
      user &&
      user.close_friends &&
      Object.keys(user.close_friends).length !== 0
    ) {
      setTempWhoCanSee('CLOSE_FRIENDS');
      handleChangeWhoCanSee('CLOSE_FRIENDS');
    } else {
      setStep(2);
    }
  }

  async function handleSaveCloseFriends() {
    if (tempCloseFriends) {
      const data = { friend_id: tempCloseFriends };
      setLoading(true);
      try {
        const res = await changeCloseFriends(data);

        setLoading(false);
        if (res.success && res.data) {
          setStep(1);
          showSuccess('Close friends added successfully');
          handleSheetDismiss();
        } else {
          showError(res.message || 'Failed to add close friends');
        }
        setTempBlockedUsers([]);
      } catch (error) {
        setLoading(false);
        console.log('Error saving close friends', error);
        setTimeout(() => {
          handleSheetDismiss();
        }, 100);
        showError('Failed to add close friends. Please try again.');
        setTempBlockedUsers([]);
      }
    }
  }

  async function handleSetBlockUsers() {
    if (tempBlockedUsers) {
      setLoading(true);
      try {
        const data = {
          reel_id: reelId,
          block_people: [...tempBlockedUsers.map(user => user.id)]
        };

        const formData = new FormData();

        formData.append('data', JSON.stringify(data));

        const res = await changeDoNotShow(formData);
        setLoading(false);

        if (res.success) {
          setStep(1);
          showSuccess('Blocked users updated.');
          handleSheetDismiss();
        } else {
          showError(res.message || 'Failed to update blocked users');
        }
      } catch (error) {
        setLoading(false);
        console.log('Error saving block users', error);
        showError('Failed to update blocked users. Please try again.');
      }
    }
  }

  async function handleChangeWhoCanSee(
    data: 'CLOSE_FRIENDS' | 'EVERYONE' | 'FOLLOWERS'
  ) {
    if (reelId) {
      setLoading(true);
      try {
        await changeWhoCanSeeReel(reelId, data);
        setTempWhoCanSee(data);
        onChangeWhoCanSee?.(data);
        setLoading(false);
        showSuccess('Updated successfully');
        setTimeout(() => {
          handleSheetDismiss();
        }, 500);
      } catch (error) {
        setLoading(false);
        console.log('Error changing who can see', error);
        setTempWhoCanSee(whoCanSee);
        showError('Failed to update. Please try again.');
      }
    }
  }

  useEffect(() => {
    if (whoCanSee && whoCanSee !== tempWhoCanSee) {
      setTempWhoCanSee(whoCanSee);
    } else if (!whoCanSee && tempWhoCanSee !== 'EVERYONE') {
      setTempWhoCanSee('EVERYONE');
    }
  }, [whoCanSee, tempWhoCanSee]);

  useEffect(() => {
    if (!blocked_people) return;

    const users = Object.entries(blocked_people).map(([nickname, id]) => ({
      id,
      nickname,
      profile_photo: ''
    }));

    setTempBlockedUsers(users);
  }, [blocked_people]);

  return (
    <ActionSheet
      ref={sheetRef}
      height={sheetHeight}
      bg='rgba(19, 20, 32, 1)'
      btnClose
      disableScrollView={true}
      title={
        step === 1
          ? 'Who can see this reel'
          : step === 2
          ? 'Close friends'
          : 'Add people'
      }
      handleBtnCustomClose={
        step === 2 ? handleDismissCloseFriends : handleSheetDismiss
      }>
      {loading && (
        <View style={{ 
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0, 
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(19, 20, 32, 0.7)',
          zIndex: 9999 
        }}>
          <ActivityIndicator size="large" color="#E5374E" />
        </View>
      )}
      {!loading && (
        <>
        {step === 1 && (
          <BottomSheetScrollView className='flex-1 mt-5 px-5' showsVerticalScrollIndicator={false}>
            <TouchableOpacity
              className='flex-row items-center justify-between py-[19px] px-[6px]'
              onPress={() => handleChangeWhoCanSee('EVERYONE')}>
              <View className='flex-row items-center '>
                <EyeIcon />
                <Text className='font-inter font-normal text-[16px] text-lm-primary ml-4'>
                  Everyone
                </Text>
              </View>
              <View
                className={`w-[26px] h-[26px] rounded-full p-[6px] border ${
                  tempWhoCanSee === 'EVERYONE' ? 'border-red-8' : 'border-gray-21'
                }`}>
                {tempWhoCanSee === 'EVERYONE' && (
                  <View className='w-full h-full bg-red-8 rounded-full' />
                )}
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-row items-center justify-between py-[19px] px-[6px]'
              onPress={() => handleChangeWhoCanSee('FOLLOWERS')}>
              <View className='flex-row items-center '>
                <CoupPeopleIcon />
                <Text className='font-inter font-normal text-[16px] text-lm-primary ml-4'>
                  Followers
                </Text>
              </View>
              <View
                className={`w-[26px] h-[26px] rounded-full p-[6px] border ${
                  tempWhoCanSee === 'FOLLOWERS'
                    ? 'border-red-8'
                    : 'border-gray-21'
                }`}>
                {tempWhoCanSee === 'FOLLOWERS' && (
                  <View className='w-full h-full bg-red-8 rounded-full' />
                )}
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-row items-center justify-between py-[19px] px-[6px]'
              onPress={handlePressCloseFriends}>
              <View className='flex-row items-center '>
                <GroupPeopleIcon />
                <View className='ml-4'>
                  <Text className='font-inter font-normal text-[16px] text-lm-primary'>
                    Сlose friends
                  </Text>
                  {user &&
                    user.close_friends &&
                    Object.keys(user.close_friends).length !== 0 && (
                      <Text className='font-inter font-normal text-[13px] text-gray-20 mt-[2px]'>
                        {Object.keys(user.close_friends).length === 1
                          ? `${Object.keys(user.close_friends).length} friend`
                          : `${Object.keys(user.close_friends).length} friends`}
                      </Text>
                    )}
                </View>
              </View>
              <View
                className={`w-[26px] h-[26px] rounded-full p-[6px] border ${
                  tempWhoCanSee === 'CLOSE_FRIENDS'
                    ? 'border-red-8'
                    : 'border-gray-21'
                }`}>
                {tempWhoCanSee === 'CLOSE_FRIENDS' && (
                  <View className='w-full h-full bg-red-8 rounded-full' />
                )}
              </View>
            </TouchableOpacity>
            <View className='border-t border-gray-2'>
              <Text className='font-inter font-normal text-[13px] text-gray-22 mt-[36px]'>
                Don't show to
              </Text>
              <TouchableOpacity
                className='flex-row items-center mt-[20px]'
                onPress={() => setStep(3)}>
                <PlusIcon width={14} height={14} />
                <Text className='font-inter font-normal text-[15px] text-lm-primary ml-[10px]'>
                  Add people
                </Text>
              </TouchableOpacity>
              {tempBlockedUsers && tempBlockedUsers.length !== 0 && (
                <View className='mt-4 pb-10'>
                  {tempBlockedUsers.map((user, index) => (
                    <View key={user.id || index} className='flex-row items-center my-[10px]'>
                      <UserAvatar
                        category={'GRAY'}
                        className='w-10 h-10'
                        source={{ uri: user?.profile_photo as string }}
                      />
                      <Text className='font-sans font-normal text-base text-lm-primary ml-4'>
                        {user?.nickname}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </BottomSheetScrollView>
        )}
        {step === 2 && (
          <View className='flex-1 mt-4 px-5'>
            <View className='mt-[19px] mb-4 flex-row items-center justify-between'>
              <View className='flex-1'>
                <SearchReels value={searchValue} handleChange={handleSearch} placeholder="Search Users" />
              </View>
              {tempCloseFriends.length !== 0 && (
                <TouchableOpacity className='ml-3'>
                  <Text
                    className='font-inter font-normal text-[17px] text-lm-primary'
                    onPress={() => {
                      setTempCloseFriends([]);
                    }}>
                    Clear all
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            <View className='flex-1 mb-[80px]'>
              <FlashList
                data={users}
                estimatedItemSize={200}
                keyExtractor={item => item.id.toString()}
                showsVerticalScrollIndicator={false}
                extraData={tempCloseFriends}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    className='flex-row items-center justify-between my-[9px]'
                    onPress={() => toggleTempCloseFriend(item.id.toString())}>
                    <View className='flex-row items-center'>
                      <UserAvatar
                        category={'GRAY'}
                        className='w-10 h-10'
                        source={{ uri: item?.profile_photo as string }}
                      />
                      <Text className='font-sans font-normal text-base text-lm-primary ml-4'>
                        {item?.nickname}
                      </Text>
                    </View>
                    <View
                      className={`w-[26px] h-[26px] rounded-full p-[6px] border ${
                        tempCloseFriends.includes(item.id.toString())
                          ? 'border-red-8'
                          : 'border-gray-21'
                      }`}>
                      {tempCloseFriends.includes(item.id.toString()) && (
                        <View className='w-full h-full bg-red-8 rounded-full' />
                      )}
                    </View>
                  </TouchableOpacity>
                )}
                onEndReachedThreshold={0.5}
              />
            </View>
            {tempCloseFriends.length !== 0 && (
              <View style={{ position: 'absolute', bottom: 10, left: 20, right: 20, backgroundColor: 'rgba(19, 20, 32, 1)', paddingTop: 12, paddingBottom: 12, borderTopWidth: 1, borderTopColor: '#2A2B3D' }}>
                <TouchableOpacity
                  className='h-[46px] rounded-xl bg-lm-primary justify-center'
                  onPress={handleSaveCloseFriends}>
                  <View className='flex-row items-center justify-center'>
                    <Text className='font-inter font-normal text-[15px] text-black'>
                      Add
                    </Text>
                    <View className='bg-black-9 ml-2 w-[22px] h-[22px] rounded-full items-center justify-center'>
                      <Text className='font-inter font-normal text-[14px] text-lm-primary'>
                        {tempCloseFriends.length}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        {step === 3 && (
          <View className='flex-1 mt-4 px-5'>
            <View className='mt-[19px] mb-4 flex-row items-center justify-between'>
              <View className='flex-1'>
                <SearchReels value={searchValue} handleChange={handleSearch} placeholder="Search Users" />
              </View>
              {tempBlockedUsers.length !== 0 && (
                <TouchableOpacity className='ml-3'>
                  <Text
                    className='font-inter font-normal text-[17px] text-lm-primary'
                    onPress={() => {
                      setTempBlockedUsers([]);
                    }}>
                    Clear all
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            <View className='flex-1 mb-[80px]'>
              <FlashList
                data={users}
                estimatedItemSize={200}
                keyExtractor={item => item.id.toString()}
                showsVerticalScrollIndicator={false}
                extraData={tempBlockedUsers}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    className='flex-row items-center justify-between my-[9px]'
                    onPress={() =>
                      toggleTempBlockUsers({
                        id: item.id.toString(),
                        nickname: item.nickname,
                        profile_photo: item.profile_photo as string
                      })
                    }>
                    <View className='flex-row items-center'>
                      <UserAvatar
                        category={'GRAY'}
                        className='w-10 h-10'
                        source={{ uri: item?.profile_photo as string }}
                      />
                      <Text className='font-sans font-normal text-base text-lm-primary ml-4'>
                        {item?.nickname}
                      </Text>
                    </View>
                    <View
                      className={`w-[26px] h-[26px] rounded-full p-[6px] border ${
                        tempBlockedUsers.some(user => user.id === item.id.toString())
                          ? 'border-red-8'
                          : 'border-gray-21'
                      }`}>
                      {tempBlockedUsers.some(user => user.id === item.id.toString()) && (
                        <View className='w-full h-full bg-red-8 rounded-full' />
                      )}
                    </View>
                  </TouchableOpacity>
                )}
                onEndReachedThreshold={0.5}
              />
            </View>
            {tempBlockedUsers.length !== 0 && (
              <View style={{ position: 'absolute', bottom: 10, left: 20, right: 20, backgroundColor: 'rgba(19, 20, 32, 1)', paddingTop: 12, paddingBottom: 12, borderTopWidth: 1, borderTopColor: '#2A2B3D' }}>
                <TouchableOpacity
                  className='h-[46px] rounded-xl bg-lm-primary justify-center'
                  onPress={handleSetBlockUsers}>
                  <View className='flex-row items-center justify-center'>
                    <Text className='font-inter font-normal text-[15px] text-black'>
                      Add
                    </Text>
                    <View className='bg-black-9 ml-2 w-[22px] h-[22px] rounded-full items-center justify-center'>
                      <Text className='font-inter font-normal text-[14px] text-lm-primary'>
                        {tempBlockedUsers.length}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        </>
      )}
    </ActionSheet>
  );
}

export default ChangeWhoCanSeeReel;