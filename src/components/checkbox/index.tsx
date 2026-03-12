import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';

import { COLORS } from 'lib/colors';
import CheckIcon from 'assets/svgs/check-small.svg';

interface Props extends TouchableOpacityProps {
  checked: boolean;
  borderColor?: string;
  checkColor?: string;
}

function Checkbox({ className, checked, borderColor, checkColor = COLORS.black, ...rest }: Props) {
  return (
    <TouchableOpacity
      hitSlop={10}
      className={`
        w-5 h-5 items-center justify-center border-2
        ${checked ? 'bg-red border-red' : 'border-brdr-primary-lm'}
      `}
      style={borderColor && !checked ? { borderColor } : undefined}
      {...rest}
    >
      {checked && (
        <CheckIcon
          width={16}
          height={16}
          fill={checkColor}

        />
      )}
    </TouchableOpacity>
  );
}

export default Checkbox;