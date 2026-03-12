import * as React from 'react';
import Svg, { Path } from 'react-native-svg';
import type { SvgProps } from 'react-native-svg';

function SvgSell({ color = 'white', ...rest }: SvgProps) {
  return (
    <Svg width="19" height="19" viewBox="0 0 19 19" fill="none" {...rest}>
      <Path
        d="M11.875 9.5H7.125"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <Path
        d="M5.54232 2.64248C6.70675 1.96889 8.05868 1.58337 9.50065 1.58337C13.8729 1.58337 17.4173 5.12779 17.4173 9.50004C17.4173 13.8723 13.8729 17.4167 9.50065 17.4167C5.1284 17.4167 1.58398 13.8723 1.58398 9.50004C1.58398 8.05807 1.9695 6.70614 2.64309 5.54171"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

export default SvgSell;
