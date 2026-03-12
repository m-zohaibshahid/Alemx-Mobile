import ScreenHeader from 'components/screen-header';
import TextPrimary from 'components/typography/text-primary';
import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AdsIntensityIcon from 'assets/svgs/paid-attention/ads-intensity.svg';
import InterestsIcon from 'assets/svgs/paid-attention/interests.svg';
import TransactionsIcon from 'assets/svgs/paid-attention/transactions.svg';
import StatisticIcon from 'assets/svgs/paid-attention/statistic.svg';
import StatisticIcon2 from 'assets/svgs/paid-attention/statistic-2.svg';
import HistoryIcon from 'assets/svgs/paid-attention/history.svg';
import ArrowRightIcon from 'assets/svgs/paid-attention/arrow-right.svg';

const BottomButton = ({
  item,
  index,
  length
}: {
  item: any;
  index: number;
  length: number;
}) => {
  return (
    <View className='flex-col w-full m-0'>
      <TouchableOpacity
        key={item.title}
        className={`flex-row items-end justify-between gap-2 pr-4 pb-4 w-full bg-dm-primary m-0 ${index === 0
            ? 'rounded-t-2xl'
            : index === length - 1
              ? 'rounded-b-2xl'
              : ''
          }`}
        onPress={item.onPress}>
        <View className='flex-row items-center gap-2 m-0'>
          {item.icon}
          <TextPrimary className='text-[13px] font-int-regular text-[#FFFFFFCC] '>
            {item.title}
          </TextPrimary>
        </View>
        <ArrowRightIcon />
      </TouchableOpacity>
      {index !== length - 1 && <View className='w-full h-[1px] bg-gray-2' />}
    </View>
  );
};

const AttentionPriceMessageScreen = ({ navigation }: any) => {
  const MENU_ITEMS = [
    {
      icon: <InterestsIcon />,
      title: 'Attention price',
      onPress: () => {
        navigation.navigate('AttentionPrice');
      }
    },
    {
      icon: <StatisticIcon />,
      title: 'Statistics',
      onPress: () => { }
    },
    {
      icon: <TransactionsIcon />,
      title: 'Transactions',
      onPress: () => { }
    }
  ];

  const MENU_ITEMS_2 = [
    {
      icon: <InterestsIcon />,
      title: 'Interests',
      onPress: () => { }
    },
    {
      icon: <AdsIntensityIcon />,
      title: 'Ads intensity',
      onPress: () => { }
    },
    {
      icon: <StatisticIcon2 />,
      title: 'Statistic',
      onPress: () => { }
    },
    {
      icon: <HistoryIcon />,
      title: 'History',
      onPress: () => { }
    }
  ];

  return (
    <SafeAreaView
      className='flex-1'
      edges={['bottom', 'left', 'right']}
      style={{ paddingBottom: 130 }}>
      <ScreenHeader
        title='Paid Attention Settings'
        customHandle={() => navigation.goBack()}
      />
      <View className='p-4'>
        <View className='mb-[36px]'>
          <TextPrimary className='text-[13px] uppercase font-int-regular text-[#FFFFFFCC] mb-[14px]'>
            Paid attention
          </TextPrimary>
          <View className='flex-col rounded-2xl bg-dm-primary '>
            {MENU_ITEMS.map((item, index) => (
              <BottomButton
                key={item.title}
                item={item}
                index={index}
                length={MENU_ITEMS.length}
              />
            ))}
          </View>
        </View>
        <View>
          <TextPrimary className='text-[13px] uppercase font-int-regular text-[#FFFFFFCC] mb-[14px]'>
            Watch & EARN
          </TextPrimary>
          <View className='items-center justify-center'>
            {MENU_ITEMS_2.map((item, index) => (
              <BottomButton
                key={item.title}
                item={item}
                index={index}
                length={MENU_ITEMS_2.length}
              />
            ))}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default AttentionPriceMessageScreen;
