import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import useUser from 'store/user';

interface UseCommentsNavigationProps {
  sheetRef: React.RefObject<any> | null;
  handleSheetDismiss: () => void;
}

export function useCommentsNavigation({
  sheetRef,
  handleSheetDismiss
}: UseCommentsNavigationProps) {
  const navigation = useNavigation();
  const user = useUser(state => state.user);

  const handleRedirectToProfileUser = useCallback(
    (user_id: string) => {
      handleSheetDismiss();

      if (user?.user_id === user_id) {
        navigation.navigate('MyProfile', {
          screen: 'Profile',
          params: { sentContactEmail: false }
        });
      } else {
        navigation.navigate('PublicProfile', {
          screen: 'Profile',
          params: {
            id: user_id
          }
        });
      }
    },
    [user?.user_id, navigation, handleSheetDismiss]
  );

  return {
    handleRedirectToProfileUser
  };
}

