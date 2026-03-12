import React, { useState, useCallback, useRef, useEffect } from 'react';
import { TouchableOpacity, View, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps } from '@react-navigation/native';

import UserAvatar from 'components/avatar/user';
import SearchBar from 'components/ui/search-bar';
import Caption from 'components/typography/caption';
import LoadingIndicator from 'components/loading-indicator';
import useMyFollowings from 'services/user/use-my-followings';
import type {
  RootStackScreenProps,
  MyProfileStackScreenProps
} from 'types/navigation';
import type { FollowingUser } from 'types/services/user';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import MenuSheetButton, {
  MenuSheetButtonProps
} from 'components/menu-sheet-button';
import MenuSheet from 'components/bottom-sheets/menu-sheet';
import ShareLinks from 'components/shareLinks';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import useReferralLink from 'services/user/use-referral-link';
import PointsIcon from 'assets/svgs/points.svg';
import MessageIcon from 'assets/svgs/message.svg';
import FlagIcon from 'assets/svgs/flag.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import ShareIcon from 'assets/svgs/share-story.svg';
import useUnfollow from 'services/user/use-unfollow';
import ActionSheetScroll from 'components/bottom-sheets/action-sheet-scroll';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowings'>
>;

function MyFollowingsScreen({ navigation }: ScreenProps) {
  const [searchText, setSearchText] = useState('');
  const rowRefs = useRef<Record<string, View>>({});
  const shareRef = useRef<BottomSheetModal>(null);
  const searchValue = searchText;
  const { data, isLoading } = useMyFollowings(searchValue);
  const [users, setUsers] = useState<FollowingUser[]>([]);
  const menuSheetRef = useRef<BottomSheetModal>(null);
  const [activeUser, setActiveUser] = useState<FollowingUser | null>(null);
  const { data: referralData, refetch } = useReferralLink({
    user_id: activeUser?.user_id || ''
  });
  const { mutate: unfollowUser } = useUnfollow();

  const handleMenuPress = useCallback((user: FollowingUser) => {
    menuSheetRef.current?.present();
    setActiveUser(user);
  }, []);

  const handleMenuClose = useCallback(() => {
    menuSheetRef.current?.dismiss();
  }, []);

  const handleCloseShareSheet = useCallback(() => {
    shareRef.current?.dismiss();
  }, []);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: FollowingUser }) => (
      <View
        key={item.user_id}
        ref={ref => (rowRefs.current[item.user_id] = ref!)}
        className='relative'>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('PublicProfile', {
              screen: 'Profile',
              params: {
                id: item.following_user
              }
            })
          }
          className='flex-row items-center justify-between p-3 bg-secondary-bg rounded-lg mb-3 border border-gray-2'>
          <View className='flex-row items-center'>
            <UserAvatar
              className='w-10 h-10'
              source={{ uri: item.following_profile_photo! }}
              category='GRAY'
            />
            <Caption className='font-inter text-sm font-light text-white ml-3'>
              {item.following_username}
            </Caption>
          </View>
          <TouchableOpacity
            className='rotate-90'
            onPress={() => handleMenuPress(item)}>
            <PointsIcon color='rgba(113, 113, 113, 1)' height={24} width={24} />
          </TouchableOpacity>
        </TouchableOpacity>
      </View>
    ),
    [navigation, handleMenuPress]
  );

  const followersBtns: MenuSheetButtonProps[] = [
    {
      icon: <MessageIcon color='rgba(113, 113, 113, 1)' />,
      text: 'Send message',
      onPress: () => handleNavigateToChat()
    },
    {
      icon: <FlagIcon />,
      text: 'Report'
    },
    {
      icon: <TrashIcon color='rgba(113, 113, 113, 1)' />,
      text: 'Remove',
      onPress: () => {
        unfollowUser(activeUser?.following_user as string, {
          onSuccess: () => {
            // Оновлюємо локальний стан - видаляємо користувача зі списку
            setUsers(prevUsers =>
              prevUsers.filter(
                user => user.following_user !== activeUser?.following_user
              )
            );
            handleMenuClose();
          },
          onError: error => {
            console.error('Error unfollowing user:', error);
            handleMenuClose();
          }
        });
      }
    },
    {
      icon: <ShareIcon color='rgba(113, 113, 113, 1)' width={24} height={24} />,
      text: 'Share',
      onPress: () => {
        refetch();
        handleMenuClose();
        handleOpenShareSheet();
      }
    },
  ];

  const handleOpenShareSheet = useCallback(() => {
    shareRef.current?.present();
  }, []);

  function handleNavigateToChat() {
    if (activeUser) {
      navigation.navigate('BottomTabs', {
        screen: 'ChatsStack',
        params: {
          screen: 'Messages',
          params: {
            userId: activeUser?.user_id as string,
          },
        },
      });

      handleMenuClose();
      setActiveUser(null);
    }
  }

  useEffect(() => {
    if (data) {
      const fetchedUsers = data.pages?.map(i => i.data.followings).flat();
      setUsers(fetchedUsers);
    }
  }, [data]);

  // Додатковий useEffect для примусового оновлення при refetch
  useEffect(() => {
    if (data) {
      const fetchedUsers = data.pages?.map(i => i.data.followings).flat();
      setUsers(fetchedUsers);
    }
  }, [data, data?.pages]);

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <View className='mx-3'>
        <SearchBar
          value={searchText}
          handleValueChange={handleSearchValueChange}
        />
      </View>
      <View className='flex-1 mt-5 px-3'>
        {isLoading ? (
          <LoadingIndicator />
        ) : (
          <>
            {users?.map(item => (
              <View
                key={item.user_id}
                ref={ref => (rowRefs.current[item.user_id] = ref!)}
                className='relative'>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('PublicProfile', {
                      screen: 'Profile',
                      params: {
                        id: item.following_user
                      },
                    })
                  }
                  className='flex-row items-center justify-between p-3 bg-secondary-bg rounded-lg mb-3 border border-gray-2'>
                  <View className='flex-row items-center'>
                    <UserAvatar
                      className='w-10 h-10'
                      source={{ uri: item.following_profile_photo! }}
                      category='GRAY'
                    />
                    <Caption className='font-inter text-sm font-light text-white ml-3'>
                      {item.following_username}
                    </Caption>
                  </View>
                  <TouchableOpacity
                    className='rotate-90'
                    onPress={() => handleMenuPress(item)}>
                    <PointsIcon
                      color='rgba(113, 113, 113, 1)'
                      height={24}
                      width={24}
                    />
                  </TouchableOpacity>
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}
      </View>
      <MenuSheet ref={menuSheetRef} height={followersBtns.length * 50}>
        {followersBtns.map(btn => (
          <MenuSheetButton
            key={btn.text}
            icon={btn.icon}
            text={btn.text}
            onPress={btn.onPress}
          />
        ))}
      </MenuSheet>
      <ActionSheetScroll ref={shareRef} height={176} isLine>
        <View className='flex-1 max-h-[155px] pt-4'>
          <ShareLinks
            referralLink={referralData?.data?.url}
            title='Share profile'
            handleCloseSheet={handleCloseShareSheet}
          />
        </View>
      </ActionSheetScroll>
    </SafeAreaView>
  );
}

export default MyFollowingsScreen;
