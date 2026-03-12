import React from 'react';
import { Text, TextProps } from 'react-native';
import HeadlineStyles from './HeadlineStyles';


type HeadlineVariant = keyof typeof HeadlineStyles;

interface Props extends TextProps {
  children: React.ReactNode;
  variant?: HeadlineVariant;
}

function Headline({
  children,
  className,
  variant = 'medium',
  ...rest
}: Props) {
  return (
    <Text
      className={`${HeadlineStyles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </Text>
  );
}

export default Headline;
