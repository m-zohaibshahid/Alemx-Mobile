import React from 'react';
import CommonFollowersFollowingsScreen from './index';
import type { PublicProfileStackScreenProps } from 'types/navigation';

function PublicFollowersWrapper({ navigation, route }: PublicProfileStackScreenProps<'Followers'>) {
  return (
    <CommonFollowersFollowingsScreen
      navigation={navigation}
      route={route}
      screenType="followers"
      profileType="public-profile"
    />
  );
}

export default PublicFollowersWrapper;

