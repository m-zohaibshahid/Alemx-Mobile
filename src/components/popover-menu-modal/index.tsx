import React, { FC, ReactNode } from 'react';
import { Modal, View, Text, TouchableOpacity, Platform, StatusBar } from 'react-native';

export type PopoverMenuItem = {
  icon: ReactNode;
  text: string;
  textColor?: string;
  onPress?: () => void;
  indicatorColor?: string;
  showIndicator?: boolean;
  closeOnPress?: boolean;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  items: PopoverMenuItem[];
  minWidth?: number;
  anchor?: { top?: number; right?: number; bottom?: number; left?: number };
  backgroundColor?: string;
};

const PopoverMenuModal: FC<Props> = ({ 
  visible, 
  onClose, 
  items, 
  minWidth = 240, 
  anchor, 
  backgroundColor = '#2F3142E5' 
}) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      presentationStyle={Platform.OS === 'ios' ? 'overFullScreen' : undefined}
    >
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />
      <View className="flex-1">
        {/* Overlay to close on outside tap */}
        <TouchableOpacity
          activeOpacity={1}
          onPress={onClose}
          className="flex-1"
        />

        {/* Anchored container */}
        <View
          pointerEvents="box-none"
          style={{ position: 'absolute', ...anchor }}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => {}}
            className="rounded-2xl backdrop-blur-[60px] opacity-100 py-2"
            style={{ 
              minWidth,
              backgroundColor: backgroundColor,
              padding: 8,
            }}
          >
            {items.map((btn, index) => (
              <TouchableOpacity
                key={btn.text}
                className="flex-row items-center px-3 rounded-lg active:bg-blue-2"
                onPress={() => {
                  onClose();
                  btn.onPress?.();
                }}
                style={{ marginVertical: 6 }}
              >
                {btn.icon}
                <Text className="text-base font-normal text-lm-primary ml-3 flex-1" style={{ color: btn.textColor || undefined }}>
                  {btn.text}
                </Text>
                {btn.showIndicator && (
                  <View 
                    className="w-3 h-3 rounded-full mr-2"
                    style={{ backgroundColor: btn.indicatorColor || '#717171' }}
                  />
                )}
              </TouchableOpacity>
            ))}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default PopoverMenuModal;


