import React from 'react';
import { Text } from 'react-native';

interface BalanceTextProps {
  balance: string;
  symbol: string;
}

export function BalanceText({ balance, symbol }: BalanceTextProps) {
  return (
    <Text className="mt-4 pt-1 pl-1">
      <Text className="text-[#cbd0d6] text-sm">Balance: </Text>
      <Text className="text-[#FFFFFFCC] text-sm font-semibold">
        {balance} {symbol}
      </Text>
    </Text>
  );
}