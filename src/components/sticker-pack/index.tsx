import React from 'react';
import { TouchableOpacity, TouchableOpacityProps, View } from 'react-native';

import StyledFastImage from 'components/styled/fast-image';
import type { StickerPack as StickerPackType } from 'types/base/StickerPack';
import LockIcon from 'assets/svgs/lock-sec.svg';


interface Props extends TouchableOpacityProps {
  pack: StickerPackType;
}

function StickerPack({ pack, className, ...rest }: Props) {
  return (
    <TouchableOpacity
      activeOpacity={0.5}
      className={`w-16 h-16 relative items-center justify-center ${className}`}
      {...rest}
    >
      <StyledFastImage
        source={{ uri: pack.pack_img }}
        className={`w-10 h-10 ${pack.bought ? 'opacity-100' : 'opacity-50'}`}
      />
      {!pack.bought && (
        <View className='absolute top-4 right-3 z-99'>
          <LockIcon />
        </View>
      )}
    </TouchableOpacity>
  );
}

export default StickerPack;
