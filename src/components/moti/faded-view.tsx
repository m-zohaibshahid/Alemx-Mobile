import React from 'react';
import { ViewProps } from 'react-native';
import { MotiView, MotiProps } from 'moti';
import { ANIMATE_OPACITY_PROPS } from 'lib/moti-variants';

type Props = MotiProps & ViewProps;

function FadedView({ children, className, ...rest }: Props) {
  return (
    // @ts-ignore
    <MotiView {...ANIMATE_OPACITY_PROPS} {...rest}>
      {children}
    </MotiView>
  );
}

export default FadedView;
