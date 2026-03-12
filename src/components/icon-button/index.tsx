import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';
import IconButtonStyles from './ButtonStyles';


interface Props extends TouchableOpacityProps {
  rounded?: boolean;
  children: React.ReactNode;
}

function IconButton({
  children,
  className,
  rounded = false,
  ...rest
}: Props) {
  return (
    <TouchableOpacity
      className={`${IconButtonStyles.default} ${rounded && IconButtonStyles.rounded} ${className}`}
      {...rest}
    >
      {children}
    </TouchableOpacity>
  );
}

export default IconButton;
