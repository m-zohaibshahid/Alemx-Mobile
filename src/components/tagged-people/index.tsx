import { useCallback, useMemo, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import ActionSheet from 'components/bottom-sheets/action-sheet';
import UserAvatar from 'components/avatar/user';
import useUser from 'store/user';
import { useNavigation } from '@react-navigation/native';

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.4;

interface ShareReelsProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  data: Record<
    string,
    {
      id: number;
      user_id: string;
      username: string;
      nickname: string;
      profile_photo: string;
    }
  >;
}

function TaggedPeople({ sheetRef, data }: ShareReelsProps) {
  const user = useUser(state => state.user);
  const navigation = useNavigation();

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
    handleCloseMenuSheet();
  }

  const handleCloseMenuSheet = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, []);

  return (
    <ActionSheet
      height={sheetHeight}
      ref={sheetRef}
      btnClose
      title='Tagged people'
      bg='rgba(21, 22, 35, 1)'>
      <ScrollView
        className='flex-1 h-full mt-4'
        showsVerticalScrollIndicator={false}>
        <View className='flex-1 pb-[30px]'>
          {data &&
            Object.values(data).map(item => (
              <TouchableOpacity
                key={item.id}
                className='flex-row items-center mx-[6px] my-[10px]'
                onPress={() => handleRedirectToProfileUser(item.user_id)}>
                <UserAvatar
                  category={'GRAY'}
                  className='w-[38px] h-[38px]'
                  source={{ uri: item?.profile_photo }}
                />
                <Text className='text-lm-primary font-inter font-normal text-[16px] ml-4'>
                  {item.nickname}
                </Text>
              </TouchableOpacity>
            ))}
        </View>
      </ScrollView>
    </ActionSheet>
  );
}

export default TaggedPeople;
