
import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from 'components/screen-header';
import MessagesIcon from 'assets/svgs/stepper/messages.svg';
import ReplyIcon from 'assets/svgs/stepper/reply.svg';
import AudioCallIcon from 'assets/svgs/stepper/audio-call.svg';
import VideoCallIcon from 'assets/svgs/stepper/video-call.svg';
import { View } from 'react-native';
import MonetizationItem from 'components/stepper/components/monetization-item';
import { getSettigsMessage, updateSettingsMessage } from 'services/user';

const MONETIZATION_OPTIONS = [
  {
    id: 'messages',
    label: 'Messages',
    description: 'Get paid when you open messages',
    Icon: MessagesIcon
  },
  {
    id: 'reply',
    label: 'Reply',
    description: 'Get paid for each reply',
    Icon: ReplyIcon
  },
  {
    id: 'audioCall',
    label: 'Audio call',
    description: 'Get paid for each audio call',
    Icon: AudioCallIcon
  },
  {
    id: 'videoCall',
    label: 'Video call',
    description: 'Get paid for each video calls',
    Icon: VideoCallIcon
  }
];

const AttentionPriceScreen = () => {
  const [monetizationState, setMonetizationState] = useState({
    messages: { enabled: false, price: '' as string | null },
    reply: { enabled: false, price: '' as string | null },
    audioCall: { enabled: false, price: '' as string | null },
    videoCall: { enabled: false, price: '' as string | null }
  });

  const fetchSettings = async () => {
    const { data } = await getSettigsMessage();
    setMonetizationState(prev => ({
      ...prev,
      messages: {
        enabled: data.message_price > 0,
        price: data.message_price
          ? Math.floor(data.message_price).toString()
          : ''
      },
      reply: {
        enabled: data.reply_price > 0,
        price: data.reply_price ? Math.floor(data.reply_price).toString() : ''
      }
      // audioCall: {
      //   enabled: data.audio_call_price > 0,
      //   price: Math.floor(data.audio_call_price).toString()
      // },
      // videoCall: {
      //   enabled: data.video_call_price > 0,
      //   price: Math.floor(data.video_call_price).toString()
      // }
    }));
  };
  useEffect(() => {
    fetchSettings();
    return () => {
      fetchSettings();
    };
  }, []);

  const handleToggle = async (
    id: keyof typeof monetizationState,
    isEnabled: boolean
  ) => {
    const currentMessagesPrice = monetizationState.messages?.price;
    const currentReplyPrice = monetizationState.reply?.price;

    const data = {
      message_price:
        id === 'messages'
          ? isEnabled
            ? Number(currentMessagesPrice)
            : null
          : currentMessagesPrice
            ? Number(currentMessagesPrice)
            : null,
      reply_price:
        id === 'reply'
          ? isEnabled
            ? Number(currentReplyPrice)
            : null
          : currentReplyPrice
            ? Number(currentReplyPrice)
            : null
    };

    try {
      const { data: res } = await updateSettingsMessage(data);
      setMonetizationState(prev => ({
        ...prev,
        messages: {
          enabled: res.message_price > 0,
          price: res.message_price
            ? Math.floor(res.message_price).toString()
            : ''
        },
        reply: {
          enabled: res.reply_price > 0,
          price: res.reply_price ? Math.floor(res.reply_price).toString() : ''
        }
      }));
    } catch (error) {
      console.log('error', error);
    }
  };
  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader title='Attention price' />
      <View className='flex-1 px-4'>
        {MONETIZATION_OPTIONS.map(option => (
          <MonetizationItem
            key={option.id}
            option={option}
            state={monetizationState}
            setState={setMonetizationState}
            toggle={(id, isEnabled) =>
              handleToggle(id as keyof typeof monetizationState, isEnabled)
            }
          />
        ))}
      </View>
    </SafeAreaView>
  );
};

export default AttentionPriceScreen;
