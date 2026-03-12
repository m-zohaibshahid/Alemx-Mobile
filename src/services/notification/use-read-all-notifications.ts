import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import NotificationConfig from 'services/notification/config';


async function readAllNotifications() {
  await client.post(NotificationConfig.readAll);
}

function useReadAllNotifications() {
  return useMutation({
    mutationFn: readAllNotifications,
  });
}

export default useReadAllNotifications;
