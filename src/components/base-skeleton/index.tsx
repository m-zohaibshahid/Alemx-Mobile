import React from 'react';
import { View, ViewProps } from 'react-native';
import { Skeleton } from 'moti/skeleton';
import type { MotiSkeletonProps } from 'moti/build/skeleton/types';

import useSkeletonCommonProps from 'hooks/useSkeletonProps';


type SkeletonPropsType = Pick<MotiSkeletonProps, 'width' | 'height' | 'radius'> & ViewProps

function BaseSkeleton({
  width,
  height,
  radius,
  className,
  ...rest
}: SkeletonPropsType) {
  const SkeletonCommonProps = useSkeletonCommonProps();

  return (
    <View className={`w-full ${className}`} {...rest}>
      <Skeleton
        show
        width={width ?? '100%'}
        height={height ?? '100%'}
        radius={radius ?? 10}
        {...SkeletonCommonProps}
      />
    </View>
  );
}

export default BaseSkeleton;
