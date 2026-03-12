import React, { memo } from 'react';
import { View } from 'react-native';
import StyledFastImage from 'components/styled/fast-image';
import IconButton from 'components/icon-button';
import BackIcon from 'assets/svgs/backArrowIcon.svg';

interface ProfileHeaderProps {
  wallpaper?: string;
  onBackPress: () => void;
}

const ProfileHeader = memo<ProfileHeaderProps>(({
  wallpaper,
  onBackPress,
}) => {
  return (
    <View>
      <StyledFastImage
        className='w-full h-[272px] rounded-t-[16px]'
        source={
          wallpaper
            ? { uri: wallpaper }
            : require('assets/images/default-wallpaper.webp')
        }
      />
      <View className='flex-row items-center justify-between pl-[12px] pr-[16px] py-[16px] absolute top-10 left-0 right-0'>
        <View>
          <IconButton
            onPress={onBackPress}
            className='w-10 h-10 bg-white-alpha rounded-full p-2'>
            <BackIcon width={20} height={20}/>
          </IconButton>
        </View>
      </View>
    </View>
  );
});

ProfileHeader.displayName = 'ProfileHeader';

export default ProfileHeader;

