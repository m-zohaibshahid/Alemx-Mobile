import React from 'react';
import { Text, TextProps } from 'react-native';


interface Props extends TextProps {
  children: React.ReactNode;
}

function TextSecondary({ children, className, ...rest }: Props) {
  return (
    <Text
      className={`text-base font-int-regular text-txt-dm-secondary ${className}`}
      {...rest}
    >
      {children}
    </Text>
  );
}

export default TextSecondary;
