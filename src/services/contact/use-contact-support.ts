import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { ContactConfig } from 'services/contact/config';


async function contact(data: FormData) {
  await client.post(ContactConfig.support, data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

function useContactSupport() {
  return useMutation({
    mutationFn: contact,
  });
}

export default useContactSupport;
