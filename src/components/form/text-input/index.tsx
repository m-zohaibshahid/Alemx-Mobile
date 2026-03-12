import React, { useRef } from 'react';
import {
  View,
  Pressable,
  TextInputProps,
  TextInput as Input
} from 'react-native';
import { Control, FieldError, useController } from 'react-hook-form';

import { COLORS } from 'lib/colors';
import useToggle from 'hooks/useToggle';
import Caption from 'components/typography/caption';
import TextPrimary from 'components/typography/text-primary';

interface Props extends TextInputProps {
  name: string;
  control: Control<any>;
  error?: FieldError | undefined;
  apiError?: string | null;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  label?: string;
  labelClassName?: string;
  wrapperClassName?: string;
}

function TextInput({
  name,
  label,
  control,
  error,
  apiError,
  endIcon,
  startIcon,
  className,
  labelClassName,
  wrapperClassName,
  ...rest
}: Props) {
  const ref = useRef<Input>(null);
  const [focused, toggleFocused] = useToggle(false);

  const { field } = useController({
    name,
    control
  });

  return (
    <View>
      {!!label && (
        <TextPrimary className={`mb-2 ${labelClassName}`}>{label}</TextPrimary>
      )}
      <Pressable
        onPress={ref.current?.focus}
        className={`
          flex-row items-center w-full h-14 border border-brdr-primary-lm rounded-2xl mb-3 bg-[#FFFFFF0D]
          ${focused && 'border-blue-15'}
          ${error && 'mb-1.5'}
          ${wrapperClassName}
        `}
        style={{
          borderColor: (error || apiError) ? '#FF8000' : focused ? '#3B82F6' : '#FFFFFF1A'
        }}>
        {startIcon && (
          <View className='w-10 h-full justify-center pl-4'>{startIcon}</View>
        )}
        <Input
          ref={ref}
          onBlur={toggleFocused}
          onFocus={toggleFocused}
          value={field.value}
          onChangeText={field.onChange}
          placeholderTextColor={COLORS.txtDmSecondary}
          className={`
            flex-1 h-full text-base leading-5 text-txt-dm-primary font-int-medium
            ${!startIcon && 'pl-4'}
            ${!endIcon && 'pr-4'}
            ${className}
          `}
          {...rest}
        />
        {endIcon}
      </Pressable>
      {error && <Caption className='mb-2'>{error.message}</Caption>}
    </View>
  );
}

export default TextInput;
