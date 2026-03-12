import React, { FC } from 'react';
import { Modal, View, Text, TouchableOpacity, Platform, StatusBar } from 'react-native';
import BellIcon from 'assets/svgs/turnOffNot.svg';
import TrashIcon from 'assets/svgs/deleteAccountIcon.svg';

interface NotificationMenuProps {
  visible: boolean;
  onClose: () => void;
  onTurnOffSimilar: () => void;
  onDelete: () => void;
}

const NotificationMenu: FC<NotificationMenuProps> = ({
  visible,
  onClose,
  onTurnOffSimilar,
  onDelete,
}) => {
  const items = [
    {
      icon: <BellIcon width={22} height={22} color="white" />,
      text: 'Turn off similar notifications',
      textColor: '#FFFFFF',
      onPress: onTurnOffSimilar,
    },
    {
      icon: <TrashIcon width={22} height={22} color="#FF8000" />,
      text: 'Delete',
      textColor: '#FF8000',
      onPress: onDelete,
    },
  ];

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      presentationStyle={Platform.OS === 'ios' ? 'overFullScreen' : undefined}
    >
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View className="flex-1 justify-center items-center">
        {/* Overlay to close on outside tap */}
        <TouchableOpacity
          activeOpacity={1}
          onPress={onClose}
          className="absolute inset-0 bg-black/40"
        />

        {/* Menu Container */}
        <View 
          className="rounded-[24px] py-1 overflow-hidden" 
          style={{ 
            width: '85%',
            maxWidth: 320,
            backgroundColor: '#242734'
          }}
        >
          {items.map((btn, index) => (
            <React.Fragment key={btn.text}>
              <TouchableOpacity
                className="flex-row items-center py-5 px-5 active:bg-white/5"
                onPress={() => {
                  onClose();
                  btn.onPress();
                }}
              >
                {btn.icon}
                <Text 
                  className="text-base font-normal ml-4 flex-1" 
                  style={{ color: btn.textColor || '#FFFFFF' }}
                >
                  {btn.text}
                </Text>
              </TouchableOpacity>
              {index < items.length - 1 && (
                <View className="h-[0.5px] bg-white/10 mx-5" />
              )}
            </React.Fragment>
          ))}
        </View>
      </View>
    </Modal>
  );
};

export default NotificationMenu;
