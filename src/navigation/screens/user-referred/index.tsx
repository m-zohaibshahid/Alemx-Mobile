import React, {useState} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';

import useUser from 'store/user';
import UserAvatar from 'components/avatar/user';
import FadedView from 'components/moti/faded-view';
import TextPrimary from 'components/typography/text-primary';
import type {UserReferred} from 'types/services/user';
import type {RootStackScreenProps} from 'types/navigation';
import TextSecondary from 'components/typography/text-secondary';

function ReferredUser({
  user,
  handleClose,
}: {
  user: UserReferred;
  handleClose?: () => void;
}) {
  const ownerUser = useUser(state => state.user);
  const navigation =
    useNavigation<RootStackScreenProps<'UsersSearch'>['navigation']>();

  function handleNavigateToUser() {
    const userIsOwner = ownerUser?.user_id == user.user_id;

    if (userIsOwner) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: user.user_id,
          save: true,
        },
      });
    }
    handleClose && handleClose();
  }

  const formatUnixTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp * 1000);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  };

  return (
    <FadedView>
      <TouchableOpacity
        onPress={handleNavigateToUser}
        className="flex-row items-center bg-dm-primary border border-gray-2 rounded-lg py-3 px-4 mb-2">
        <View className="relative">
          <UserAvatar
            className="w-10 h-10"
            source={{uri: user.profile_photo!}}
            category="GRAY"
          />
          <View
            className={`w-[10px] h-[10px] absolute bottom-0 right-0 min-w-[10px] min-h-[10px] ${
              user?.is_online ? 'bg-green-1' : 'bg-gray-4'
            } rounded-full`}
          />
        </View>
        <View className="ml-2">
          <TextPrimary className="text-sm font-light">
            {user.username}
          </TextPrimary>
          <TextSecondary className="text-xs font-normal text-gray-3">
            Registered: {formatUnixTimestamp(user?.register_date)}
          </TextSecondary>
        </View>
      </TouchableOpacity>
    </FadedView>
  );
}

export default ReferredUser;
