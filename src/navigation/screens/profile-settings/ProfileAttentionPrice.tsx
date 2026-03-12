import React, { useEffect, useState, useRef } from 'react';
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

  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  const fetchSettings = async () => {
    try {
      const { data } = await getSettigsMessage();
      console.log('📥 Fetched settings:', data);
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
      }));
    } catch (error) {
      console.log('❌ Error fetching settings:', error);
    }
  };

  useEffect(() => {
    fetchSettings();
    
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  const callUpdateAPI = async (currentState: typeof monetizationState) => {
    const data = {
      message_price:
        currentState.messages.price && currentState.messages.price !== ''
          ? Number(currentState.messages.price)
          : null,
      reply_price:
        currentState.reply.price && currentState.reply.price !== ''
          ? Number(currentState.reply.price)
          : null
    };

    console.log('📤 Calling API with data:', data);

    try {
      const { data: res } = await updateSettingsMessage(data);
      console.log('✅ API Response:', res);
      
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
      console.log('❌ API Error:', error);
    }
  };

  const handleToggle = async (
    id: keyof typeof monetizationState,
    isEnabled: boolean
  ) => {
    console.log(`🔘 Toggle ${id}:`, isEnabled);
    
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    const currentMessagesPrice = monetizationState.messages?.price;
    const currentReplyPrice = monetizationState.reply?.price;

    const data = {
      message_price:
        id === 'messages'
          ? isEnabled && currentMessagesPrice && currentMessagesPrice !== ''
            ? Number(currentMessagesPrice)
            : null
          : currentMessagesPrice && currentMessagesPrice !== ''
          ? Number(currentMessagesPrice)
          : null,
      reply_price:
        id === 'reply'
          ? isEnabled && currentReplyPrice && currentReplyPrice !== ''
            ? Number(currentReplyPrice)
            : null
          : currentReplyPrice && currentReplyPrice !== ''
          ? Number(currentReplyPrice)
          : null
    };

    console.log('📤 Toggle API call with data:', data);

    try {
      const { data: res } = await updateSettingsMessage(data);
      console.log('✅ Toggle API Success:', res);
      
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
      console.log('❌ Toggle API Error:', error);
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
            toggle={handleToggle}
            onPriceChange={(id, price) => {
              console.log(`✏️ Price changed for ${id}:`, price);
              
              if (debounceTimer.current) {
                clearTimeout(debounceTimer.current);
              }

              debounceTimer.current = setTimeout(() => {
                console.log('⏰ Debounce completed, calling API...');
                setMonetizationState(currentState => {
                  callUpdateAPI(currentState);
                  return currentState;
                });
              }, 1000);
            }}
          />
        ))}
      </View>
    </SafeAreaView>
  );
};

export default AttentionPriceScreen;