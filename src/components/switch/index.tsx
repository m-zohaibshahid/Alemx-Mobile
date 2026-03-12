import React, { useEffect } from 'react';
import {
  View,
  Easing,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { COLORS } from 'lib/colors';


interface Props {
  value: boolean;
  onChange: () => void;
  onColor?: string;
  offColor?: string;
}

function Switch({
  value,
  onChange,
  onColor = COLORS.primary,
  offColor = COLORS.gray20,
}: Props) {
  const animatedValue = new Animated.Value(0);

  const moveToggle = animatedValue.interpolate({
    inputRange: [-0.2, 0.9],
    outputRange: [0, 20],
  });

  const color = value ? onColor : offColor;

  useEffect(() => {
    animatedValue.setValue(value ? 0 : 1);

    Animated.timing(animatedValue, {
        toValue: value ? 1 : 0,
        duration: 300,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start();
  }, [value])

  return (
    <TouchableOpacity onPress={onChange} activeOpacity={1}>
      <View
        className='w-12 h-[28px] rounded-[16px] justify-center'
        style={{ backgroundColor: color }}
      >
        <Animated.View
          className='w-5 h-5 bg-txt-dm-primary rounded-xl'
          style={{
            shadowColor: '#000',
            shadowOffset: {
              width: 0,
              height: 2,
            },
            shadowOpacity: 0.2,
            shadowRadius: 2.5,
            elevation: 1.5,
            marginLeft: moveToggle,
          }}
        />
      </View>
    </TouchableOpacity>
  );
}

export default Switch;
