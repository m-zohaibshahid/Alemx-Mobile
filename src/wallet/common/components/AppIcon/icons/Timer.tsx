import * as React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';
import type { SvgProps } from 'react-native-svg';

function SvgTimer({ color, ...rest }: SvgProps) {
  return (
    <Svg width="24" height="24" viewBox="0 0 24 24" {...rest} fill="none">
      {/* Outer circular arrow */}
      <Path
        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      {/* Arrow head */}
      <Path
        d="M22 8V2h-6"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Clock center */}
      <Circle cx="12" cy="12" r="1" fill={color} />
      {/* Clock hands */}
      <Path
        d="M12 7V12L15 14"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
export default SvgTimer;

