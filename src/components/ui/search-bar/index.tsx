import React, { memo, useRef } from 'react';
import {
  TextInput,
  View,
  ViewProps,
  TouchableOpacity,
  Text,
  Keyboard
} from 'react-native';
import { AnimatePresence, MotiView } from 'moti';

import { COLORS } from 'lib/colors';
import IconButton from 'components/icon-button';
import SearchIcon from 'assets/svgs/search-feed/search.svg';
import FilterIcon from 'assets/svgs/search-feed/filter.svg';

const hitSlop = {
  top: 5,
  bottom: 5,
  left: 10,
  right: 10
};

interface Props extends ViewProps {
  value: string;
  handleValueChange: (value: string) => void;
  onPressFilter?: () => void;
  filterActive?: boolean;
  onCancel?: () => void;
  showCancelButton?: boolean;
  onFocus?: () => void;
  onSubmitEditing?: () => void;
  returnKeyType?: 'search' | 'done' | 'next' | 'go' | 'send';
  placeholder?: string;
}

function SearchBar({
  value,
  handleValueChange,
  onPressFilter,
  filterActive,
  onCancel,
  showCancelButton = false,
  onFocus,
  onSubmitEditing,
  returnKeyType = 'search',
  placeholder = 'Search',
  className,
  ...rest
}: Props) {
  const inputRef = useRef<TextInput>(null);

  function handleCancelPress() {
    handleValueChange('');
    inputRef.current?.blur();
    Keyboard.dismiss();
    if (onCancel) {
      onCancel();
    }
  }

  return (
    <View className={`flex-row items-center ${className || ''}`} {...rest}>
      <MotiView
        from={{ flex: 1 }}
        animate={{ flex: showCancelButton ? 0.99 : (value ? 0.99 : 1) }}
        transition={{ flex: { type: 'timing', duration: 200 } }}>
        <View
          style={{ backgroundColor: COLORS.searchInputBg }}
          className={`
          flex-row h-12 items-center border rounded-full px-3
          ${value || showCancelButton ? 'border-[#2869C3]' : 'border-[#2B2E43]'}
        `}>
          <SearchIcon color='white' />
          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={handleValueChange}
            onFocus={onFocus}
            onSubmitEditing={onSubmitEditing}
            returnKeyType={returnKeyType}
            className='flex-1 text-[16px] leading-[18px] font-inter font-medium text-white px-2'
            placeholder={placeholder}
            placeholderTextColor={COLORS.gray50}
            autoCapitalize='none'
            hitSlop={hitSlop}
          />
          {onPressFilter && (
            <IconButton onPress={onPressFilter} className='mr-2'>
              <FilterIcon color={filterActive ? '#2869C3' : 'white'} />
            </IconButton>
          )}
        </View>
      </MotiView>

      <AnimatePresence>
        {(showCancelButton || !!value) && (
          <MotiView
            from={{ opacity: 0, translateX: 8 }}
            animate={{ opacity: 1, translateX: 0 }}
            exit={{ opacity: 0, translateX: 8 }}
            transition={{
              opacity: { type: 'timing', duration: 200 },
              translateX: { type: 'timing', duration: 200 }
            }}>
            <TouchableOpacity
              onPress={handleCancelPress}
              hitSlop={hitSlop}
              className='ml-2'>
              <Text
                style={{
                  includeFontPadding: false,
                  textAlignVertical: 'center',
                  lineHeight: 16
                }}
                className='font-inter text-[16px] font-medium text-white'>
                Cancel
              </Text>
            </TouchableOpacity>
          </MotiView>
        )}
      </AnimatePresence>
    </View>
  );
}

export default memo(SearchBar);
