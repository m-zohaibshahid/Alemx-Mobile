import { useNavigation } from '@react-navigation/native';

import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import StarIcon from 'assets/svgs/star.svg';

import UserAvatar from 'components/avatar/user';
import ScreenHeader from 'components/screen-header';
import IconButton from 'components/icon-button';
import LoadingModal from 'components/modals/loading';
import TextSecondary from 'components/typography/text-secondary';

import useStarredUsers from 'services/user/get-starred-users';
import { deleteStarUser } from 'services/user/delete-star-user';

import { showSuccessToast } from 'lib/utils/toast';
import { useMutation } from '@tanstack/react-query';

function StarredUsersScreen() {
  const navigation = useNavigation();
  const { data, isLoading, refetch } = useStarredUsers();

  const mutationDelete = useMutation({
    mutationFn: async (userId: string) => {
      await deleteStarUser(userId);
    },
    onSuccess: () => {
      refetch();
      showSuccessToast('Star user successfully removed');
    },
    onError: (e: any) => {
      console.log('Error delete stared user: ' + e);
    }
  });

  async function handleDeleteStarUser(profile_id: string) {
    if (profile_id) {
      mutationDelete.mutate(profile_id);
    }
  }

  return (
    <SafeAreaView
      className='flex-1'
      edges={['bottom', 'left', 'right']}
      style={{ paddingBottom: 130 }}>
      {isLoading && <LoadingModal />}
      <ScreenHeader
        title='Starred Users'
        customHandle={() => navigation.goBack()}
        rightElement={
          <View className='flex-row items-center'>
            <Text className='font-inter text-sm font-normal text-gray-19 mr-2'>
              Spent Stars
            </Text>
            <Text className='font-inter text-sm font-normal text-lm-primary'>
              {data?.count || 0} of 5
            </Text>
          </View>
        }
      />
      <ScrollView className='border-t border-gray-3 mx-4'>
        {!data || !data.users || data.users.length === 0 ? (
          <TextSecondary className='text-center py-3'>
            No results found
          </TextSecondary>
        ) : (
          data.users.map(item => (
            <View
              className='py-3 px-4 flex-row items-center justify-between border-b border-gray-3'
              key={item?.profile?.id}>
              <View className='flex-row items-center'>
                <View className='relative w-[40px] h-[40px] mr-2'>
                  <UserAvatar
                    category={'GRAY'}
                    className='w-10 h-10'
                    source={{ uri: item?.profile?.profile_photo as string }}
                  />
                  <View className='w-[10px] h-[10px] absolute bottom-0 right-0 min-w-[10px] min-h-[10px] rounded-full bg-gray-4' />
                </View>
                <View>
                  <Text className='font-inter text-sm font-light text-lm-primary'>
                    {item?.profile?.nickname}
                  </Text>
                  <Text className='font-inter text-xs font-normal text-gray-3'>
                    {item?.profile?.email || ''}
                  </Text>
                </View>
              </View>
              <IconButton
                onPress={() => handleDeleteStarUser(item?.profile?.user_id)}>
                <StarIcon color='#FFC700' width={20} height={20} />
              </IconButton>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default StarredUsersScreen;
