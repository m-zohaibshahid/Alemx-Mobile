import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import { addInterests } from 'services/user';
import Toast from 'react-native-toast-message';
import BtnSubmit from '../components/btn-submit';
import LoadingModal from 'components/modals/loading';

const INTERESTS = [
  { id: 'humor', label: '😂 Humor' },
  { id: 'travel', label: '✈️ Travel' },
  { id: 'pets', label: '🐶 Pets' },
  { id: 'food', label: '🍕 Food' },
  { id: 'sports', label: '⚽ Sports' },
  { id: 'creativity', label: '🎨 Creativity' },
  { id: 'gaming', label: '🎮 Gaming' },
  { id: 'science', label: '🔬 Science' },
  { id: 'dance', label: '💃 Dance' },
  { id: 'education', label: '📚 Education' },
  { id: 'diy', label: '🔨 DIY' },
  { id: 'beauty', label: '💄 Beauty' },
  { id: 'culture', label: '🎭 Culture' },
  { id: 'vehicles', label: '️️🏍️ Vehicles' },
  { id: 'music', label: '🎧 Music' },
  { id: 'hacks & tips', label: '💡 Hacks & Tips' },
  { id: 'nature', label: '🌲 Nature' }
];

interface Step2ChooseInterestsProps {
  profileData: any;
  setProfileData: (data: any) => void;
  setCurrentStep: (step: number) => void;
}

const Step2_ChooseInterests = ({
  profileData,
  setCurrentStep,
  setProfileData
}: Step2ChooseInterestsProps) => {
  const [selected, setSelected] = useState<string[]>([]);
  const [isValid, setIsValid] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    if (profileData.user?.interests) {
      setSelected(profileData.user.interests);
    }
  }, [profileData]);

  useEffect(() => {
    if (selected.length > 0) {
      setIsValid(true);
    } else {
      setIsValid(false);
    }
  }, [selected, setIsValid]);

  const handleContinue = async () => {
    try {
      setIsLoading(true);
      if (selected.length > 0) {
        setIsValid(true);
        setProfileData({ interests: selected });
        const res = await addInterests({ interests: selected });
        if (res) {
          setCurrentStep(3);
        }
      } else {
        setIsValid(false);
      }
    } catch (error) {
      console.log('error', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to update interests'
      });
    } finally {
      setIsLoading(false);
    }
  };
  const toggleInterest = (id: string) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <>
      {isLoading && <LoadingModal />}
      <View className='flex-1 justify-between'>
        <View className='flex-1 items-center justify-center'>
          <View className='flex-row flex-wrap justify-center gap-3'>
            {INTERESTS.map(interest => (
              <TouchableOpacity
                key={interest.id}
                onPress={() => toggleInterest(interest.id)}
                className={`px-4 py-2 rounded-full border-2 ${
                  selected.includes(interest.id)
                    ? 'bg-primary border-primary'
                    : 'border-gray-600'
                }`}
                style={
                  selected.includes(interest.id)
                    ? {
                        shadowColor: 'rgba(214, 51, 78, 0.5)',
                        shadowOffset: { width: 0, height: 0 },
                        shadowOpacity: 1,
                        shadowRadius: 7,
                        backgroundColor: 'rgba(230, 56, 85, 0.1)'
                      }
                    : undefined
                }>
                <TextPrimary
                  className={`${
                    selected.includes(interest.id)
                      ? 'text-white'
                      : 'text-gray-300'
                  } text-[15px]`}>
                  {interest.label}
                </TextPrimary>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <BtnSubmit
          handleContinue={() => handleContinue()}
          disabled={!isValid}
          title='Next'
          className='bg-[#d 6334e]'
        />
      </View>
    </>
  );
};

export default Step2_ChooseInterests;
