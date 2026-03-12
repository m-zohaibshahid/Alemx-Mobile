import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { StickersConfig } from 'services/stickers/config';
import type { Sticker } from 'types/base/Sticker';


async function fetchPack(packId: number) {
  const res = await client.get(`${StickersConfig.packs}/${packId}`);

  return res.data as { packageName: string, bought: boolean; stickers: Sticker[], price: number  };
}

function useStickerPackById(packId: number) {
  return useQuery({
    queryKey: [`${QUERY_KEYS.stickerPacks}-${packId}`],
    queryFn: () => fetchPack(packId),
  });
}

export default useStickerPackById;
