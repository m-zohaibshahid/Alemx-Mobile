import React, { useCallback } from 'react';
import { ScrollView, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Source } from 'react-native-fast-image';

import Avatar from 'components/avatar';
import IconButton from 'components/icon-button';
import PlusIcon from 'assets/svgs/plus.svg';


type User = {
  id: string;
  source: Source;
};

const USERS: User[] = [
  {
    id: '0',
    source: require('assets/images/avatar.png'),
  },
  {
    id: '1',
    source: require('assets/images/avatar.png'),
  },
  {
    id: '2',
    source: require('assets/images/avatar.png'),
  },
  {
    id: '3',
    source: require('assets/images/avatar.png'),
  },
  {
    id: '4',
    source: require('assets/images/avatar.png'),
  },
  {
    id: '5',
    source: require('assets/images/avatar.png'),
  },
  {
    id: '6',
    source: require('assets/images/avatar.png'),
  },
  {
    id: '7',
    source: require('assets/images/avatar.png'),
  },
];

function WalletUsers() {
  const renderUser = useCallback(({ item }: { item: User}) => {
    return <Avatar className='w-[50px] h-[50px] mr-4' />;
  }, []);

  return (
    <ScrollView
      horizontal
      bounces={false}
      showsHorizontalScrollIndicator={false}
      className='mb-10 mt-7'
    >
       <IconButton className='w-8 h-8 self-center bg-dm-tertiary mr-4'>
         <PlusIcon />
       </IconButton>
       <View className='flex-1 min-w-[2px] min-h-[2px]'>
        <FlashList
          data={USERS}
          renderItem={renderUser}
          estimatedItemSize={50}
          horizontal
          bounces={false}
          showsHorizontalScrollIndicator={false}
        />
       </View>
     </ScrollView>
  );
}

export default WalletUsers;
