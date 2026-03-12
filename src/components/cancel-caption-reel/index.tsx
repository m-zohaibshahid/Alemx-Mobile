import React, { useEffect, useState } from 'react';
import {
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import Modal from 'react-native-modal';

interface CancelCaptionReelProps {
  isOpen: boolean;
  setIsOpen: () => void;
  handleDelete: () => void;
}

function CancelCaptionReel({
  isOpen,
  setIsOpen,
  handleDelete
}: CancelCaptionReelProps) {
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
          <View className='flex-col justify-between flex-1'>
            <View />
            <View />
            <View className='w-full'>
              <View>
                <View className='bg-[#2c2e3e] h-[56px] py-4 rounded-t-xl'>
                  <Text className='font-normal text-[14px] font-inter text-center text-gray-20'>
                    All changes will be lost if you leave
                  </Text>
                </View>
                <TouchableOpacity
                  className='bg-[#2c2e3e] h-[56px] py-4 rounded-b-xl border-t border-[#3e4050]'
                  onPress={handleDelete}>
                  <Text className='font-normal text-[20px] font-inter text-center text-red-8'>
                    Delete
                  </Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                className='bg-[#2c2e3e] h-[56px] py-4 rounded-xl mt-[9px]'
                onPress={setIsOpen}>
                <Text className='font-medium text-[20px] font-inter text-center text-lm-primary'>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      )}
    </Modal>
  );
}

export default CancelCaptionReel;
