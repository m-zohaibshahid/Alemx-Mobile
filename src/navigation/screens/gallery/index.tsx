import React from 'react';
import { View } from 'react-native';
import Gallery from 'react-native-awesome-gallery';

import IconButton from 'components/icon-button';
import StyledFastImage from 'components/styled/fast-image';
import type { MyProfileStackScreenProps } from 'types/navigation';
import CloseIcon from 'assets/svgs/close.svg';


function GalleryScreen({ route, navigation }: MyProfileStackScreenProps<'ImageGallery'>) {
  const images = route.params?.images;
  const initialIndex = route.params?.initialIndex ?? 0;

  function handleClosePress() {
    navigation.goBack();
  }

  return (
    <View className='flex-1 relative'>
      {images && images.length > 0 && (
        <Gallery
          data={images}
          disableVerticalSwipe
          renderItem={({ item }) => (
            <StyledFastImage
              source={{ uri: item }}
              resizeMode='contain'
              className='w-full h-full'
            />
          )}
        />
      )}
      <IconButton
        onPress={handleClosePress}
        className='absolute top-14 right-5 w-10 h-10 bg-secondary-bg rounded-full'
      >
        <CloseIcon />
      </IconButton>
    </View>
  );
}

export default GalleryScreen;
