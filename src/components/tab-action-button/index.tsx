import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import PlusIcon from 'assets/svgs/plus-tab.svg';
import type { RootStackScreenProps } from 'types/navigation';


function TabActionButton() {
  const navigation = useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  function handlePress() {
    navigation.navigate('AddPost');
  }

  return (
    <View className='items-center justify-center'>
      <TouchableOpacity
        onPress={handlePress}
        className='w-[52px] h-[42px] bg-dm-tertiary rounded-[32px] items-center justify-center'
      >
        <PlusIcon />
      </TouchableOpacity>
    </View>
  );
}

export default TabActionButton;
