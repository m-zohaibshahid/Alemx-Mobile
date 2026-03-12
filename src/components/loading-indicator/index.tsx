import React from 'react';
import { ActivityIndicator, ActivityIndicatorProps } from 'react-native';

import { COLORS } from 'lib/colors';


function LoadingIndicator({ size = 50, ...rest}: ActivityIndicatorProps) {
  return (
    <ActivityIndicator
      size={size}
      color={COLORS.primary}
      {...rest}
    />
  );
}

export default LoadingIndicator;
