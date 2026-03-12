import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  View,
  Dimensions,
  TouchableOpacity,
  Text,
  ScrollView
} from 'react-native';

import BottomSheet, { BottomSheetModal } from '@gorhom/bottom-sheet';
import { FlashList } from '@shopify/flash-list';

import ActionSheet from 'components/bottom-sheets/action-sheet';
import SearchReels from 'components/search-reels';
import UserAvatar from 'components/avatar/user';

import { ReelCreateData } from 'navigation/screens/add-reel';

import EyeIcon from 'assets/svgs/eye-reels.svg';
import CoupPeopleIcon from 'assets/svgs/group-people-2.svg';
import GroupPeopleIcon from 'assets/svgs/group-people-3.svg';

import useSavedSearchResults from 'services/user/use-saved-search';
import useSearchUsers from 'services/user/use-search-users';
import { SAVED_SEARCH_USERS_LIMIT } from 'lib/constants/pagination';
import useUser from 'store/user';
import { changeCloseFriends } from 'services/user/chane-close-friends';

import PlusIcon from 'assets/svgs/plus.svg';
import { User } from 'types/base/User';

interface PollReelProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  reel: ReelCreateData;
  setReel: (value: ReelCreateData) => void;
}

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

function WhoCanSeeReel({ sheetRef, reel, setReel }: PollReelProps) {
  const [step, setStep] = useState(1);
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
    useSavedSearchResults();
  const { data: searchedUsersData, isLoading: usersLoading } =
    useSearchUsers(searchValue);
  const user = useUser(state => state.user);
  const setUser = useUser(state => state.setUser);

  const users = useMemo(() => {
    if (!!searchValue) {
      return searchedUsersData?.pages?.map(i => i.data.users).flat();
    } else {
      return savedUsersData?.data.users.slice(0, SAVED_SEARCH_USERS_LIMIT);
    }
  }, [
    searchedUsersData,
    savedUsersData,
    searchValue,
    SAVED_SEARCH_USERS_LIMIT
  ]);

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
      setReel({
        ...reel,
        whoCanSee: 'CLOSE_FRIENDS'
      });
    } else {
      setStep(2);
    }
  }

  async function handleSaveCloseFriends() {
    if (tempCloseFriends) {
      try {
        const data = { user_ids: tempCloseFriends };
        const res = await changeCloseFriends(data);

        if (res.success && res.data) {
          setUser({
            ...user,
            close_friends: res.data
          } as User);
          setReel({
            ...reel,
            whoCanSee: 'CLOSE_FRIENDS'
          });

          setStep(1);
        }
      } catch (error) {
        console.log('Error saving close friends', error);
      }
    }
  }

  function handleSetBlockUsers() {
    if (tempBlockedUsers) {
      setReel({
        ...reel,
        blockPeople: tempBlockedUsers
      });
      setStep(1);
    }
  }

  useEffect(() => {
    if (reel.blockPeople) {
      setTempBlockedUsers(reel.blockPeople);
    }
  }, [reel]);

  return (
    <ActionSheet
      ref={sheetRef}
      height={sheetHeight}
      bg='rgba(19, 20, 32, 1)'
      btnClose
      title={step === 1 ? 'Who can see this reel' : 'Close friends'}
      handleBtnCustomClose={
        step === 1 ? handleSheetDismiss : handleDismissCloseFriends
      }>
      {step === 1 && (
        <View className='flex-1 relative mt-4'>
          <TouchableOpacity
            className='flex-row items-center justify-between py-[19px] px-[6px]'
            onPress={() => {
              setReel({
                ...reel,
                whoCanSee: 'EVERYONE'
              });
            }}>
            <View className='flex-row items-center '>
              <EyeIcon />
              <Text className='font-inter font-normal text-[16px] text-lm-primary ml-4'>
                Everyone
              </Text>
            </View>
            <View
              className={`w-[26px] h-[26px] rounded-full p-[6px] border ${reel.whoCanSee === 'EVERYONE'
                ? 'border-red-8'
                : 'border-gray-21'
                }`}>
              {reel.whoCanSee === 'EVERYONE' && (
                <View className='w-full h-full bg-red-8 rounded-full' />
              )}
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            className='flex-row items-center justify-between py-[19px] px-[6px]'
            onPress={() => {
              setReel({
                ...reel,
                whoCanSee: 'FOLLOWERS'
              });
            }}>
            <View className='flex-row items-center '>
              <CoupPeopleIcon />
              <Text className='font-inter font-normal text-[16px] text-lm-primary ml-4'>
                Followers
              </Text>
            </View>
            <View
              className={`w-[26px] h-[26px] rounded-full p-[6px] border ${reel.whoCanSee === 'FOLLOWERS'
                ? 'border-red-8'
                : 'border-gray-21'
                }`}>
              {reel.whoCanSee === 'FOLLOWERS' && (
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
                {/* {reel.closeFriend && reel.closeFriend.length !== 0 && (
                  <Text className='font-inter font-normal text-[13px] text-gray-20 mt-[2px]'>
                    {reel.closeFriend.length === 1
                      ? `${reel.closeFriend.length} friend`
                      : `${reel.closeFriend.length} friends`} */}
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
              className={`w-[26px] h-[26px] rounded-full p-[6px] border ${reel.whoCanSee === 'CLOSE_FRIENDS'
                ? 'border-red-8'
                : 'border-gray-21'
                }`}>
              {reel.whoCanSee === 'CLOSE_FRIENDS' && (
                <View className='w-full h-full bg-red-8 rounded-full' />
              )}
            </View>
          </TouchableOpacity>
          <View className='border-t border-gray-2'>
            <Text className='font-inter font-normal text-[13px] text-gray-22 mt-[36px]'>
              Don’t show to
            </Text>
            <TouchableOpacity
              className='flex-row items-center mt-[20px]'
              onPress={() => setStep(3)}>
              <PlusIcon width={14} height={14} />
              <Text className='font-inter font-normal text-[15px] text-lm-primary ml-[10px]'>
                Add people
              </Text>
            </TouchableOpacity>
            {reel.blockPeople && reel.blockPeople.length !== 0 && (
              <ScrollView className='h-full mt-4'>
                {reel.blockPeople.map(user => (
                  <View className='flex-row items-center my-[10px]'>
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
              </ScrollView>
            )}
          </View>
        </View>
      )}
      {step === 2 && (
        <View className='flex-1 relative mt-4'>
          <View className='mt-[19px] mb-4'>
            <SearchReels placeholder='Search people' value={searchValue} handleChange={handleSearch} />
          </View>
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
                  className={`w-[26px] h-[26px] rounded-full p-[6px] border ${tempCloseFriends.includes(item.id.toString())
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
          {tempCloseFriends.length !== 0 && (
            <TouchableOpacity className='absolute top-[-43px] right-0'>
              <Text
                className={`font-inter font-normal text-[17px] ${tempCloseFriends.length !== 0
                  ? 'text-lm-primary'
                  : 'text-gray-21'
                  }`}
                onPress={() => {
                  setTempCloseFriends([]);
                }}>
                Clear all
              </Text>
            </TouchableOpacity>
          )}
          {tempCloseFriends.length !== 0 && (
            <View className='border-t border-gray-2 mx-[-20px] px-5'>
              <TouchableOpacity
                className='h-[46px] rounded-xl bg-lm-primary w-full my-3 justify-center'
                onPress={handleSaveCloseFriends}>
                <View className='flex-row items-center justify-center'>
                  <Text className='font-inter font-normal text-[15px] text-black-9'>
                    Add
                  </Text>
                  <View className='bg-black-9 ml-2 w-[22px] h-[22px] rounded-full items-center justify-center'>
                    <Text className='font-inter font-normal text-[14px] text-lm-primary '>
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
        <View className='flex-1 relative mt-4'>
          <View className='mt-[19px] mb-4'>
            <SearchReels placeholder='Search people' value={searchValue} handleChange={handleSearch} />
          </View>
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
                  className={`w-[26px] h-[26px] rounded-full p-[6px] border ${tempBlockedUsers.some(user => user.id === item.id)
                    ? 'border-red-8'
                    : 'border-gray-21'
                    }`}>
                  {tempBlockedUsers.some(user => user.id === item.id) && (
                    <View className='w-full h-full bg-red-8 rounded-full' />
                  )}
                </View>
              </TouchableOpacity>
            )}
            onEndReachedThreshold={0.5}
          />
          {tempBlockedUsers.length !== 0 && (
            <TouchableOpacity className='absolute top-[-43px] right-0'>
              <Text
                className={`font-inter font-normal text-[17px] ${tempBlockedUsers.length !== 0
                  ? 'text-lm-primary'
                  : 'text-gray-21'
                  }`}
                onPress={() => {
                  setTempBlockedUsers([]);
                }}>
                Clear all
              </Text>
            </TouchableOpacity>
          )}
          {tempBlockedUsers.length !== 0 && (
            <View className='border-t border-gray-2 mx-[-20px] px-5'>
              <TouchableOpacity
                className='h-[46px] rounded-xl bg-lm-primary w-full my-3 justify-center'
                onPress={handleSetBlockUsers}>
                <View className='flex-row items-center justify-center'>
                  <Text className='font-inter font-normal text-[15px] text-black-9'>
                    Add
                  </Text>
                  <View className='bg-black-9 ml-2 w-[22px] h-[22px] rounded-full items-center justify-center'>
                    <Text className='font-inter font-normal text-[14px] text-lm-primary '>
                      {tempBlockedUsers.length}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </ActionSheet>
  );
}

export default WhoCanSeeReel;
