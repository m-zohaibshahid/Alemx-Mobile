import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';
import FastImage, { Source } from 'react-native-fast-image';

import StyledFastImage from 'components/styled/fast-image';


interface Props extends TouchableOpacityProps {
  source: Source;
  iconClassName?: string;
}

function SocialButton({
  source,
  className,
  iconClassName,
  ...rest
}: Props) {
  return (
    <TouchableOpacity
      className={`w-14 h-14 rounded-full items-center justify-center bg-dm-tertiary ${className}`}
      {...rest}
    >
      <StyledFastImage
        source={source}
        resizeMode={FastImage.resizeMode.contain}
        className={`${iconClassName ?? 'w-6 h-6'}`}
      />
    </TouchableOpacity>
  );
}

export default SocialButton;
