import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';

import TextSecondary from 'components/typography/text-secondary';
import ArrowIcon from 'assets/svgs/arrow-down.svg';

interface Props extends TouchableOpacityProps {
  label?: string;
  textValue?: string;
  placeholder?: string;
}

function PickerInput({
  label,
  className,
  textValue,
  placeholder,
  ...rest
}: Props) {
  return (
    <>
      {!!label && <TextSecondary className="mb-2">{label}</TextSecondary>}
      <TouchableOpacity
        className={`flex-1 flex-row items-center justify-between h-14 px-5 border border-brdr-primary-lm rounded-xl ${className}`}
        {...rest}>
        <TextSecondary
          className={`
            capitalize font-int-medium text-sm
            ${!!textValue && 'text-txt-dm-primary text-base'}
          `}>
          {textValue || placeholder}
        </TextSecondary>
        <ArrowIcon color="#CDD0DB" />
      </TouchableOpacity>
    </>
  );
}

export default PickerInput;
