import React, { FC, useCallback, useMemo } from 'react';
import {
  AppView,
  AppText,
  AppInput,
  AppTouchable,
  useAppBottomDrawer,
  AppScrollView
} from '@app/wallet/common/components';
import { useAppTheme } from '@app/wallet/common/theme';
import DownSvg from 'assets/svgs/wallet/down.svg';

type DropdownFieldProps = {
  label: string;
  value: string;
  placeholder: string;
  options: Array<{ code: string; name?: string }>;
  onSelect: (value: string) => void;
  error?: string;
  width?: number | string;
};

export const DropdownField: FC<DropdownFieldProps> = ({ 
  label, 
  value, 
  placeholder, 
  options, 
  onSelect, 
  error, 
  width 
}) => {
  const { colors } = useAppTheme();
  const { openBottomDrawer, closeBottomDrawer } = useAppBottomDrawer();

  const handlePress = useCallback(() => {
    openBottomDrawer({
      title: label || `Select ${placeholder}`,
      body: (
        <AppScrollView 
          style={{ maxHeight: 400 }}
          showsVerticalScrollIndicator={true}
          nestedScrollEnabled={true}>
          <AppView>
            {options.map((option) => (
              <AppTouchable
                key={option.code}
                onPress={() => {
                  onSelect(option.code);
                  closeBottomDrawer();
                }}
                paddingVertical={12}
                paddingHorizontal={16}
                borderBottomWidth={1}
                borderBottomColor={colors.inputItemColor}>
                <AppText textStyle="regular_14_20">
                  {option.code} {option.name ? `(${option.name})` : ''}
                </AppText>
              </AppTouchable>
            ))}
          </AppView>
        </AppScrollView>
      ),
      closeOnBackdropPress: true,
    });
  }, [label, placeholder, options, onSelect, openBottomDrawer, closeBottomDrawer, colors]);

  const displayValue = useMemo(() => {
    const selected = options.find(opt => opt.code === value);
    return selected ? selected.code : '';
  }, [value, options]);

  const widthProp = typeof width === 'string' && width.includes('%') 
    ? width as `${number}%` 
    : typeof width === 'number' 
      ? width 
      : undefined;
  
  return (
    <AppView width={widthProp}>
      {label ? (
        <AppText
          textStyle="regular_12_18"
          color={colors.inputLabelColor}
          marginBottom={4}>
          {label}
        </AppText>
      ) : null}
      <AppTouchable onPress={handlePress} activeOpacity={0.9}>
        <AppInput
          value={displayValue}
          placeholder={placeholder}
          editable={false}
          rightContent={
            <AppView alignItems="center" justifyContent="center" style={{ alignSelf: 'center' }}>
              <DownSvg width={16} height={16} />
            </AppView>
          }
          isValid={!error}
          errorMessage={error}
        />
      </AppTouchable>
    </AppView>
  );
};
