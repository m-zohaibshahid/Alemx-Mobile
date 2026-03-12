import React from 'react';
import CommonFollowersFollowingsScreen from './index';
import type { PublicProfileStackScreenProps } from 'types/navigation';

function PublicFollowingsWrapper({ navigation, route }: PublicProfileStackScreenProps<'Followings'>) {
  return (
    <CommonFollowersFollowingsScreen
      navigation={navigation}
      route={route}
      screenType="followings"
      profileType="public-profile"
    />
  );
}

export default PublicFollowingsWrapper;

