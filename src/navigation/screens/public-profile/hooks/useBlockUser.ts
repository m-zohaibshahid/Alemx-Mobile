import { useCallback, useContext } from 'react';
import { AppToastContext } from 'wallet/common/components/AppToast/context';
import { useAddToBlackListUser, useRemoveFromBlackListUser } from 'services/user/use-block-user';

interface UseBlockUserProps {
  publicUser: any;
  refetch: () => void;
  setIsVisibleNotice: (value: boolean) => void;
}

export const useBlockUser = ({
  publicUser,
  refetch,
  setIsVisibleNotice
}: UseBlockUserProps) => {
  const { show } = useContext(AppToastContext);
  const blockUserMutation = useAddToBlackListUser();
  const unBlockUserMutation = useRemoveFromBlackListUser();

  const handleBlockUser = useCallback(async () => {
    try {
      if (publicUser?.is_blocked && publicUser?.user_id) {
        await unBlockUserMutation.mutateAsync([publicUser.user_id]);
        show({
          message: 'User is UnBlocked',
          type: 'success',
          autoHide: true,
          position: 'center',
          textWeight: 'bold',
          textColor: 'white'
        });
      } else if (!publicUser?.is_blocked && publicUser?.user_id) {
        await blockUserMutation.mutateAsync([publicUser?.user_id]);
        show({
          message: 'User is blocked',
          type: 'success',
          autoHide: true,
          position: 'center',
          textWeight: 'bold',
          textColor: 'white'
        });
      }
      await refetch();
      setIsVisibleNotice(false);
    } catch (error) {
      console.error(`Error in ${publicUser?.is_blocked ? 'unblocking' : 'blocking'} user:`, error);
      show({
        message: `Failed to ${publicUser?.is_blocked ? 'unblock' : 'block'} user`,
        type: 'error',
        autoHide: true,
        position: 'center',
        textWeight: 'bold',
        textColor: 'white'
      });
    }
  }, [
    publicUser?.is_blocked,
    publicUser?.user_id,
    unBlockUserMutation,
    blockUserMutation,
    refetch,
    setIsVisibleNotice,
    show
  ]);

  return {
    handleBlockUser
  };
};

