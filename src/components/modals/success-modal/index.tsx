import React from 'react';
import Modal from 'react-native-modal';
import { View } from 'react-native';

import Button from 'components/button';
import { deviceHeight } from 'lib/utils/device-height';
import TextPrimary from 'components/typography/text-primary';
import CheckIcon from 'assets/svgs/check-big-success.svg';


interface Props {
  message: string;
  isVisible: boolean;
  onClose: () => void;
}

function SuccessModal({ message, isVisible, onClose }: Props) {
  return (
    <Modal
      isVisible={isVisible}
      statusBarTranslucent
      deviceHeight={deviceHeight}
      backdropColor='#040404e1'
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      backdropTransitionOutTiming={0}
    >
      <View className='justify-center items-center px-4 pt-10 pb-5 bg-secondary-bg border border-brdr-primary-lm rounded-2xl'>
        <View className='w-20 h-20 items-center justify-center rounded-full'>
          <CheckIcon />
        </View>
        <TextPrimary className='text-2xl mx-10 my-5 text-center'>
          {message}
        </TextPrimary>
        <Button onPress={onClose}>
          Ok
        </Button>
      </View>
    </Modal>
  );
}

export default SuccessModal;
