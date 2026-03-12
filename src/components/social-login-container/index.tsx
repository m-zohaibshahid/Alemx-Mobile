import React from 'react';
import { View } from 'react-native';

import AppleSignInButton from './apple';
import GoogleSignInButton from './google';
import FacebookSignInButton from './facebook';
import InstagramSignInButton from './instagram';
import { IS_IOS } from 'lib/constants/platform';
import TwitterSignInButtonIOS from './twitter/ios-button';
import TwitterSignInButtonAndorid from './twitter/android-button';


interface Props {
  authType: 'login' | 'register';
}

function SocialLoginContainer({ authType }: Props) {
  return (
    <View className="flex-row items-center justify-center">

      {/* TODO:---SIGN UP LOGIN with Google and Apple */}

      {/* <GoogleSignInButton authType={authType} /> */}
      {/* {IS_IOS && <AppleSignInButton authType={authType} />} */}
      {/* <FacebookSignInButton authType={authType} />
      <InstagramSignInButton authType={authType} /> */}
      {/* {IS_IOS ? (
        <TwitterSignInButtonIOS authType={authType} />
      ) : (
        <TwitterSignInButtonAndorid authType={authType} />
      )} */}
    </View>
  );
}

export default SocialLoginContainer;
