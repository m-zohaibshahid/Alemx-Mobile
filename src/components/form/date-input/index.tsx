import React from 'react';
import { Text, Pressable } from 'react-native';
import { FieldError } from 'react-hook-form';
import DatePicker, { DatePickerProps } from 'react-native-date-picker';

import { getFullDate } from 'lib/utils/date';
import Caption from 'components/typography/caption';

interface Props extends DatePickerProps {
  togglePicker: () => void;
  selectedDate?: Date | null;
  error?: FieldError | undefined;
  endIcon?: React.JSX.Element;
  wrapperClassname?: string;
}

function DateInput({
  error,
  selectedDate,
  togglePicker,
  endIcon,
  wrapperClassname,
  ...rest
}: Props) {
  return (
    <>
      <Pressable
        onPress={togglePicker}
        className={`
          flex-row items-center w-full h-14 border border-brdr-primary-lm rounded-2xl justify-between
          ${rest.open && 'border-primary'}
          ${error && 'border-red'}
          ${wrapperClassname}
        `}>
        <Text
          className={`
            text-base text-txt-dm-secondary font-int-medium pl-4
            ${selectedDate && 'text-txt-dm-primary'}
          `}>
          {selectedDate ? getFullDate(selectedDate) : 'Date of birth'}
        </Text>
        {endIcon && endIcon}
      </Pressable>
      {error && <Caption className='mt-1'>{error.message}</Caption>}
      <DatePicker modal mode='date' {...rest} />
    </>
  );
}

export default DateInput;
