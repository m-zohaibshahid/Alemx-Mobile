import * as React from 'react';
import Svg, { Path } from 'react-native-svg';
import type { SvgProps } from 'react-native-svg';

function SvgArrowUp({ color = 'white', ...rest }: SvgProps) {
  return (
    <Svg width="14" height="18" viewBox="0 0 14 18" fill="none" {...rest}>
      <Path
        d="M6.75 0.749999L0.750001 6.75M6.75 0.749999L12.75 6.75M6.75 0.749999L6.75 11.25M6.75 16.75L6.75 14.25"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default SvgArrowUp;
