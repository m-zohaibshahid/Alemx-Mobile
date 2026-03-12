import React from 'react';
import {
  Pressable,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import Modal from 'react-native-modal';
import { BlurView } from '@react-native-community/blur';

import NoticeBadIcon from 'assets/svgs/notice-bad.svg';
import NoticeOkIcon from 'assets/svgs/notice-ok.svg';

interface NoticeModalProps {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  title: string;
  btnText?: string;
  handleBtnClick?: () => void;
  type: 'bad' | 'ok';
  isDisabled?: boolean;
}

const NoticeModal = ({
  isOpen,
  setIsOpen,
  title,
  btnText,
  handleBtnClick,
  type,
  isDisabled = false
}: NoticeModalProps) => {
  return (
    <Modal
      isVisible={isOpen}
      onBackdropPress={() => setIsOpen(false)}
      onBackButtonPress={() => setIsOpen(false)}
      style={{ margin: 0 }}
      animationIn="fadeIn"
      animationOut="fadeOut"
      backdropOpacity={0.5}
      statusBarTranslucent={true}
      coverScreen={true}
    >
      <View className='flex-1 justify-center items-center bg-transparent'>
        {type === 'bad' && (
          <TouchableWithoutFeedback>
            <View className='bg-blue-1 rounded-lg w-[358px] h-auto border border-blue-2 px-4 py-[25px] items-center'>
              <NoticeBadIcon />
              <Text className='font-inter text-xl font-normal text-lm-primary max-w-[200px] text-center mt-3'>
                {title}
              </Text>
              <View className='w-full mt-8'>
                <TouchableOpacity
                  className='bg-red-1 rounded-lg justify-center items-center h-[49px]'
                  onPress={handleBtnClick}
                  disabled={isDisabled}>
                  <Text className='font-inter text-sm font-semibold text-lm-primary'>
                    {btnText}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className='rounded-lg justify-center items-center h-[49px] mt-2'
                  onPress={() => setIsOpen(false)}>
                  <Text className='font-inter text-sm font-normal text-lm-primary'>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        )}
        {type === 'ok' && (
          <TouchableWithoutFeedback>
            <View className='bg-blue-1 rounded-lg w-[358px] h-auto border border-blue-2 px-4 py-[25px] items-center'>
              <NoticeOkIcon />
              <Text className='font-inter text-xl font-normal text-lm-primary max-w-[200px] text-center mt-3'>
                {title}
              </Text>
              <TouchableOpacity
                className='bg-red-1 rounded-lg justify-center items-center h-[49px] w-full mt-[26px]'
                onPress={() => setIsOpen(false)}
                disabled={isDisabled}>
                <Text className='font-inter text-sm font-semibold text-lm-primary'>
                  OK
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        )}
      </View>
    </Modal>
  );
};

export default NoticeModal;
