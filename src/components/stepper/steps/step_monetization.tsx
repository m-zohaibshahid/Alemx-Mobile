import React, { useEffect, useState } from 'react';
import { View, Image, ScrollView } from 'react-native';
import Title from 'components/typography/title';
import TextPrimary from 'components/typography/text-primary';
import KeyboardAvoid from 'components/keyboard-avoid';
import MessagesIcon from 'assets/svgs/stepper/messages.svg';
import ReplyIcon from 'assets/svgs/stepper/reply.svg';
import AudioCallIcon from 'assets/svgs/stepper/audio-call.svg';
import VideoCallIcon from 'assets/svgs/stepper/video-call.svg';
import EyesEmoji from 'assets/images/eyes-emoji.png';
import { updateSettingsMessage } from 'services/user';
import MonetizationItem from '../components/monetization-item';
import BtnSubmit from '../components/btn-submit';
import LoadingIndicator from 'components/loading-indicator';
import LoadingModal from 'components/modals/loading';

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

interface Step3MonetizationProps {
  view: 'intro' | 'settings';
  profileData: any;
  setProfileData: (data: any) => void;
  setCurrentStep: (step: number) => void;
  setView: (view: 'intro' | 'settings') => void;
}

const Step3_Monetization = ({
  profileData,
  setProfileData,
  setCurrentStep,
  setView,
  view
}: Step3MonetizationProps) => {
  const [monetizationState, setMonetizationState] = useState({
    messages: { enabled: false, price: '' },
    reply: { enabled: false, price: '' },
    audioCall: { enabled: false, price: '' },
    videoCall: { enabled: false, price: '' }
  });
  const [isStepValid, setIsStepValid] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (profileData.user?.settings) {
      setMonetizationState(profileData.user.settings);
    }
  }, [profileData]);

  useEffect(() => {
    const isEnabled = Object.values(monetizationState).some(
      option => option.enabled && option.price !== ''
    );
    setIsStepValid(isEnabled);
  }, [monetizationState]);

  const handleContinue = async () => {
    if (monetizationState.messages.enabled || monetizationState.reply.enabled) {
      setIsLoading(true);
      const data = {
        message_price: Number(monetizationState.messages.price) || null,
        reply_price: Number(monetizationState.reply.price) || null
      };
      
      const updatedSettings = {
        ...monetizationState,
        messages: { ...monetizationState.messages, enabled: true },
        reply: { ...monetizationState.reply, enabled: true }
      };
      
      setMonetizationState(updatedSettings);
      setProfileData({
        user: { ...profileData.user, settings: updatedSettings }
      });
      
      const res = await updateSettingsMessage(data);

      if (res) {
        setIsLoading(false);
        setCurrentStep(4);
      } else {
        setIsLoading(false);
      }
    }
  };

  if (view === 'intro') {
    return (
      <View className='flex-1 justify-center justify-between items-center'>
        <View className='flex-1 items-center'>
          <View className='flex-1 items-center justify-center'>
            <Image
              source={EyesEmoji}
              style={{ width: 84, height: 84 }}
              resizeMode='contain'
            />
            <Title className='text-center mt-4 mb-2 text-2xl'>
              Monetize your attention
            </Title>
            <TextPrimary className='text-center text-txt-dm-secondary text-[17px] max-w-[305px]'>
              Earn money by interacting with AlemX users! Choose what users pay
              you for, set your prices, and manage settings anytime.
            </TextPrimary>
          </View>
        </View>
        <BtnSubmit
          handleContinue={() => setView('settings')}
          disabled={false}
          title='Set up now'
          className='bg-[#d634e]'
        />
      </View>
    );
  }

  return (
    <KeyboardAvoid className='flex-1'>
      {isLoading && <LoadingModal />}
      <View className='flex-1 justify-between'>
        <View className='flex-1'>
          <TextPrimary className='text-center text-txt-dm-secondary mb-8 max-w-[290px] mx-auto'>
            Enable the options you wish to charge for. Set prices individually.
          </TextPrimary>
          <ScrollView className='flex-1' showsVerticalScrollIndicator={false}>
            {MONETIZATION_OPTIONS.map(option => (
              <MonetizationItem
                key={option.id}
                option={option}
                state={monetizationState}
                setState={setMonetizationState}
              />
            ))}
          </ScrollView>
        </View>
        <BtnSubmit
          handleContinue={handleContinue}
          disabled={!isStepValid}
          title='Next'
          className='bg-[#d634e]'
        />
      </View>
    </KeyboardAvoid>
  );
};

export default Step3_Monetization;