import React, { useState } from 'react';
import {
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
  View
} from 'react-native';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import type { RootStackScreenProps } from 'types/navigation';
import useCheckWlAvailability from 'services/watch-and-learn/use-check-availability';

import FilterIcon from 'assets/svgs/filter.svg';
import IconButton from 'components/icon-button';

function AttentionButton({ className, ...rest }: TouchableOpacityProps) {
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  const { refetch } = useCheckWlAvailability();
  const [isChecking, setIsChecking] = useState(false);

  function handleNavigateToWatch() {
    setIsChecking(true);

    refetch()
      .then(({ data }) => {
        if (!data?.data?.is_available) {
          Toast.show({
            type: 'info',
            text1: `Stay tuned`,
            text2: `New information will be available tomorrow.`
          });

          return;
        }

        navigation.navigate('WatchAndEarn');
      })
      .finally(() => setIsChecking(false));
  }

  return (
    <View className='w-full flex-row items-center'>
      <TouchableOpacity
        onPress={handleNavigateToWatch}
        disabled={isChecking}
        className={`flex-1 h-10 items-center justify-center bg-red-1 rounded-lg ${
          isChecking ? 'opacity-40' : 'opacity-100'
        }`}
        {...rest}>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          WATCH - LEARN
        </Text>
      </TouchableOpacity>
      {/* <IconButton className="ml-2 w-10 h-10 border border-red-3 rounded-lg">
        <FilterIcon color="white" />
      </IconButton> */}
    </View>
  );
}

export default AttentionButton;
