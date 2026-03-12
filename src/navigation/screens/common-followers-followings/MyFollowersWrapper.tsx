import React from 'react';
import CommonFollowersFollowingsScreen from './index';
import type { MyProfileStackScreenProps } from 'types/navigation';

function MyFollowersWrapper({ navigation }: MyProfileStackScreenProps<'MyFollowers'>) {
  return (
    <CommonFollowersFollowingsScreen
      navigation={navigation}
      screenType="followers"
      profileType="my-profile"
    />
  );
}

export default MyFollowersWrapper;

