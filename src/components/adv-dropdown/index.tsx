import { useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import ArrowIcon from 'assets/svgs/arrow-down.svg';

interface AdvDropDownProps {
  value: string | null;
  handle: (value: string) => void;
  data: string[];
}

function AdvDropDown({ value, handle, data }: AdvDropDownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const animationValue = useRef(new Animated.Value(0)).current;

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
    outputRange: [0, 125]
  });

  return (
    <View>
      <TouchableOpacity
        className='h-12 bg-primary-bg border border-gray-2 rounded-lg pl-5 pr-4 flex-row justify-between items-center'
        onPress={toggleDropdown}>
        <Text
          className={`font-inter text-sm font-normal ${
            value ? 'text-lm-primary' : 'text-gray-12'
          }`}>
          {!value ? 'Select ...' : value}
        </Text>
        <View className={`${isOpen ? 'rotate-180' : 'rotate-270'}`}>
          <ArrowIcon color='#CDD0DB' />
        </View>
      </TouchableOpacity>
      <Animated.View
        style={[{ height: dropdownHeight }]}
        className={`overflow-hidden mt-[6px] bg-primary-bg rounded-lg ${
          isOpen && 'border border-gray-2'
        }`}>
        <ScrollView
          className='pb-[29px] pt-5 px-4'
          contentContainerStyle={{
            rowGap: 16
          }}
          nestedScrollEnabled={true}>
          {data.map((item, index) => (
            <TouchableOpacity
              onPress={() => {
                handle(item);
                toggleDropdown();
              }}
              key={index}
              className={`border-b border-blue-6 ${
                index === data.length - 1 && 'mb-[25px]'
              }`}>
              <Text className='font-inter font-medium text-[14px] text-gray-1 pb-4'>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

export default AdvDropDown;
