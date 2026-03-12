import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';

import Button from 'components/button';
import { deviceHeight } from 'lib/utils/device-height';
import TextPrimary from 'components/typography/text-primary';
import QuestionBigIcon from 'assets/svgs/question-big.svg';


interface Props {
  price: number;
  isVisible: boolean;
  handleBuy: () => void;
  handleCancel: () => void;
}

function StickersPackBuyModal({ price, isVisible, handleBuy, handleCancel }: Props) {
  return (
    <Modal
      isVisible={isVisible}
      statusBarTranslucent
      deviceHeight={deviceHeight}
      backdropColor='#040404e1'
      backdropTransitionOutTiming={0}
    >
      <View className='justify-center items-center bg-primary-bg px-5 py-10 rounded-2xl border border-brdr-primary-lm'>
        <QuestionBigIcon />
        <TextPrimary className='text-lg text-center my-3'>
          Do you want to buy this sticker pack for {price} seconds ?
        </TextPrimary>
        <Button
          className='my-5'
          onPress={handleBuy}
        >
          Buy
        </Button>
        <TouchableOpacity onPress={handleCancel}>
          <TextPrimary>
            Cancel
          </TextPrimary>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

export default StickersPackBuyModal;
