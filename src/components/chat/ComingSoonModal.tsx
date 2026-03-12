// components/ComingSoonModal.tsx
import React from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import ClockIcon from 'assets/svgs/clock-reels.svg';

interface ComingSoonModalProps {
  visible: boolean;
  onClose: () => void;
  message: string;
}

function ComingSoonModal({ visible, onClose, message }: ComingSoonModalProps) {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}>
      <View className="flex-1 justify-center items-center bg-black/50 relative top-[5px]">
        <View className="bg-[#1E1E2E] rounded-2xl py-6 px-4 mx-5  border border-gray-700">
          {/* Message */}
          <View className="flex-col  gap-2 justify-center items-center mb-6">
            <ClockIcon width={32} height={32} color='rgba(255, 255, 255, 1)' />
            <Text className="text-lg font-int-semibold text-white text-center">
              {message}
            </Text>
          </View>

          {/* OK Button */}
          <TouchableOpacity
            className="bg-white-alpha rounded-lg py-4 items-center"
            onPress={onClose}>
            <Text className="text-white font-int-semibold text-base">OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default ComingSoonModal;
