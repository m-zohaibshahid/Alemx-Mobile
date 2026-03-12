import React from 'react';
import {
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
} from 'react-native';
import { ButtonSizeStyles, ButtonStyles } from './ButtonStyles';


type ButtonVariant = keyof typeof ButtonStyles;
type ButtonSize = keyof typeof ButtonSizeStyles;

interface Props extends TouchableOpacityProps {
  size?: ButtonSize,
  variant?: ButtonVariant;
  children: React.ReactNode;
}

function Button({
  children,
  className,
  size = 'medium',
  variant = 'primary',
  ...rest
}: Props) {
  return (
    <TouchableOpacity
      className={`
        w-full flex-row justify-center items-center rounded-2xl
        ${ButtonSizeStyles[size].touchable}
        ${ButtonStyles[variant].touchable}
        ${rest.disabled && 'bg-[#1F243A]'}
        ${className}
      `}
      {...rest}
    >
      <Text
        className={`
          font-int-bold text-center
          ${ButtonSizeStyles[size].text}
          ${ButtonStyles[variant].text}
          ${rest.disabled && 'text-txt-dm-secondary'}
        `}
      >
        {children}
      </Text>
    </TouchableOpacity>
  );
}

export default Button;