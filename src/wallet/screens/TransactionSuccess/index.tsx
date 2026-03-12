import React from 'react';
import TransactionSuccessScreen from 'wallet/components/TransactionSuccessData/TransactionSuccessScreen';
import type { RootStackScreenProps } from 'types/navigation';

const TransactionSuccess = ({ navigation, route }: RootStackScreenProps<'TransactionSuccess'>) => {
  // Determine source screen
  const { source, walletAddress, ...restParams } = route.params || {};
  return (
    <TransactionSuccessScreen
      {...restParams}
      source={source || 'TransferDetails'}
      walletAddress={walletAddress}
      onSendAnother={() => navigation.goBack()}
    />
  );
};

export default TransactionSuccess;
