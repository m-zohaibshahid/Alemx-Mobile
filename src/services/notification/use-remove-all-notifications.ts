import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import NotificationConfig from 'services/notification/config';


async function removeAllNotifications() {
  await client.delete(NotificationConfig.removeAll);
}

function useRemoveAllNotifications() {
  return useMutation({
    mutationFn: removeAllNotifications,
  });
}

export default useRemoveAllNotifications;
