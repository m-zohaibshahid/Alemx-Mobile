import React, { useState } from 'react';
import { View, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ScreenHeader from 'components/screen-header';
import useUser from 'store/user';
import type { UserIntensityData } from 'types/services/user';
import TextPrimary from 'components/typography/text-primary';
import LoadingModal from 'components/modals/loading';
import RadioUnselected from 'assets/svgs/radio-button.svg';
import RadioSelected from 'assets/svgs/radio-button-selected.svg';

const ADS_INTENSITY_LEVELS = [
  {
    id: 'WITHOUT',
    label: 'None',
    description: "Don't show any ads",
    price: '$0'
  },
  {
    id: 'EASY',
    label: 'Low',
    description: '2-3 ads daily',
    price: '$2–$3'
  },
  {
    id: 'MIDDLE',
    label: 'Medium',
    description: '3-6 ads daily',
    price: '$3–$6'
  },
  {
    id: 'PRO',
    label: 'High',
    description: '6-10 ads daily',
    price: '$6–$10'
  }
];

function AdsIntensityScreen() {
  const user = useUser(state => state.user);
  const setUser = useUser(state => state.setUser);
  const [selected, setSelected] = useState<UserIntensityData>(user?.ad_intensity || 'EASY');
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation();

  return (
    <>
      {isLoading && <LoadingModal />}

      <ScreenHeader
        title="Ads intensity"
        customHandle={() => navigation.goBack()}
      />

      <ScrollView className="flex-1 px-4 mt-4" showsVerticalScrollIndicator={false}>
        <TextPrimary className="text-gray-400 text-center mb-8 px-8 text-base font-inter-regular">
          Set your preferred ad level and get paid for your attention
        </TextPrimary>

        <View className="gap-4 pb-10">
          {ADS_INTENSITY_LEVELS.map((level) => {
            const isActive = selected === level.id;
            return (
              <TouchableOpacity
                key={level.id}
                onPress={() => setSelected(level.id as UserIntensityData)}
                activeOpacity={0.7}
                className={`p-5 rounded-3xl flex-row items-center justify-between border-2 ${isActive ? 'bg-[#1E2033] border-[#FF4D67]' : 'bg-[#1A1B2B] border-transparent'
                  }`}
                style={isActive ? styles.activeShadow : undefined}
              >
                <View className="flex-1">
                  <TextPrimary className="text-white text-xl font-bold mb-1">
                    {level.label}
                  </TextPrimary>
                  <TextPrimary className="text-gray-400 text-sm mb-2 font-inter-regular">
                    {level.description}
                  </TextPrimary>
                  <TextPrimary className="text-white text-lg font-bold">
                    {level.price}
                  </TextPrimary>
                </View>

                <View className="ml-4">
                  {isActive ? (
                    <RadioSelected width={24} height={24} />
                  ) : (
                    <RadioUnselected width={24} height={24} />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  activeShadow: {
    shadowColor: '#FF4D67',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  }
});

export default AdsIntensityScreen;
