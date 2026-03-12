import React, {useMemo} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';

import {isTablet} from 'lib/utils/is-tablet';
import StyledFastImage from 'components/styled/fast-image';
import TextSecondary from 'components/typography/text-secondary';
import {MyProfileStackScreenProps} from 'types/navigation';

interface Props {
  imageUrl: string | undefined;
}

function ProfilePictures({imageUrl}: Props) {
  const {navigate} =
    useNavigation<MyProfileStackScreenProps<'Profile'>['navigation']>();

  const isTabletDevice = useMemo(() => isTablet(), []);

  function handleNavigateGallery() {
    navigate('ImageGallery', {
      images: [imageUrl!],
    });
  }

  return (
    <View className="flex-1">
      {!!imageUrl && (
        <TouchableOpacity className="px-5" onPress={handleNavigateGallery}>
          <StyledFastImage
            source={{uri: imageUrl}}
            className={`
              w-1/3 rounded-[4px] overflow-hidden
              ${isTabletDevice ? 'h-[300px]' : 'h-[120px]'}
            `}
          />
        </TouchableOpacity>
      )}
      {!imageUrl && (
        <TextSecondary className="text-center">No results found</TextSecondary>
      )}
    </View>
  );
}

export default ProfilePictures;
