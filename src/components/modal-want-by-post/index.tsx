import { BlurView } from '@react-native-community/blur';
import {
  Pressable,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import Modal from 'react-native-modal';

type ModalWantByPostProps = {
  isModalVisible: boolean;
  setIsModalVisible: (value: boolean) => void;
};

const ModalWantByPost = ({
  isModalVisible,
  setIsModalVisible
}: ModalWantByPostProps) => {
  return (
    <Modal
      isVisible={isModalVisible}
      onBackdropPress={() => setIsModalVisible(false)}
      onBackButtonPress={() => setIsModalVisible(false)}
      backdropOpacity={0.8}
      animationIn='fadeIn'
      animationOut='fadeOut'
      customBackdrop={
        <Pressable
          style={{
            flex: 1,
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0
          }}
          onPress={() => setIsModalVisible(false)}>
          <BlurView
            style={{
              flex: 1
            }}
            blurType='dark'
            blurAmount={24}
            reducedTransparencyFallbackColor='black'
          />
        </Pressable>
      }>
      <View className='flex-1'>
        <View className='flex-1 justify-center items-center bg-black-1'>
          <TouchableWithoutFeedback>
            <View className='bg-blue-1 px-[34px] py-6 rounded-lg w-[262px] h-[232px] border border-blue-2 flex flex-col justify-between'>
              <View>
                <Text className='font-inter text-base font-normal text-center text-lm-primary'>
                  To view or download this document you have to pay
                </Text>
                <Text className='font-inter text-2xl font-semibold text-center text-lm-primary mt-3'>
                  $10.00
                </Text>
              </View>
              <View className='items-center'>
                <TouchableOpacity className='h-8 w-[164px] bg-red-1 justify-center rounded-lg'>
                  <Text className='text-lm-primary text-center font-inter text-sm font-semibold'>
                    SEND
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className='h-8 w-[164px] mt-1 justify-center'
                  onPress={() => setIsModalVisible(false)}>
                  <Text className='text-lm-primary font-inter text-sm font-medium text-center'>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </View>
    </Modal>
  );
};

export default ModalWantByPost;
