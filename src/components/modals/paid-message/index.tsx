import React from 'react';
import Modal from 'react-native-modal';
import { View, Text, TouchableOpacity } from 'react-native';

import { deviceHeight } from 'lib/utils/device-height';
import MessagesIcon from 'assets/svgs/stepper/messages.svg';

export interface PaidMessageContentProps {
  messagePrice: number;
  replyPrice: number;
  username: string;
  userBalance?: number;
}

/** Reusable card content for "You're sending a paid message". Use as inline view or inside a modal. */
export function PaidMessageContent({
  messagePrice,
  replyPrice,
  username,
  userBalance = 0,
}: PaidMessageContentProps) {
  const messagesCanSend = messagePrice > 0 ? Math.floor(userBalance / messagePrice) : 0;
  const repliesCanGet = replyPrice > 0 ? Math.floor(userBalance / replyPrice) : 0;

  return (
    <View style={{ width: "80%" }} className="bg-[#1C1C28] rounded-12 p-5 pb-10 border border-white/5">
      <View className="rounded-full items-center justify-center mb-3 self-center">
        <MessagesIcon width={25} height={25} color="#FFFFFF" />
      </View>
      <View style={{ width: "70%" }} className="self-center">
        <Text style={{ fontSize: 15 }} className="text-white font-int-medium text-center mb-8">
          You're sending a paid message
        </Text>
      </View>

      <View className="mb-6">
        <View className="flex-row items-start mb-4">
          <Text className="text-white text-base font-int-regular mr-2">•</Text>
          <Text className="text-[#FFFFFFCC] text=[13px] font-int-regular flex-1">
            You'll be charged <Text className="text-[#FFFFFF] text-[13px] font-int-semibold">${messagePrice.toFixed(2)}</Text> for each message once it's read.
          </Text>
        </View>
        <View className="flex-row items-start mb-4">
          <Text className="text-white text-base font-int-regular mr-2">•</Text>
          <Text className="text-[#FFFFFFCC] text-[13px] font-int-regular flex-1">
            You can cancel a message anytime <Text className="text-[#FFFFFF] text-[13px] font-int-semibold">before it's read</Text>
          </Text>
        </View>
        <View className="flex-row items-start mb-4">
          <Text className="text-white text-base font-int-regular mr-2">•</Text>
          <Text className="text-[#FFFFFFCC] text-[13px] font-int-regular flex-1">
            They can choose to reply or ignore — it's up to them.
          </Text>
        </View>
        <View className="flex-row items-start mb-4">
          <Text className="text-white text-base font-int-regular mr-2">•</Text>
          <Text className="text-[#FFFFFFCC] text-[13px] font-int-regular flex-1">
            You can send {messagesCanSend} messages or get {repliesCanGet} replies with your current balance
          </Text>
        </View>
        <View className="flex-row items-start">
          <Text className="text-white text-base font-int-regular mr-2">•</Text>
          <Text className="text-[#FFFFFFCC] text-[13px] font-int-regular flex-1">
            You can request {username} to reply for ${replyPrice.toFixed(2)}
          </Text>
        </View>
      </View>
    </View>
  );
}

interface PaidMessageModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSendMessage: () => void;
  messagePrice: number;
  replyPrice: number;
  username: string;
  userBalance?: number;
}

function PaidMessageModal({
  isVisible,
  onClose,
  onSendMessage,
  messagePrice,
  replyPrice,
  username,
  userBalance = 0,
}: PaidMessageModalProps) {
  return (
    <Modal
      isVisible={isVisible}
      statusBarTranslucent
      deviceHeight={deviceHeight}
      backdropColor="rgba(0, 0, 0, 0.8)"
      onBackdropPress={() => { }}
      onBackButtonPress={() => { }}
      backdropTransitionOutTiming={0}
      animationIn="fadeIn"
      animationOut="fadeOut"
    >
      <View className="flex-1 justify-center items-center px-6">
        <PaidMessageContent
          messagePrice={messagePrice}
          replyPrice={replyPrice}
          username={username}
          userBalance={userBalance}
          onAcknowledge={onSendMessage}
        />
      </View>
    </Modal>
  );
}

export default PaidMessageModal;
