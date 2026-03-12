import React, { memo, useCallback } from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import useUser from 'store/user';
import UserAvatar from 'components/avatar/user';
import FadedView from 'components/moti/faded-view';
import type { SearchedUserType } from 'types/services/user';
import type { RootStackScreenProps } from 'types/navigation';

interface Props {
  user: SearchedUserType;
  isChatScreen?: boolean;
}

function SearchedUser({ user, isChatScreen = false }: Props) {
  const ownerUser = useUser(state => state.user);
  const navigation =
    useNavigation<RootStackScreenProps<'UsersSearch'>['navigation']>();

  const handleNavigateToUser = useCallback(() => {
    const userIsOwner = ownerUser?.user_id == user.id;

    if (userIsOwner) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
        params: { sentContactEmail: false }
      });

      return;
    }

    if (!userIsOwner && isChatScreen) {
      navigation.navigate('BottomTabs', {
        screen: 'ChatsStack',
        params: {
          screen: 'Messages',
          params: {
            userId: '',
          }
        },
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: user.id,
          save: true
        },
      });
    }
  }, [ownerUser, user, isChatScreen, navigation]);

  return (
    <FadedView className='px-4'>
      <TouchableOpacity
        onPress={handleNavigateToUser}
        className='flex-row items-center justify-between py-3'
        activeOpacity={0.7}>
        <View className='flex-row items-center flex-1 gap-3'>
          <UserAvatar
            className='w-10 h-10'
            source={{ uri: user.profile_photo || undefined }}
            category={user?.category || 'GRAY'}
          />
          <Text className='font-inter font-semibold text-base text-white'>
            {user.username}
          </Text>
        </View>
      </TouchableOpacity>
    </FadedView>
  );
}

export default SearchedUser;
