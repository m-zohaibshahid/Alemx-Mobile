import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import Title from 'components/typography/title';
import BtnGoBackStep from './btn_go_back';
import TextPrimary from 'components/typography/text-primary';

interface HeaderStepperProps {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  title?: string;
  subtitle?: string;
  view: 'intro' | 'settings' | undefined;
}

const HeaderStepper = ({
  currentStep,
  setCurrentStep,
  title,
  subtitle,
  view
}: HeaderStepperProps) => {
  return (
    <View className='items-center justify-between w-full mt-4'>
      <View className='flex-row items-center justify-between w-full mb-[6px]'>
        {currentStep !== 1 && (
          <BtnGoBackStep
            currentStep={currentStep}
            setCurrentStep={setCurrentStep}
          />
        )}
        <Title className='text-center text-2xl w-full'>
          {currentStep === 3 && view === 'settings'
            ? 'Your paid attention'
            : title}
        </Title>
        {currentStep !== 1 && <View className='w-5 h-5' />}
      </View>
      {currentStep < 3 && (
        <TextPrimary className='text-center text-txt-dm-secondary max-w-[305px]'>
          {subtitle}
        </TextPrimary>
      )}
    </View>
  );
};

export default HeaderStepper;
