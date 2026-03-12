import React from 'react';
import { TouchableOpacity } from 'react-native';
import type { Asset } from 'react-native-image-picker';

import StyledFastImage from 'components/styled/fast-image';
import CameraIcon from 'assets/svgs/camera.svg';

interface GroupPhotoPickerProps {
  photo?: Asset | string;
  onPress: () => void;
}

export function GroupPhotoPicker({
  photo,
  onPress
}: GroupPhotoPickerProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className='w-32 h-32 rounded-full items-center justify-center overflow-hidden'
      style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
      {photo ? (
        <StyledFastImage
          className='w-full h-full'
          source={{ uri: typeof photo === 'string' ? photo : photo.uri }}
        />
      ) : (
        <CameraIcon color='white' width={40} height={40} />
      )}
    </TouchableOpacity>
  );
}

