import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Modal from 'react-native-modal';
import { BlurView } from '@react-native-community/blur';

import { IS_IOS } from 'lib/constants/platform';
import SuccessIcon from 'assets/svgs/success-reels.svg';

interface NoticeModalProps {
  isOpen: boolean;
  setIsOpen: () => void;
  text: string;
}

const NoticeTimeHide = ({ isOpen, setIsOpen, text }: NoticeModalProps) => {
  const [showContent, setShowContent] = useState(false);

  return (
    <Modal
      isVisible={isOpen}
      onBackdropPress={() => setIsOpen()}
      onBackButtonPress={() => setIsOpen()}
      onModalShow={() => setShowContent(true)}
      onModalHide={() => setShowContent(false)}
      backdropOpacity={0}
      backdropTransitionOutTiming={0}
      animationIn='fadeIn'
      animationOut='fadeOut'>
      {showContent && (
        <View className='justify-center flex-row'>
          <View className='w-[140px] h-[140px] relative overflow-hidden rounded-[34px]'>
            {IS_IOS ? (
              <BlurView
                blurType='dark'
                blurAmount={20}
                style={{
                  flex: 1,
                  borderRadius: 34,
                  overflow: 'hidden',
                  backgroundColor: 'rgba(0, 0, 0, 0.025)',
                  flexDirection: 'column',
                  alignItems: 'center',
                  paddingVertical: 24,
                  justifyContent: 'space-between'
                }}>
                <SuccessIcon width={32} height={32} />
                <Text className='font-inter font-medium text-base text-lm-primary mx-3 text-center'>
                  {text}
                </Text>
              </BlurView>
            ) : (
              <View className='w-full h-full bg-[#6a6f7d] border border-gray-2 rounded-[34px] flex-col items-center justify-center'>
                <SuccessIcon width={32} height={32} />
                <Text className='font-inter font-medium text-base text-lm-primary mt-6 mx-3 text-center'>
                  {text}
                </Text>
              </View>
            )}
          </View>
        </View>
      )}
    </Modal>
  );
};

export default NoticeTimeHide;
