import React from 'react';
import { View } from 'react-native';
import HeaderStepper from './steps/header-stepper';
const STEPS = [1, 2, 3, 4];

const STEP_TITLES = [
  'Fill your profile',
  'Choose your interests',
  'Paid attention',
  'Quick access'
];
const STEP_SUBTITLES = [
  'Add a photo and fill in all fields to complete your profile.',
  'Select the topics to tailor your recommendations.',
  '-',
  '-'
];

interface OnboardingStepperProps {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  view?: 'intro' | 'settings';
}

const OnboardingStepper = ({
  currentStep,
  setCurrentStep,
  view
}: OnboardingStepperProps) => {
  return (
    <View className=' items-center'>
      <View className='flex-row items-center gap-3'>
        {STEPS.map(step => (
          <View
            key={step}
            className={`w-[41px] h-1 rounded-full ${
              currentStep === step ? 'bg-white' : 'bg-slate-500'
            }`}
          />
        ))}
      </View>
      <HeaderStepper
        currentStep={currentStep}
        setCurrentStep={setCurrentStep}
        title={STEP_TITLES[currentStep - 1]}
        subtitle={STEP_SUBTITLES[currentStep - 1]}
        view={view}
      />
    </View>
  );
};

export default OnboardingStepper;
