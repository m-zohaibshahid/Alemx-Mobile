import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { StickersConfig } from 'services/stickers/config';
import type { StickerPack } from 'types/base/StickerPack';

const STICKER_PACK_LIMIT = 50;

async function fetchStickers({ pageParam = 1 }: { pageParam: number }) {
  const res = await client.get(StickersConfig.packs, {
    params: {
      page: pageParam,
      limit: STICKER_PACK_LIMIT,
    },
  });

  return res.data as StickerPack[];
}

function useStickers() {
  return useInfiniteQuery({
    queryKey: [QUERY_KEYS.stickerPacks],
    queryFn: fetchStickers,
    getNextPageParam: (data, _, lastPageParam) => {
      if (data?.length < STICKER_PACK_LIMIT) return undefined;

      return lastPageParam + 1;
    },
    initialPageParam: 1,
  });
}

export default useStickers;
