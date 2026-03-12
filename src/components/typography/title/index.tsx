import React from 'react';
import { Text, TextProps } from 'react-native';


interface Props extends TextProps {
  children: React.ReactNode;
}

function Title({ children, className, ...rest }: Props) {
  return (
    <Text
      className={`text-2xl font-int-medium text-txt-dm-primary ${className}`}
      {...rest}
    >
      {children}
    </Text>
  );
}

export default Title;