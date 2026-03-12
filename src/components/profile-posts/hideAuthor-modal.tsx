import React from "react";
import { Modal, View, Text, TouchableOpacity, Pressable } from "react-native";

type Props = {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  buttonLabel: string;
};

export default function HideAuthorModal({ visible, onClose, onConfirm, title, buttonLabel }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      {/* semi-transparent backdrop */}
      <Pressable className="flex-1 bg-black/60" onPress={onClose} />

      {/* modal card at the bottom */}
      <View className="absolute bottom-0 w-full px-4 pb-8">
        {/* main block */}
        <View className="bg-[#121214] rounded-2xl overflow-hidden mb-3">
          <View className="px-5 py-4">
            <Text className="text-gray-400 text-sm">
              {title}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => {
              onConfirm();
              onClose();
            }}
            className="py-4 border-t border-white/10 items-center"
          >
            <Text className="text-[#FF8C6A] font-semibold text-base">
              {buttonLabel}
            </Text>
          </TouchableOpacity>
        </View>

        {/* cancel button */}
        <View className="bg-[#121214] rounded-2xl overflow-hidden">
          <TouchableOpacity onPress={onClose} className="py-4 items-center">
            <Text className="text-white font-semibold text-base">Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
