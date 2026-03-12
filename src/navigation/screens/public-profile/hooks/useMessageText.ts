import { useMemo } from 'react';

interface UseMessageTextProps {
  publicUser: any;
}

export const useMessageText = ({ publicUser }: UseMessageTextProps) => {
  const messageText: string = useMemo(() => {
    if (publicUser?.is_private) {
      if (publicUser?.is_mutual_following) {
        return 'Message';
      } 
      else if (!publicUser?.is_mutual_following && publicUser?.messaging_privacy?.can_send_paid_messages) {
        return 'Priority Message';
      }
      else if (!publicUser?.is_mutual_following && !publicUser?.messaging_privacy?.can_send_paid_messages) {
        return 'false';
      }
      return 'false';
    } else {
      if (publicUser?.is_mutual_following) {
        return 'Message';
      }
      else if (!publicUser?.is_mutual_following && publicUser?.messaging_privacy?.can_send_general_messages) {
        return 'Message';
      } 
      else if (!publicUser?.is_mutual_following && !publicUser?.messaging_privacy?.can_send_free_messages) {
        return 'false';
      }
      return 'false';
    }
  }, [
    publicUser?.is_private,
    publicUser?.is_mutual_following,
    publicUser?.messaging_privacy?.can_send_paid_messages,
    publicUser?.messaging_privacy?.can_send_general_messages,
    publicUser?.messaging_privacy?.can_send_free_messages
  ]);

  return {
    messageText
  };
};

