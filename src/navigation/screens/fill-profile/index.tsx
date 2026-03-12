import React, { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import KeyboardAvoid from 'components/keyboard-avoid';
import LoadingModal from 'components/modals/loading';

import OnboardingStepper from 'components/stepper/onboardingStepper';
import Step1_ProfileInfo from 'components/stepper/steps/step_profileInfo';
import Step2_ChooseInterests from 'components/stepper/steps/step_chooseInterests';
import Step3_Monetization from 'components/stepper/steps/step_monetization';
import Step4_QuickAccess from 'components/stepper/steps/step_quickAccess';
import Step5_Complete from 'components/stepper/steps/step_complete';

import TextPrimary from 'components/typography/text-primary';

const FillProfileScreen = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [view, setView] = useState<'intro' | 'settings'>('intro');
  const [data, setData] = useState<any>({});
  const [profileData, setProfileData] = useState<any>({});

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Step1_ProfileInfo
            setIsSubmitting={setIsSubmitting}
            setData={setData}
            profileData={profileData}
            setProfileData={setProfileData}
            setCurrentStep={setCurrentStep}
            user={data}
          />
        );
      case 2:
        return (
          <Step2_ChooseInterests
            profileData={profileData}
            setProfileData={setProfileData}
            setCurrentStep={setCurrentStep}
          />
        );
      case 3:
        return (
          <Step3_Monetization
            view={view}
            setView={setView}
            profileData={profileData}
            setProfileData={setProfileData}
            setCurrentStep={setCurrentStep}
          />
        );
      case 4:
        return <Step4_QuickAccess setCurrentStep={setCurrentStep} />;
      case 5:
        return <Step5_Complete user={data} />;
      default:
        return null;
    }
  };

  return (
    <SafeAreaView className='flex-1 bg-[#131420]'>
      {isSubmitting && <LoadingModal />}
      <KeyboardAvoid className='flex-1'>
        <View className='flex-1 p-4 pb-0'>
          {currentStep < 5 && (
            <OnboardingStepper
              currentStep={currentStep}
              setCurrentStep={setCurrentStep}
              view={view}
            />
          )}
          {renderStep()}
          {currentStep < 5 && (
            <View className='pt-4'>
              {currentStep !== 1 && (
                <TouchableOpacity
                  className={`mx-auto py-[14px] px-5 min-h-[56px]`}
                  onPress={() => {
                    setCurrentStep(prev => prev + 1);
                  }}
                  disabled={view === 'intro' && currentStep === 3}>
                  {currentStep === 3 && view === 'intro' ? (
                    <></>
                  ) : (
                    <TextPrimary className='text-lg'>Skip</TextPrimary>
                  )}
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </KeyboardAvoid>
    </SafeAreaView>
  );
};

export default FillProfileScreen;
