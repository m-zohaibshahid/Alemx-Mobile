import React from 'react';
import { Text, View } from 'react-native';

import ClockIcon from 'assets/svgs/clock.svg';
import { getLeftDaysForEarning } from 'lib/utils/date';
import { ALEMX_REWARD_LABEL } from 'lib/constants/alemx-symbol';
import { TRANSACTION_TYPE_DATA } from 'lib/constants/transaction-type';
import type { EarnedAlem } from 'types/base/EarnedAlem';


interface Props {
  item: EarnedAlem;
}

function EarnedHistoryItem({ item }: Props) {
  return (
    <View className='flex-row items-center border-t border-t-[#717171] py-2.5 mx-4'>
      <View>
        <Text className='text-xl font-int-medium text-white text-center'>
          {item.amount}
        </Text>
        <Text className='text-sm font-int-regular text-white'>
          {ALEMX_REWARD_LABEL}
        </Text>
      </View>
      <Text className='flex-1 text-xs font-int-regular text-white ml-4'>
        {TRANSACTION_TYPE_DATA?.[item.tx_type]?.text ?? item.tx_type}
      </Text>
      <ClockIcon />
      <View className='flex-row items-center space-x-1 ml-4'>
        <View className='items-center'>
          <Text className='text-xs font-int-regular text-white'>
            {getLeftDaysForEarning(item.created)}
          </Text>
          <Text className='text-[8px] font-int-regular text-[#717171] uppercase'>
            days
          </Text>
        </View>
      </View>
    </View>
  );
}

export default EarnedHistoryItem;
