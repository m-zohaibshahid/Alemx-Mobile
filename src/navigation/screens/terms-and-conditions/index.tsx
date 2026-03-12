import React, { useCallback } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';

interface TermsSection {
  id: string;
  title: string;
  content: string;
}

interface TermsItemProps {
  section: TermsSection;
  isLast: boolean;
}

const TermsItem: React.FC<TermsItemProps> = ({ section, isLast }) => {
  return (
    <View className="bg-dark-blue-2 mx-4 rounded-lg overflow-hidden">
      <View className="p-5">
        <Text className="font-inter text-lg font-bold text-white mb-3">
          {section.title}
        </Text>
        <Text className="font-inter text-sm font-normal text-gray-300 leading-6">
          {section.content}
        </Text>
      </View>
      {/* {!isLast && <View className="h-px bg-gray-700 mx-5" />} */}
    </View>
  );
};

const TermsAndConditionsScreen: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'TermsAndConditions'>['navigation']>();

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // JSON data structure for terms sections
  const termsSections: TermsSection[] = [
    {
      id: 'account-registration',
      title: '1. Account Registration and Security',
      content: 'By creating an account, you agree to provide accurate, current, and complete information. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account. We are not liable for any loss or damage arising from your failure to comply with these obligations.'
    },
    {
      id: 'user-conduct',
      title: '2. User Conduct',
      content: 'You agree to use the app only for lawful purposes and in a way that does not infringe the rights of, restrict or inhibit anyone else\'s use and enjoyment of the app. Prohibited behavior includes harassing or causing distress or inconvenience to any person, transmitting obscene or offensive content or disrupting the normal flow of dialogue within our app.'
    },
    {
      id: 'content-ownership',
      title: '3. Content Ownership',
      content: 'All content, including text, graphics, logos, images, and software, available through the app is the property of "AlemX" or its licensors and is protected by copyright and other intellectual property laws. You may not copy, modify, distribute, sell, or lease any part of our services or included software, nor may you reverse engineer or attempt to extract the source code of that software, unless laws prohibit those restrictions or you have our written permission.'
    },
    {
      id: 'privacy-policy',
      title: '4. Privacy Policy Overview',
      content: 'Your privacy is important to us. By using the app, you consent to the collection, use, and sharing of your information as outlined in our Privacy Policy. We encourage you to review our Privacy Policy carefully to understand our data practices and how we protect your information.'
    }
  ];

  return (
    <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title="Terms & Conditions"
        customHandle={handleBack}
        textContainerStyles="ml-20"
        textStyles="text-lg font-bold"
      />

      <ScrollView
        className="flex-1" 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {/* Terms Sections */}
        <View className="mt-6 space-y-4">
          {termsSections.map((section, index) => (
            <TermsItem
              key={section.id}
              section={section}
              isLast={index === termsSections.length - 1}
            />
          ))}
        </View>

        {/* Additional Content */}
        <View className="mt-8 px-4">
          <Text className="font-inter text-sm font-normal text-gray-400 text-center leading-6">
            By using AlemX, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions.
          </Text>
          
          <View className="mt-6">
            <Text className="font-inter text-sm font-medium text-white mb-2">
              Contact Information:
            </Text>
            <Text className="font-inter text-sm font-normal text-gray-300">
              support@alemx.com
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TermsAndConditionsScreen;
