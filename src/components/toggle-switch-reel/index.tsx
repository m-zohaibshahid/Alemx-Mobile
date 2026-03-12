import React, { useEffect, useRef } from 'react';
import { TouchableOpacity, Animated } from 'react-native';

function ToggleSwitchReel({
  value,
  onToggle,
  index
}: {
  value: boolean;
  onToggle: (value: number) => void;
  index: number;
}) {
  const animatedValue = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: value ? 1 : 0,
      duration: 200,
      useNativeDriver: false
    }).start();
  }, [value]);

  function toggleSwitch() {
    onToggle(index);
  }

  return (
    <TouchableOpacity
      onPress={toggleSwitch}
      className={`w-[50px] h-[30px] rounded-full p-[3px] ${
        value ? 'bg-red-11' : 'bg-blue-19'
      }`}>
      <Animated.View
        style={{
          transform: [
            {
              translateX: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 50 - 24 - 6]
              })
            }
          ]
        }}
        className={`w-6 h-6 rounded-full ${
          value ? 'bg-lm-primary' : 'bg-gray-12'
        }`}
      />
    </TouchableOpacity>
  );
}

export default ToggleSwitchReel;
