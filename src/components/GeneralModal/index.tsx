import React from 'react';
import {
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import Modal from 'react-native-modal';

interface GeneralModalProps {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  title: string;
  cancelText?: string;
  confirmText?: string;
  onCancel?: () => void;
  onConfirm?: () => void;
  isDisabled?: boolean;
  confirmButtonColor?: string;
}

const GeneralModal: React.FC<GeneralModalProps> = ({
  isOpen,
  setIsOpen,
  title,
  cancelText = 'Cancel',
  confirmText = 'Log out',
  onCancel,
  onConfirm,
  isDisabled = false,
  confirmButtonColor = '#FF6B35'
}) => {
  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      setIsOpen(false);
    }
  };

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    setIsOpen(false);
  };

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
      <View className="flex-1 justify-center items-center bg-transparent">
        <TouchableWithoutFeedback>
          <View className="bg-dark-blue-2 rounded-lg w-[320px] h-auto">
            {/* Title Section */}
            <View className="px-6 py-6">
              <Text className="font-inter text-[17px] font-normal text-white text-center leading-6">
                {title}
              </Text>
            </View>
            
            {/* Divider */}
            <View className="h-px bg-[#4a4b59]" />
            
            {/* Buttons Section */}
            <View className="flex-row">
              {/* Cancel Button */}
              <TouchableOpacity
                className="flex-1 py-4 items-center justify-center"
                onPress={handleCancel}
                disabled={isDisabled}
                activeOpacity={0.7}
              >
                <Text className="font-inter text-[17px] font-normal text-white">
                  {cancelText}
                </Text>
              </TouchableOpacity>
              
              {/* Vertical Divider */}
              <View className="w-px bg-[#4a4b59]" />
              
              {/* Confirm Button */}
              <TouchableOpacity
                className="flex-1 py-4 items-center justify-center"
                onPress={handleConfirm}
                disabled={isDisabled}
                activeOpacity={0.7}
              >
                <Text 
                  className="font-inter text-[17px] text-[#FF8000] font-semibold font-sans"
                  style={{ color: confirmButtonColor }}
                >
                  {confirmText}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </View>
    </Modal>
  );
};

export default GeneralModal;
