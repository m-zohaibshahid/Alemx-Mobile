import { Text, TouchableOpacity, View } from 'react-native';
import { BlurView } from '@react-native-community/blur';

import { formatSortReelsType } from 'lib/utils/format-types-reels';
import { IS_IOS } from 'lib/constants/platform';

import TickIcon from 'assets/svgs/tickIcon.svg';

interface ReelsDropDownProps {
  data: {
    title: string;
    svg?: React.JSX.Element;
    onPress: () => void;
    customColor?: string;
  }[];
  activeTab?: string;
  blurType?: 'dark' | 'light' | 'xlight';
}

function ReelsDropDown({
  data,
  activeTab,
  blurType = 'dark'
}: ReelsDropDownProps) {
  return IS_IOS ? (
    <View className='bg-gray-800 overflow-hidden rounded-2xl'>
      <BlurView
        blurType={blurType}
        blurAmount={20}
        style={{
          borderRadius: 16,
          overflow: 'hidden',
          backgroundColor: 'rgba(0, 0, 0, 0.025)'
        }}>
        {data.map((item, index) => (
          <TouchableOpacity
            key={index}
            className={`flex-row items-center justify-between h-10 px-4 ${
              index !== data.length - 1 && 'border-b border-gray-2'
            }`}
            onPress={item.onPress}>
            <View className='flex-row items-center'>
              {item.svg && <View className='mr-4'>{item.svg}</View>}
              <Text
                className={`font-normal text-base font-inter ${
                  item.customColor ? item.customColor : 'text-lm-primary'
                }`}>
                {formatSortReelsType(item.title)}
              </Text>
            </View>
            {activeTab === item.title && (
              <TickIcon color='white' />
            )}
          </TouchableOpacity>
        ))}
      </BlurView>
    </View>
  ) : (
    <View className='bg-gray-800 overflow-hidden rounded-2xl'>
      {data.map((item, index) => (
        <TouchableOpacity
          key={index}
          className={`flex-row items-center justify-between h-10 px-4 ${
            index !== data.length - 1 && 'border-b border-gray-2'
          }`}
          onPress={item.onPress}>
          <View className='flex-row items-center'>
            {item.svg && <View className='mr-4'>{item.svg}</View>}
            <Text className='font-normal text-base text-lm-primary font-inter'>
              {formatSortReelsType(item.title)}
            </Text>
          </View>
          {activeTab === item.title && (
            <TickIcon color='white' />
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default ReelsDropDown;
