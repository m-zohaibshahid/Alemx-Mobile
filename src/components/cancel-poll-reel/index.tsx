import React, { useEffect, useState } from 'react';
import {
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import Modal from 'react-native-modal';

interface CancelPollReelProps {
  isOpen: boolean;
  setIsOpen: () => void;
  handleDelete: () => void;
  title: string;
  descr?: string;
  btnText: string;
}

function CancelPollReel({
  isOpen,
  setIsOpen,
  handleDelete,
  title,
  descr,
  btnText
}: CancelPollReelProps) {
  const [showContent, setShowContent] = useState(false);

  return (
    <Modal
      isVisible={isOpen}
      onBackdropPress={() => setIsOpen()}
      onBackButtonPress={() => setIsOpen()}
      onModalShow={() => setShowContent(true)}
      onModalHide={() => setShowContent(false)}
      backdropOpacity={0.6}
      animationIn='fadeIn'
      animationOut='fadeOut'>
      {showContent && (
        <TouchableWithoutFeedback className='flex-1 justify-center items-center'>
          <View className='w-full h-[100px] px-[50px]'>
            <View className='bg-[#2c2e3e] pt-[19px] rounded-xl'>
              <Text className='font-medium text-[17px] font-inter text-center text-lm-primary mx-8'>
                {title}
              </Text>
              {descr && (
                <Text className='font-normal text-[13px] font-inter text-center text-lm-primary mt-[2px] break-words'>
                  {descr}
                </Text>
              )}
              <View className='border-t border-gray-2 mt-[19px] flex-row items-center'>
                <TouchableOpacity
                  onPress={() => {
                    setIsOpen();
                    setShowContent(false);
                  }}
                  className='py-[11px] w-1/2 flex-1'>
                  <Text className='font-normal text-[17px] font-inter text-center text-lm-primary'>
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleDelete}
                  className='py-[11px] w-1/2 flex-1 border-l border-gray-2'>
                  <Text className='font-medium text-[17px] font-inter text-center text-red-8'>
                    {btnText}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </TouchableWithoutFeedback>
      )}
    </Modal>
  );
}

export default CancelPollReel;
