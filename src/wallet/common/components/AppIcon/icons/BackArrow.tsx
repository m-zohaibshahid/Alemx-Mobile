import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

function SvgBackArrow({ color = '#fff', ...props }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M15.5 19a1 1 0 01-.7-.29l-6.5-6.5a1 1 0 010-1.42l6.5-6.5a1 1 0 111.4 1.42L10.42 12l6.18 6.18A1 1 0 0115.5 19z"
        fill={color}
      />
    </Svg>
  );
}

export default SvgBackArrow;
