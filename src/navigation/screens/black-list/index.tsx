import React, { useState, useCallback } from 'react';
import { TouchableOpacity, View, Text } from 'react-native';

import { CompositeScreenProps } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import useGetBlackListUsers from 'services/user/block-users';
import { unBlockUser } from 'services/user/block-user';

import UserAvatar from 'components/avatar/user';
import SearchBar from 'components/ui/search-bar';
import Caption from 'components/typography/caption';
import LoadingIndicator from 'components/loading-indicator';
import ScreenHeader from 'components/screen-header';

import {
  MyProfileStackScreenProps,
  RootStackScreenProps
} from 'types/navigation';
import useUser from 'store/user';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function BlackListScreen({ navigation }: ScreenProps) {
  const [searchText, setSearchText] = useState('');
  const { data: dataBlockUsers, isLoading, refetch } = useGetBlackListUsers();
  const user = useUser(state => state.user);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  async function handleUnBlockUser(id: number) {
    try {
      await unBlockUser(id);
      await refetch();
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  }

  function handleRedirectToProfileUser(user_id: string) {
    if (user?.user_id === user_id) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
        params: { sentContactEmail: false }
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: user_id
        }
      });
    }
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader
        title='Black List'
        customHandle={() => navigation.goBack()}
        rightElement={<View className='w-[32px]' />}
        st='flex-row justify-between'
        textStyles='text-center'
      />
      <View className='items-center'>
        <Text className='font-inter text-xs font-medium text-gray-5 text-center max-w-[222px]'>
          Select users who will not have access to your story
        </Text>
      </View>
      <View className='mx-3 mt-[30px]'>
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
            {dataBlockUsers?.map(item => (
              <View key={item.id} className='relative'>
                <TouchableOpacity
                  onPress={() => handleRedirectToProfileUser(item.user_id)}
                  className='flex-row items-center justify-between p-3 bg-secondary-bg rounded-lg mb-3 border border-gray-2'>
                  <View className='flex-row items-center'>
                    <View className='relative'>
                      <UserAvatar
                        className='w-10 h-10'
                        source={{ uri: item.profile_photo! }}
                        category='GRAY'
                      />
                    </View>
                    <Caption className='font-inter text-sm font-light text-white ml-3'>
                      {item.username}
                    </Caption>
                  </View>
                  <TouchableOpacity
                    className='border border-red-1 py-[6px] px-[10px] rounded-[4px]'
                    onPress={() => handleUnBlockUser(item.id)}>
                    <Text className='font-inter text-xs font-medium text-gray-1'>
                      Unblock
                    </Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

export default BlackListScreen;
