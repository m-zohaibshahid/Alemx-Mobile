import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';
import TextLink from 'components/typography/text-link';

interface Props extends TouchableOpacityProps {
  children: React.ReactNode;
}

function TextButton({ children, className, ...rest }: Props) {
  return (
    <TouchableOpacity {...rest} className={className}>
      <TextLink>{children}</TextLink>
    </TouchableOpacity>
  );
}

export default TextButton;
