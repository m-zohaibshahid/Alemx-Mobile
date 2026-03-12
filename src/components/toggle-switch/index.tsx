import React, { useEffect, useRef } from 'react';
import { TouchableOpacity, Animated } from 'react-native';

const ToggleSwitch = ({
  value,
  onToggle,
  isLight,
  disabled,
}: {
  value: boolean;
  onToggle: () => void;
  isLight?: boolean;
  disabled?: boolean;
}) => {
  const animatedValue = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: value ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [value]);

  const toggleSwitch = () => {
    if (disabled) return;
    onToggle();
  };

  return (
    <TouchableOpacity
      activeOpacity={disabled ? 1 : 0.7}
      disabled={disabled}
      onPress={toggleSwitch}
      className={`w-8 h-5 rounded-full p-0.5 ${value ? 'bg-[#b5251b]' : isLight ? 'bg-blue-3' : 'bg-[#3a3c3d]'} ${disabled ? 'opacity-40' : ''}`}>
      <Animated.View
        style={{
          transform: [
            {
              translateX: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 11.5],
              }),
            },
          ],
        }}
        className="w-4 h-4 rounded-full bg-dark-blue-2"
      />
    </TouchableOpacity>
  );
};

export default ToggleSwitch;
