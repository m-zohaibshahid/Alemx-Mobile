import React from 'react';
import { View, ViewProps } from 'react-native';
import FastImage, { Source } from 'react-native-fast-image';

import CachedImage from 'components/cachedImage/CachedImage';

const defaultAvatarSource = require('assets/images/avatard.webp');


interface Props extends ViewProps {
  source?: Source | undefined;
  children?: React.ReactNode;
}

function Avatar({
  source,
  className,
  children,
  ...rest
}: Props) {
  const imageUri = (source && typeof source === 'object' && 'uri' in source ? source.uri : '') || '';

  return (
    <View
      className={`
        w-11 h-11 rounded-full items-center justify-center overflow-hidden
        ${className}
      `}
      {...rest}
    >
      <CachedImage
        uri={imageUri}
        fallbackSource={defaultAvatarSource}
        resizeMode={FastImage.resizeMode.cover}
        style={{ width: '100%', height: '100%' }}
        showLoader={false}
      />
      {children}
    </View>
  );
}

export default Avatar;
