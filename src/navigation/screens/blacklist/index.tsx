import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, FlatList, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import LoadingModal from 'components/modals/loading';
import StyledFastImage from 'components/styled/fast-image';
import IconButton from 'components/icon-button';

import useGetBlackListUsers from 'services/user/block-users';
import { useRemoveFromBlackListUser } from 'services/user/use-block-user';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';

import XIcon from 'assets/svgs/unBlockIcon.svg';
import PlusIcon from 'assets/svgs/plus.svg';
import CrossIcon from 'assets/svgs/cancel.svg';

interface BlockedUser {
  id: number;
  user_id: string;
  nickname: string;
  username?: string;
  profile_photo?: string;
  level?: any;
}

const BlacklistScreen: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'Blacklist'>['navigation']>();
  const [isLoading, setIsLoading] = useState(false);

  // API hooks
  const { data: blockedUsers = [], isLoading: isLoadingUsers, refetch: refetchBlackListUsers } = useGetBlackListUsers();
  const unblockUserMutation = useRemoveFromBlackListUser();

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleAddToBlacklist = useCallback(() => {
    navigation.navigate('addPeople', {
      settingId: 'add_to_blacklist',
      settingTitle: 'Add to blacklist',
      mode: 'BLACKLIST_SETTING',
      onUsersSelected: (userIds: string[]) => {
        refetchBlackListUsers()
      }
    })
  }, [navigation]);

  const handleUnblockUser = useCallback(async (user: BlockedUser) => {
    Alert.alert(
      'Unblock User',
      `Are you sure you want to unblock ${user.nickname}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unblock',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            try {
              await unblockUserMutation.mutateAsync([user?.user_id]);
              showSuccessToast('User was unblocked');
              refetchBlackListUsers(); // Refresh the list
            } catch (error: any) {
              console.error('Error unblocking user:', error);
              showErrorToast(error.message || 'Failed to unblock user');
            } finally {
              setIsLoading(false);
            }
          }
        }
      ]
    );
  }, [unblockUserMutation, refetchBlackListUsers]);

  const renderBlockedUser = useCallback(({ item }: { item: BlockedUser }) => (
    <View className="flex-row items-center py-4 px-3">
      <View className="w-12 h-12 rounded-full overflow-hidden mr-4">
        <StyledFastImage
          source={{
            uri: item.profile_photo || 'https://via.placeholder.com/48x48/666/fff?text=' + (item.nickname?.[0] || 'U')
          }}
          className="w-full h-full"
        />
      </View>

      <View className="flex-1">
        <Text className="text-white text-base font-int-medium">
          {item.nickname}
        </Text>
        {item.username && (
          <Text className="text-gray-400 text-sm font-int-regular">
            {item.username}
          </Text>
        )}
      </View>

      <TouchableOpacity
        onPress={() => handleUnblockUser(item)}
        className="w-8 h-8 rounded-full items-center justify-center"
      >
        <XIcon width={16} height={16} />
        {/* <CrossIcon color="white" width={16} height={16} /> */}
      </TouchableOpacity>
    </View>
  ), [handleUnblockUser]);

  const renderEmptyState = useCallback(() => (
    <View className="flex-1 items-center justify-center px-8">
      <View className="w-24 h-24 rounded-full items-center justify-center mb-6">
        <CrossIcon color="#666" width={48} height={48} />
      </View>

      <Text className="text-[#FFFFFF99] text-lg font-int-semibold mb-3">
        No one is blocked yet
      </Text>

      <Text className="text-[#FFFFFF99] text-[15px] font-int-regular text-center leading-6">
        Block users or communities from their profile. They won’t see your page, message you, or comment.
      </Text>
    </View>
  ), []);

  if (isLoadingUsers) {
    return <LoadingModal />;
  }

  return (
    <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
      {isLoading && <LoadingModal />}

      <ScreenHeader
        title="Blacklist"
        customHandle={handleBack}
        rightElement={
          <View className="w-10 items-end">
            <IconButton onPress={handleAddToBlacklist} className="w-10 h-10">
              <PlusIcon color="white" width={20} height={20} />
            </IconButton>
          </View>
        }
        textStyles="text-xl font-int-bold"
      />

      <FlatList
        data={blockedUsers}
        keyExtractor={(item, index) => item?.user_id?.toString() ?? `blocked-${index}`}
        renderItem={renderBlockedUser}
        showsVerticalScrollIndicator={false}
        className="flex-1"
        windowSize={10}
        initialNumToRender={8}
        maxToRenderPerBatch={6}
        removeClippedSubviews
        contentContainerStyle={{
          flexGrow: 1,
          paddingVertical: 8,
        }}
        ListEmptyComponent={renderEmptyState}
      />

    </SafeAreaView>
  );
};

export default BlacklistScreen;
