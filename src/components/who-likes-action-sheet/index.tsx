import { useCallback, useEffect, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useNavigation } from '@react-navigation/native';

import ActionSheet from 'components/bottom-sheets/action-sheet';
import UserAvatar from 'components/avatar/user';

import useUser from 'store/user';
import useWhoLikesPost, {
  WhoLikesPostData
} from 'services/posts/who-likes-post';
import TextSecondary from 'components/typography/text-secondary';

interface WhoLikesActionSheetProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  postId: string;
  setIsVisibleWhoLikes: (value: boolean) => void;
  isVisibleWhoLikes: boolean;
}

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

function WhoLikesActionSheet({
  sheetRef,
  postId,
  setIsVisibleWhoLikes,
  isVisibleWhoLikes
}: WhoLikesActionSheetProps) {
  const user = useUser(state => state.user);
  const navigation = useNavigation();

  const { data } = useWhoLikesPost(postId, isVisibleWhoLikes);

  const handleSheetDismiss = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
    setIsVisibleWhoLikes(!isVisibleWhoLikes);
  }, []);

  function handleRedirectToProfileUser(user_id: string) {
    handleSheetDismiss();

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
    <ActionSheet ref={sheetRef} height={sheetHeight} isLine>
      <ScrollView className='h-full mt-5'>
        {data?.data?.length !== 0 ? (
          data?.data?.map((item: WhoLikesPostData, index: number) => (
            <TouchableOpacity
              key={index}
              className={`flex-row items-center py-2 ${
                index !== data?.data?.length - 1 && 'border-b border-blue-2'
              }`}
              onPress={() => handleRedirectToProfileUser(item.user_id)}>
              <UserAvatar
                category={'GRAY'}
                className='w-10 h-10'
                source={{ uri: item.profile_photo }}
              />
              <Text className='ml-3 font-inter text-sm font-light text-gray-17'>
                {item.nickname}
              </Text>
            </TouchableOpacity>
          ))
        ) : (
          <TextSecondary className='text-center flex-1'>
            No results found
          </TextSecondary>
        )}
      </ScrollView>
    </ActionSheet>
  );
}
export default WhoLikesActionSheet;
