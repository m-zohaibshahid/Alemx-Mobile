import React from 'react';
import CommonFollowersFollowingsScreen from './index';
import type { MyProfileStackScreenProps } from 'types/navigation';

function MyFollowingsWrapper({ navigation }: MyProfileStackScreenProps<'MyFollowings'>) {
  return (
    <CommonFollowersFollowingsScreen
      navigation={navigation}
      screenType="followings"
      profileType="my-profile"
    />
  );
}

export default MyFollowingsWrapper;

