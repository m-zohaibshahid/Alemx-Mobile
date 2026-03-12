import React from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';
import { Control, useController } from 'react-hook-form';
import { COLORS } from 'lib/colors';
import TextSecondary from 'components/typography/text-secondary';

/* eslint-disable  @typescript-eslint/no-explicit-any */
interface Props extends TextInputProps {
  name: string;
  control: Control<any>;
  label?: string;
  st?: string;
}

function TextInputMultiline({
  name,
  control,
  label,
  className,
  st,
  ...rest
}: Props) {
  const { field } = useController({
    name,
    control,
  });

  return (
    <View className={`${st}`}>
      {!!label && (
        <Text className="mb-2 font-inter text-xs font-normal text-gray-5">
          {label}
        </Text>
      )}
      <TextInput
        multiline
        numberOfLines={5}
        textAlignVertical="top"
        value={field.value}
        onChangeText={field.onChange}
        underlineColorAndroid="transparent"
        placeholderTextColor={COLORS.dartWhite}
        placeholder="Your message"
        className={`
          h-[168px] font-inter text-sm font-normal border border-gray-2 rounded-lg bg-primary-bg py-4 px-5 text-lm-primary
          dark:bg-dark-bg-light dark:border-dark-bg-light dark:text-white 
          focus:border-primary
          ${className}
        `}
        {...rest}
      />
    </View>
  );
}

export default TextInputMultiline;
