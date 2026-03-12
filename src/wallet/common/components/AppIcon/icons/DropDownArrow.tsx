import * as React from 'react';
import Svg, { Path } from 'react-native-svg';
import type { SvgProps } from 'react-native-svg';

function DropDownSvg({ color = 'white', ...rest }: SvgProps) {
    return (
        <Svg width="13" height="8" viewBox="0 0 13 8" fill="none" {...rest}>
            <Path
                d="M12.3535 0.353515L6.35352 6.35352L0.353515 0.353515"
                stroke={color}
                fill='none'
            />
        </Svg>
    );
}

export default DropDownSvg;
