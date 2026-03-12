import React, { useState } from 'react';
import { Alert, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { RootStackScreenProps } from 'types/navigation';

import SocialButton from 'components/social-button';
import LoadingModal from 'components/modals/loading';
import useUser from 'store/user';
import { showErrorToast } from 'lib/utils/toast';
import InstagramIcon from 'assets/images/Instagram.svg';

interface Props {
  authType: 'login' | 'register';
}

function InstagramButton({ authType }: Props) {
  const navigation = useNavigation<RootStackScreenProps<'AuthStack'>['navigation']>();
  const setUser = useUser(state => state.setUser);
  const [loading, setLoading] = useState(false);

  const handleInstagramSignIn = async () => {
    setLoading(true);
    
    try {
      // For now, show an alert that Instagram login is not implemented
      // In a real implementation, you would integrate with Instagram's OAuth API
      Alert.alert(
        'Instagram Login',
        'Instagram login is not yet implemented. Please use another login method.',
        [{ text: 'OK' }]
      );
    } catch (error: any) {
      console.error('Instagram login error:', error);
      showErrorToast('Instagram login is not available right now');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <LoadingModal />}
      <TouchableOpacity
        onPress={handleInstagramSignIn}
        className="w-14 h-14 rounded-full items-center justify-center bg-dm-tertiary mx-3"
        activeOpacity={0.8}
      >
        <InstagramIcon width={24} height={24} />
      </TouchableOpacity>
    </>
  );
}

export default InstagramButton;
