import React, { useMemo, useState, useCallback } from 'react';
import { FlashList } from '@shopify/flash-list';

import StickerPack from 'components/sticker-pack';
import Stickers from 'components/sticker-pack/stickers';

import useStickers from 'services/stickers/use-stickers';
import LoadingIndicator from 'components/loading-indicator';

import type { StickerPack as StickerPackType } from 'types/base/StickerPack';

interface Props {
  onSelect: (item: any) => void;
  image: string;
  nickName: string;
  userId: string;
  isComments?: boolean;
}

function StickerOverlay({
  onSelect,
  image,
  nickName,
  userId,
  isComments
}: Props) {
  const [selectedPackId, setSelectedPackId] = useState<number | undefined>(
    undefined
  );

  const { data, isLoading } = useStickers();

  const stickers = useMemo(() => data?.pages?.flat(), [data]);

  const handleSetSelectedPackId = useCallback((id: number) => {
    setSelectedPackId(id);
  }, []);

  const renderSticker = useCallback(
    ({ item }: { item: StickerPackType }) => (
      <StickerPack
        pack={item}
        onPress={() => handleSetSelectedPackId(item.id)}
      />
    ),
    []
  );

  return (
    <>
      {!isLoading && stickers && (
        <>
          <FlashList
            data={stickers}
            horizontal
            estimatedItemSize={64}
            renderItem={renderSticker}
            contentContainerStyle={{ paddingLeft: 5 }}
          />
          <Stickers
            image={image}
            nickName={nickName}
            selectedPackid={selectedPackId || stickers[0]?.id!}
            userId={userId}
            isComments={isComments}
            onSelect={onSelect}
          />
        </>
      )}
      {isLoading && <LoadingIndicator className='mt-5 self-center' />}
    </>
  );
}

export default StickerOverlay;
