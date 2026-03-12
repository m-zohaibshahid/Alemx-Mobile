import { useRef, useState } from 'react';

import {
  Animated,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ScreenHeader from 'components/screen-header';

import VisaIcon from 'assets/svgs/visa.svg';
import ArrowIcon from 'assets/svgs/arrow-down.svg';
import BitcoinIcon from 'assets/svgs/bitcoin-circle.svg';

function RefundCompanyScreen() {
  const [isOpen, setIsOpen] = useState(false);
  const animationValue = useRef(new Animated.Value(0)).current;
  const tempBankData = [
    {
      img: <VisaIcon />,
      card: '1234'
    },
    {
      img: <VisaIcon />,
      card: '5678'
    }
  ];

  const tempCryptoData = [
    {
      img: <BitcoinIcon width={24} height={24} />,
      title: 'Bitcoin 1',
      desr: 'BTC',
      balance: '123'
    },
    {
      img: <BitcoinIcon width={24} height={24} />,
      title: 'Bitcoin 2',
      desr: 'BTC',
      balance: '123'
    },
    {
      img: <BitcoinIcon width={24} height={24} />,
      title: 'Bitcoin 3',
      desr: 'BTC',
      balance: '123'
    },
    {
      img: <BitcoinIcon width={24} height={24} />,
      title: 'Bitcoin 4',
      desr: 'BTC',
      balance: '123'
    }
  ];

  function toggleDropdown() {
    Animated.timing(animationValue, {
      toValue: isOpen ? 0 : 1,
      duration: 300,
      useNativeDriver: false
    }).start();
    setIsOpen(!isOpen);
  }

  const dropdownHeight = animationValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 300]
  });

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <ScreenHeader title='Refund' />
      <View className='w-full flex-1 px-4 pb-8'>
        <View className='bg-dm-primary w-full h-full rounded-2xl border border-gray-2 px-4 pb-4 pt-8'>
          <View className='flex-1'>
            <Text className='font-inter font-semibold text-6xl text-lm-primary text-center'>
              $ 300
            </Text>
            <Text className='font-inter font-normal text-[12px] text-gray-12 text-center mt-2'>
              REFUND AMOUNT
            </Text>
            <View className='flex-row mt-8'>
              <Text className='font-inter font-normal text-[12px] text-lm-primary mr-2 mt-[23px]'>
                Refund to
              </Text>
              <View className='relative flex-1'>
                <TouchableOpacity
                  className='h-16 bg-primary-bg border border-gray-2 rounded-lg w-full flex-row items-center justify-between px-4'
                  onPress={toggleDropdown}>
                  <VisaIcon />
                  <Text className='font-inter font-bold text-[12px] text-gray-12'>
                    **** 1234
                  </Text>
                  <Text className='font-inter font-semibold text-[14px] text-lm-primary'>
                    $ 12,238.69
                  </Text>
                  <View className={`${isOpen ? 'rotate-180' : 'rotate-0'}`}>
                    <ArrowIcon color='#717171' />
                  </View>
                </TouchableOpacity>
                <Animated.View
                  style={[{ height: dropdownHeight }]}
                  className={`overflow-hidden mt-[6px] bg-primary-bg rounded-lg ${
                    isOpen && 'border border-gray-2'
                  }`}>
                  <ScrollView
                    className='pb-[100px] px-4'
                    contentContainerStyle={{
                      rowGap: 16
                    }}
                    nestedScrollEnabled={true}>
                    <View className='pt-5'>
                      <Text className='font-poppins font-normal text-[12px] text-lm-primary'>
                        BANK
                      </Text>
                      <View className='border-b border-gray-2 mt-4'>
                        {tempBankData.map((item, index) => (
                          <TouchableOpacity
                            key={index}
                            className='p-4 border-t border-gray-2 flex-row items-center justify-between'>
                            {item.img}
                            <View className='flex-row items-start'>
                              <Text className='font-inter font-bold text-[12px] text-lm-primary'>
                                ****
                              </Text>
                              <Text className='font-inter font-bold text-[12px] text-lm-primary'>
                                {item.card}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                    <View>
                      <Text className='font-poppins font-normal text-[12px] text-lm-primary mt-6'>
                        CRYPTO
                      </Text>
                      <View className='border-b border-gray-2 mt-4'>
                        {tempCryptoData.map((item, index) => (
                          <TouchableOpacity
                            key={index}
                            className='p-4 border-t border-gray-2 flex-row items-center justify-between'>
                            <View className='flex-row items-center'>
                              {item.img}
                              <View className='ml-3'>
                                <Text className='font-inter font-light text-[12px] text-lm-primary'>
                                  {item.title}
                                </Text>
                                <Text className='font-inter font-bold text-[12px] text-lm-primary'>
                                  {item.desr}
                                </Text>
                              </View>
                            </View>
                            <View className='flex-row items-start'>
                              <Text className='font-inter font-bold text-[12px] text-lm-primary'>
                                ****
                              </Text>
                              <Text className='font-inter font-bold text-[12px] text-lm-primary'>
                                {item.balance}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  </ScrollView>
                </Animated.View>
              </View>
            </View>
          </View>
          <TouchableOpacity className=' bg-red-1 rounded-lg justify-center items-center h-[49px]'>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              SUBMIT
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

export default RefundCompanyScreen;
