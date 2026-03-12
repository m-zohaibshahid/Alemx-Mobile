import React, { useState } from 'react';
import { View, Text, TextInput, Switch } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming
} from 'react-native-reanimated';
import TextPrimary from 'components/typography/text-primary';
import ToggleSwitch from 'components/toggle-switch';

interface MonetizationItemProps {
  option: {
    id: string;
    label: string;
    description: string;
    Icon: React.ComponentType<{
      width?: number;
      height?: number;
      color?: string;
    }>;
  };
  state: Record<string, { enabled: boolean; price: string | null }>;
  setState: React.Dispatch<React.SetStateAction<Record<string, { enabled: boolean; price: string | null }>>>;
  toggle?: (id: keyof typeof state, isEnabled: boolean) => Promise<void> | void;
  onPriceChange?: (id: string, price: string) => void;
}

const MonetizationItem = ({
  option,
  state,
  setState,
  toggle,
  onPriceChange
}: MonetizationItemProps) => {
  const isEnabled = state[option.id]?.enabled ?? false;
  const [showInput, setShowInput] = useState(false);

  const handleToggle = () => {
    const newEnabledState = !isEnabled;

    if (!newEnabledState) {
      setState(prev => ({
        ...prev,
        [option.id]: {
          ...prev[option.id],
          enabled: false,
          price: null
        }
      }));

      setShowInput(false);

      if (toggle) {
        toggle(option.id as keyof typeof state, false);
      }

      return;
    }
    setState(prev => ({
      ...prev,
      [option.id]: {
        ...prev[option.id],
        enabled: true,
        price: prev[option.id]?.price ?? ''
      }
    }));
    setShowInput(true);
  };

  const handlePriceChange = (price: string) => {
    console.log('💬 MonetizationItem handlePriceChange:', option.id, price);

    setState(prev => ({
      ...prev,
      [option.id]: {
        ...prev[option.id],
        price: price || null,
        enabled: prev[option.id]?.enabled ?? false
      }
    }));

    if (onPriceChange) {
      console.log('📞 Calling parent onPriceChange');
      onPriceChange(option.id, price);
    }
  };

  const handleSubmitEditing = () => {
    setShowInput(false);
    if (toggle && isEnabled && state[option.id]?.price) {
      toggle(option.id as keyof typeof state, true);
    }
  };

  const animationStyle = useAnimatedStyle(() => ({
    height: withTiming(isEnabled && showInput ? 140 : 90, { duration: 300 }),
    overflow: 'hidden'
  }));

  return (
    <Animated.View
      className='bg-[#181A2A] rounded-2xl p-4 mb-4'
      style={animationStyle}>
      <View className='items-start'>
        <View className='flex-row items-center justify-between w-full'>
          <option.Icon width={24} height={24} color='#FFFFFF' />
          <View className='ml-4 flex-1'>
            <TextPrimary className='text-lg font-[500]'>
              {option.label}
            </TextPrimary>
          </View>
          <View className='flex-row items-center'>
            <TextPrimary
              className={`text-lg font-[500] mr-3 ${state[option.id]?.price
                  ? 'text-txt-dm-primary'
                  : 'text-txt-dm-secondary'
                }`}>
              {state[option.id]?.price ? `$${state[option.id]?.price}` : 'Free'}
            </TextPrimary>
            <ToggleSwitch
              onToggle={handleToggle}
              value={isEnabled}
              disabled={option.id === 'audioCall' || option.id === 'videoCall'}
            />
          </View>
        </View>
        <Text className='text-[15px] text-gray-400 mt-1'>
          {option.description}
        </Text>
      </View>
      {isEnabled && showInput && (
        <View style={{ width: '100%', paddingTop: 12 }}>
          <TextInput
            placeholder='Enter price'
            placeholderTextColor='#6E7191'
            className='text-white text-2xl h-12 bg-transparent rounded-lg'
            keyboardType='numeric'
            value={state[option.id]?.price ?? ''}
            onChangeText={handlePriceChange}
            onSubmitEditing={handleSubmitEditing}
            onBlur={() => {
              setShowInput(false);
            }}
            blurOnSubmit={false}
            returnKeyType='done'
            selectionColor='red'
            autoFocus={true}
          />
        </View>
      )}
    </Animated.View>
  );
};

export default MonetizationItem;