import React, { useCallback } from 'react';
import { Pressable, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { FlashList } from '@shopify/flash-list';
import useToggle from 'hooks/useToggle';

import Button from 'components/button';
import LoadingModal from 'components/modals/loading';
import StyledFastImage from 'components/styled/fast-image';
import LoadingIndicator from 'components/loading-indicator';
import TextPrimary from 'components/typography/text-primary';
import StickersPackBuyModal from 'components/modals/stickerspack-buy';
import { showErrorToast } from 'lib/utils/toast';
import useStickers from 'services/stickers/use-stickers';
import useStickerPackById from 'services/stickers/use-pack';
import useBuyStickerPack from 'services/stickers/use-buy-pack';

import type { Sticker } from 'types/base/Sticker';
import LockIcon from 'assets/svgs/lock-sec.svg';
import CheckIcon from 'assets/svgs/check-green.svg';

interface Props {
  selectedPackid: number;
  image: string;
  nickName: string;
  userId: string;
  isComments?: boolean;
  onSelect: (value: string) => void;
}

function Stickers({ selectedPackid, isComments, onSelect }: Props) {
  const [showBuyModal, toggleBuyModal] = useToggle(false);

  const { refetch: refetchStickers } = useStickers();
  const { mutate: buyStickerPack, isPending } = useBuyStickerPack();
  const {
    data,
    isLoading,
    refetch: refetchPack
  } = useStickerPackById(selectedPackid);

  const renderSticker = useCallback(
    ({ item }: { item: Sticker }) => (
      <Pressable
      onPress={() => onSelect(item.stickerImg)}
        disabled={!data?.bought}
        className={`${data?.bought ? 'opacity-100' : 'opacity-30'}`}>
        <StyledFastImage
          source={{ uri: item.stickerImg }}
          className={`w-16 h-16 mb-4 ${
            data?.bought ? 'opacity-100' : 'opacity-50'
          }`}
        />
      </Pressable>
    ),
    [data?.bought]
  );

  function handleBuy() {
    toggleBuyModal();
    buyStickerPack(selectedPackid, {
      onSuccess: () => {
        refetchStickers();
        refetchPack();

        Toast.show({
          type: 'success',
          text1: 'You bought this pack!',
          text2: 'Can not wait for you using it'
        });
      },
      onError: error => {
        // @ts-ignore
        const errorMessage =
          error?.response?.data?.error || error?.response?.message;

        showErrorToast(errorMessage);
      }
    });
  }

  return (
    <>
      {isPending && <LoadingModal />}
      <View className='flex-1 px-5'>
        {isLoading && <LoadingIndicator className='self-center' />}
        {!isLoading && data && (
          <>
            <View className='flex-row items-center justify-between h-14 px-1'>
              <View className='flex-row items-center'>
                <TextPrimary className='text-sm mr-2'>
                  {data.packageName}
                </TextPrimary>
                {data.bought ? <CheckIcon /> : <LockIcon />}
              </View>
              {!data.bought && (
                <View className='w-auto px-2 rounded-[19px]'>
                <Button
                  size='small'
                  onPress={toggleBuyModal}>
                  Buy
                </Button>
                </View>
              )}
            </View>
            <FlashList
              data={data.stickers}
              numColumns={4}
              renderItem={renderSticker}
              bounces={false}
              estimatedItemSize={64}
              extraData={data.bought}
              showsVerticalScrollIndicator={false}
            />
          </>
        )}
      </View>
      <StickersPackBuyModal
        isVisible={showBuyModal}
        handleBuy={handleBuy}
        price={data?.price!}
        handleCancel={toggleBuyModal}
      />
    </>
  );
}

export default Stickers;
