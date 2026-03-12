import React from 'react';
import { View, ViewProps } from 'react-native';
import FastImage, { Source } from 'react-native-fast-image';

import CachedImage from 'components/cachedImage/CachedImage';
import { UserCategory } from 'types/common/UserCategorization';
import { USER_CATEGORIZATION_COLORS } from 'lib/user-categorization';

const DEFAULT_AVATAR_LOCAL = require('assets/images/avatard.webp');

interface Props extends ViewProps {
  source?: Source | undefined;
  children?: React.ReactNode;
  category: UserCategory;
}

function UserAvatar({
  source,
  className,
  children,
  category,
  ...rest
}: Props) {
  const rawUri = source && typeof source === 'object' && 'uri' in source ? source.uri : '';
  const imageUri =
    (Array.isArray(rawUri) ? (rawUri[0] ?? '') : typeof rawUri === 'string' ? rawUri : '') || '';

  return (
    <View
      className={`
        w-11 h-11 rounded-full items-center justify-center overflow-hidden
        ${className}
      `}
      style={{
        borderWidth: 3,
        borderColor: category ? USER_CATEGORIZATION_COLORS[category] : USER_CATEGORIZATION_COLORS.GRAY,
      }}
      {...rest}
    >
      <CachedImage
        uri={imageUri}
        fallbackSource={DEFAULT_AVATAR_LOCAL}
        resizeMode={FastImage.resizeMode.cover}
        style={{ width: '100%', height: '100%' }}
        showLoader={false}
      />
      {children}
    </View>
  );
}

export default UserAvatar;
