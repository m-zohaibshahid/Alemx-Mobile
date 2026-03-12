import { useMutation } from "@tanstack/react-query";

import client from 'lib/utils/client';
import { StickersConfig } from 'services/stickers/config';


async function buyStickerPack(packId: number) {
  await client.get(StickersConfig.buy, {
    params: {
      pack_id: packId,
    },
  });
}

function useBuyStickerPack() {
  return useMutation({
    mutationFn: buyStickerPack,
  });
}

export default useBuyStickerPack;
