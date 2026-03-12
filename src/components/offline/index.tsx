import React from 'react';
import { View } from 'react-native';
import { fetch } from '@react-native-community/netinfo';
import { SafeAreaView } from 'react-native-safe-area-context';

import Button from 'components/button';
import useToggle from 'hooks/useToggle';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import NoConnectionIcon from 'assets/svgs/no-connection.svg';


interface Props {
  setHasNetConnection: (value: boolean) => void;
}

function Offline({ setHasNetConnection }: Props) {
  const [isRefreshing, toggleRefreshing] = useToggle(false);

  async function refresh() {
    toggleRefreshing();

    try {
      const networkState = await fetch();

      const connection = networkState.isConnected && networkState.isInternetReachable;

      setHasNetConnection(!!connection);
    } catch (error) {
      console.log(error);
    } finally {
      toggleRefreshing();
    }
  }

  return (
    <SafeAreaView className='flex-1 px-5 bg-primary-bg'>
      <View className='flex-1 items-center justify-center'>
        <NoConnectionIcon />
        <TextPrimary className='mt-10 mb-3.5'>
          No Connection
        </TextPrimary>
        <TextSecondary className='text-center mx-5'>
          Seems you lost the connection
        </TextSecondary>
      </View>
      <Button onPress={refresh} disabled={isRefreshing}>
        Refresh
      </Button>
    </SafeAreaView>
  );
}

export default Offline;
