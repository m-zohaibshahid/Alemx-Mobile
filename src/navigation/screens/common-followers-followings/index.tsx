import React, {
  useMemo,
  useState,
  useCallback,
  useDeferredValue,
  useRef,
  useEffect
} from 'react';
import { TouchableOpacity, View, FlatList, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import UserAvatar from 'components/avatar/user';
import SearchBar from 'components/ui/search-bar';
import Caption from 'components/typography/caption';
import LoadingIndicator from 'components/loading-indicator';
import ListEmpty from 'components/list-empty';
import MenuSheet from 'components/bottom-sheets/menu-sheet';
import MenuSheetButton, { type MenuSheetButtonProps } from 'components/menu-sheet-button';
import ActionSheetScroll from 'components/bottom-sheets/action-sheet-scroll';
import ShareLinks from 'components/shareLinks';
import useMyFollowers from 'services/user/use-my-followers';
import useMyFollowings from 'services/user/use-my-followings';
import useFollowers from 'services/user/use-user-followers';
import useFollowings from 'services/user/use-user-followings';
import useReferralLink from 'services/user/use-referral-link';
import useUnfollow from 'services/user/use-unfollow';
import type { FollowerUser, FollowingUser } from 'types/services/user';
import MessageIcon from 'assets/svgs/message.svg';
import FlagIcon from 'assets/svgs/flag.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import ShareIcon from 'assets/svgs/share-story.svg';
import MoneyIcon from 'assets/svgs/money.svg';
import ChatIcon from 'assets/svgs/message.svg';
import BlockIcon from 'assets/svgs/block.svg';
import PointsIcon from 'assets/svgs/points.svg';

interface CommonFollowersFollowingsProps {
  screenType: 'followers' | 'followings';
  profileType: 'my-profile' | 'public-profile';
  navigation: any;
  route?: any;
}

function CommonFollowersFollowingsScreen({
  navigation,
  route,
  screenType,
  profileType
}: CommonFollowersFollowingsProps) {
  // Get user_id from route params (for public profile)
  const user_id = profileType === 'public-profile' ? route?.params?.user_id : undefined;

  const [searchText, setSearchText] = useState('');
  const searchValue = useDeferredValue(searchText);
  const [activeUser, setActiveUser] = useState<FollowerUser | FollowingUser | null>(null);
  const menuSheetRef = useRef<BottomSheetModal>(null);
  const shareRef = useRef<BottomSheetModal>(null);
  const rowRefs = useRef<Record<string, View>>({});
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Use appropriate hook based on profile type and screen type
  // Use appropriate hook based on profile type and screen type
  const myFollowersQuery = useMyFollowers(searchValue, {
    enabled: profileType === 'my-profile' && screenType === 'followers'
  });
  const myFollowingsQuery = useMyFollowings(searchValue, {
    enabled: profileType === 'my-profile' && screenType === 'followings'
  });
  const publicFollowersQuery = useFollowers({
    user_id: user_id || '',
    keyword: searchValue,
    enabled: profileType === 'public-profile' && screenType === 'followers'
  });
  const publicFollowingsQuery = useFollowings({
    user_id: user_id || '',
    keyword: searchValue,
    enabled: profileType === 'public-profile' && screenType === 'followings'
  });

  // Select the appropriate query result
  const queryResult = useMemo(() => {
    if (profileType === 'my-profile') {
      return screenType === 'followers' ? myFollowersQuery : myFollowingsQuery;
    } else {
      return screenType === 'followers' ? publicFollowersQuery : publicFollowingsQuery;
    }
  }, [profileType, screenType, myFollowersQuery, myFollowingsQuery, publicFollowersQuery, publicFollowingsQuery]);

  const { data, isLoading } = queryResult;

  // Get referral link for active user
  const { data: referralData, refetch: refetchReferral } = useReferralLink({
    user_id: activeUser?.user_id || (activeUser as FollowingUser)?.following_user || activeMenuId || ''
  });

  // Unfollow mutation (for my followings)
  const { mutate: unfollowUser } = useUnfollow();

  // Extract users from data
  const users = useMemo(() => {
    if (!data?.pages) return [];

    try {
      if (screenType === 'followers') {
        return data.pages.map(i => i.data?.followers || []).flat();
      } else {
        return data.pages.map(i => i.data?.followings || []).flat();
      }
    } catch (error) {
      console.error('Error extracting users:', error);
      return [];
    }
  }, [data, screenType]);

  // Local state for followings (to handle removal in my profile)
  const [localFollowings, setLocalFollowings] = useState<FollowingUser[]>([]);

  useEffect(() => {
    if (screenType === 'followings' && profileType === 'my-profile') {
      setLocalFollowings(users as FollowingUser[]);
    }
  }, [users, screenType, profileType]);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const handleMenuPress = useCallback((user: FollowerUser | FollowingUser | string) => {
    if (typeof user === 'string') {
      // For public followers (they pass user_id as string)
      menuSheetRef.current?.present();
      setActiveMenuId(user);
    } else {
      menuSheetRef.current?.present();
      setActiveUser(user);
      setActiveMenuId(screenType === 'followers'
        ? (user as FollowerUser).user_id
        : (user as FollowingUser).following_user);
    }
  }, [screenType]);

  const handleMenuClose = useCallback(() => {
    menuSheetRef.current?.dismiss();
    setActiveUser(null);
    setActiveMenuId(null);
  }, []);

  const handleCloseShareSheet = useCallback(() => {
    shareRef.current?.dismiss();
  }, []);

  const handleOpenShareSheet = useCallback(() => {
    shareRef.current?.present();
  }, []);

  // Navigation handlers
  const handleNavigateToProfile = useCallback((userId: string) => {
    if (profileType === 'my-profile') {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: userId
        }
      });
    } else {
      navigation.navigate('Profile', {
        id: userId
      });
    }
  }, [navigation, profileType]);

  const handleNavigateToChat = useCallback(() => {
    const userId = activeMenuId ||
      (screenType === 'followers'
        ? (activeUser as FollowerUser)?.user_id
        : (activeUser as FollowingUser)?.following_user);

    if (!userId) return;

    navigation.navigate('BottomTabs', {
      screen: 'ChatsStack',
      params: {
        screen: 'Messages',
        params: {
          userId,
          chatUser: '',
          ...(screenType === 'followings' && profileType === 'my-profile' ? {
            settingsMessage: {
              message_price: null,
              reply_price: null
            }
          } : {})
        }
      }
    });

    handleMenuClose();
  }, [activeUser, activeMenuId, screenType, profileType, navigation, handleMenuClose]);

  const handleUnfollow = useCallback(() => {
    if (!activeUser || screenType !== 'followings') return;

    const userId = (activeUser as FollowingUser).following_user;

    unfollowUser(userId, {
      onSuccess: () => {
        setLocalFollowings(prevUsers =>
          prevUsers.filter(user => user.following_user !== userId)
        );
        handleMenuClose();
      },
      onError: (error) => {
        console.error('Error unfollowing user:', error);
        handleMenuClose();
      }
    });
  }, [activeUser, screenType, unfollowUser, handleMenuClose]);

  const handleShare = useCallback(() => {
    refetchReferral();
    handleMenuClose();
    handleOpenShareSheet();
  }, [refetchReferral, handleMenuClose, handleOpenShareSheet]);

  // Build menu buttons based on context
  const menuButtons: MenuSheetButtonProps[] = useMemo(() => {
    if (profileType === 'my-profile') {
      if (screenType === 'followers') {
        return [
          {
            icon: <MessageIcon color='rgba(113, 113, 113, 1)' />,
            text: 'Send message',
            onPress: handleNavigateToChat
          },
          {
            icon: <FlagIcon />,
            text: 'Report'
          },
          {
            icon: <TrashIcon color='rgba(113, 113, 113, 1)' />,
            text: 'Remove'
          },
          {
            icon: <ShareIcon color='rgba(113, 113, 113, 1)' width={24} height={24} />,
            text: 'Share',
            onPress: handleShare
          }
        ];
      } else {
        // My Followings
        return [
          {
            icon: <MessageIcon color='rgba(113, 113, 113, 1)' />,
            text: 'Send message',
            onPress: handleNavigateToChat
          },
          {
            icon: <FlagIcon />,
            text: 'Report'
          },
          {
            icon: <TrashIcon color='rgba(113, 113, 113, 1)' />,
            text: 'Remove',
            onPress: handleUnfollow
          },
          {
            icon: <ShareIcon color='rgba(113, 113, 113, 1)' width={24} height={24} />,
            text: 'Share',
            onPress: handleShare
          }
        ];
      }
    } else {
      // Public Profile
      return [
        {
          icon: <MoneyIcon color='#717171' />,
          text: 'Send money'
        },
        {
          icon: <ChatIcon color='rgba(113, 113, 113, 1)' />,
          text: 'Send message',
          onPress: handleNavigateToChat
        },
        {
          icon: <BlockIcon />,
          text: 'Block'
        }
      ];
    }
  }, [profileType, screenType, handleNavigateToChat, handleUnfollow, handleShare]);

  // Render user item for lists
  const renderUser = useCallback(({ item }: { item: FollowerUser | FollowingUser }) => {
    const isFollower = screenType === 'followers';
    const userId = isFollower
      ? (item as FollowerUser).user_id
      : (item as FollowingUser).following_user;
    const username = isFollower
      ? (item as FollowerUser).username
      : (item as FollowingUser).following_username;
    const profilePhoto = isFollower
      ? (item as FollowerUser).profile_photo
      : (item as FollowingUser).following_profile_photo;
    const category = isFollower
      ? (item as FollowerUser).category || 'GRAY'
      : (item as FollowingUser).category || 'GRAY';

    return (
      <View
        key={userId}
        ref={ref => (rowRefs.current[userId] = ref!)}
        className='relative'>
        <TouchableOpacity
          onPress={() => handleNavigateToProfile(userId)}
          className='flex-row items-center justify-between p-3 bg-secondary-bg rounded-lg mb-3 border border-gray-2'>
          <View className='flex-row items-center'>
            <UserAvatar
              className='w-10 h-10'
              source={{ uri: profilePhoto! }}
              category={category}
            />
            <Caption className='font-inter text-sm font-light text-white ml-3'>
              {username}
            </Caption>
          </View>
          <TouchableOpacity
            className='rotate-90'
            onPress={() => handleMenuPress(item)}>
            {/* <PointsIcon
              color='rgba(113, 113, 113, 1)'
              height={24}
              width={24}
            /> */}
          </TouchableOpacity>
        </TouchableOpacity>
      </View>
    );
  }, [screenType, handleNavigateToProfile, handleMenuPress]);

  // Use local followings if available, otherwise use users
  const displayUsers = screenType === 'followings' && profileType === 'my-profile'
    ? localFollowings
    : users;

  // Render based on profile type and screen type to match original UI
  // MyProfile Followers: FlatList
  const renderMyFollowersList = () => {
    if (isLoading) {
      return <LoadingIndicator />;
    }
    return (
      <FlatList
        data={displayUsers}
        renderItem={renderUser}
        keyExtractor={(item, index) => {
          const userId = (item as FollowerUser).user_id;
          return `${userId}-${index}`;
        }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        removeClippedSubviews
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={10}
        ListEmptyComponent={() => !isLoading ? <ListEmpty text='No users found' /> : null}
        ListFooterComponent={() => isLoading ? <LoadingIndicator /> : null}
      />
    );
  };

  // MyProfile Followings: FlatList
  const renderMyFollowingsList = () => {
    if (isLoading) {
      return <LoadingIndicator />;
    }
    return (
      <FlatList
        data={displayUsers}
        renderItem={renderUser}
        keyExtractor={(item, index) => {
          const isFollower = screenType === 'followers';
          const userId = isFollower
            ? (item as FollowerUser).user_id
            : (item as FollowingUser).following_user;
          return `${userId}-${index}`;
        }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        removeClippedSubviews
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={10}
        getItemLayout={(_, index) => ({
          length: 80,
          offset: 80 * index,
          index,
        })}
        ListEmptyComponent={() => !isLoading ? <ListEmpty text='No users found' /> : null}
        ListFooterComponent={() => isLoading ? <LoadingIndicator /> : null}
      />
    );
  };

  // PublicProfile Followings: FlatList
  const renderPublicFollowingsList = () => {
    if (isLoading) {
      return <LoadingIndicator />;
    }
    return (
      <FlatList
        data={displayUsers}
        renderItem={renderUser}
        keyExtractor={(item, index) => {
          const isFollower = screenType === 'followers';
          const userId = isFollower
            ? (item as FollowerUser).user_id
            : (item as FollowingUser).following_user;
          return `${userId}-${index}`;
        }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        removeClippedSubviews
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={10}
        ListEmptyComponent={() => !isLoading ? <ListEmpty text='No users found' /> : null}
        ListFooterComponent={() => isLoading ? <LoadingIndicator /> : null}
      />
    );
  };

  // Public Followers: FlatList
  const renderPublicFollowersList = () => {
    if (isLoading) {
      return <LoadingIndicator />;
    }
    return (
      <FlatList
        data={displayUsers}
        renderItem={({ item }) => {
          const follower = item as FollowerUser;
          const userId = follower.user_id;

          return (
            <View
              key={userId}
              className='relative'
            >
              <TouchableOpacity
                onPress={() => handleNavigateToProfile(userId)}
                className='flex-row items-center justify-between p-3 bg-secondary-bg rounded-lg mb-3 border border-gray-2'>
                <View className='flex-row items-center'>
                  <UserAvatar
                    className='w-10 h-10'
                    source={{ uri: follower.profile_photo || '' }}
                    category={follower.category || 'GRAY'}
                  />
                  <Caption className='font-inter text-sm font-light text-white ml-3'>
                    {follower.username}
                  </Caption>
                </View>
                <TouchableOpacity
                  className='rotate-90'
                  onPress={() => handleMenuPress(userId)}>
                  {/* <PointsIcon
                    color='rgba(113, 113, 113, 1)'
                    height={24}
                    width={24}
                  /> */}
                </TouchableOpacity>
              </TouchableOpacity>
            </View>
          );
        }}
        keyExtractor={(item, index) => {
          const userId = (item as FollowerUser).user_id;
          return `${userId}-${index}`;
        }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        removeClippedSubviews
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={10}
        ListEmptyComponent={() => !isLoading ? <ListEmpty text='No users found' /> : null}
        ListFooterComponent={() => isLoading ? <LoadingIndicator /> : null}
      />
    );
  };

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <View className='mx-3'>
        <SearchBar
          value={searchText}
          handleValueChange={handleSearchValueChange}
        />
      </View>
      <View className='flex-1 mt-5 px-3'>
        {profileType === 'my-profile' && screenType === 'followers' ? (
          renderMyFollowersList()
        ) : profileType === 'my-profile' && screenType === 'followings' ? (
          renderMyFollowingsList()
        ) : profileType === 'public-profile' && screenType === 'followers' ? (
          renderPublicFollowersList()
        ) : (
          renderPublicFollowingsList()
        )}
      </View>
      {/* MenuSheet is inside map for public followers, outside for others */}
      {!(profileType === 'public-profile' && screenType === 'followers') && (
        <MenuSheet ref={menuSheetRef} height={menuButtons.length * 50}>
          {menuButtons.map(btn => (
            <MenuSheetButton
              key={btn.text}
              icon={btn.icon}
              text={btn.text}
              onPress={btn.onPress}
            />
          ))}
        </MenuSheet>
      )}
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

export default CommonFollowersFollowingsScreen;

