import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import type {
  MyProfileStackScreenProps,
  RootStackScreenProps
} from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import TextPrimary from 'components/typography/text-primary';
import LoadingModal from 'components/modals/loading';
import { changeInterestsUser } from 'services/user/change-interests';
import useUser from 'store/user';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';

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

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function AttentionSettingsScreen({ navigation }: ScreenProps) {
  const user = useUser(state => state.user);
  const [selected, setSelected] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { showSuccess, showError } = useAppToast();
  useEffect(() => {
    if (user?.interests) {
      // In this app interests are stored as stringified JSON starting with {'interests': [...]}
      if (typeof user.interests === 'string' && user.interests !== 'None') {
        try {
          const validJsonString = user.interests.replace(/'/g, '"');
          const parsed = JSON.parse(validJsonString);
          if (parsed?.interests && Array.isArray(parsed.interests)) {
            setSelected(parsed.interests);
          }
        } catch (error) {
          console.error('Error parsing interests:', error);
        }
      }
    }
  }, [user]);

  const toggleInterest = (id: string) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);
      const data = {
        interests: selected
      };
      await changeInterestsUser(data);
      showSuccess("Interests updated successfully")
      setTimeout(() => {
        navigation.goBack();
      }, 1000);
    } catch (e) {
      console.error('Error change interests: ' + e);
      showError("Failed to update interests")
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {isLoading && <LoadingModal />}

      <ScreenHeader
        title="Choose your interests"
        customHandle={() => navigation.goBack()}
      />

      <ScrollView className="flex-1 px-4 mt-4" showsVerticalScrollIndicator={false}>
        <TextPrimary className="text-gray-400 text-center mb-8 px-8 text-base">
          Select the topics to tailor your recommendations.
        </TextPrimary>

        <View className="flex-row flex-wrap justify-center gap-3 pb-10">
          {INTERESTS.map(interest => {
            const isActive = selected.includes(interest.id);
            return (
              <TouchableOpacity
                key={interest.id}
                onPress={() => toggleInterest(interest.id)}
                className={`px-4 py-2.5 rounded-full border-2 ${isActive ? 'bg-[#FF4D671A] border-[#FF4D67]' : 'border-gray-800 bg-[#1A1B2B]'
                  }`}
                style={isActive ? styles.activeShadow : undefined}
              >
                <TextPrimary className={`${isActive ? 'text-white' : 'text-gray-400'} text-base font-inter-regular`}>
                  {interest.label}
                </TextPrimary>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <View className="px-5 py-4 mb-20">
        <TouchableOpacity
          onPress={handleSave}
          disabled={selected.length === 0}
          className={`w-full h-14 rounded-2xl items-center justify-center ${selected.length > 0 ? 'bg-[#FF4D67]' : 'bg-[#1A1B2B] opacity-50'
            }`}
        >
          <TextPrimary className="text-white text-lg font-bold">
            Save changes
          </TextPrimary>
        </TouchableOpacity>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  activeShadow: {
    shadowColor: '#FF4D67',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  }
});

export default AttentionSettingsScreen;
