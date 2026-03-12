import { useLayoutEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

function useNetworkStatus() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
 
  useLayoutEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isInternetReachable);
    });

    return () => unsubscribe();
  }, []);

  return isConnected;
};

export default useNetworkStatus;
