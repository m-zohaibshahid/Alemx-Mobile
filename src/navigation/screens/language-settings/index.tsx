import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';
import ScreenHeader from 'components/screen-header';


interface Language {
  id: string;
  name: string;
  nativeName: string;
  flag: string;
  code: string;
}

const languages: Language[] = [
  {
    id: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇬🇧',
    code: 'en'
  },
  {
    id: 'fr',
    name: 'Français',
    nativeName: 'Français',
    flag: '🇫🇷',
    code: 'fr'
  },
  {
    id: 'ar',
    name: 'العربية',
    nativeName: 'Arabic',
    flag: '🟢',
    code: 'ar'
  },
  {
    id: 'tr',
    name: 'Türkçe',
    nativeName: 'Turkish',
    flag: '🇹🇷',
    code: 'tr'
  },
  {
    id: 'az',
    name: 'Azərbaycan dili',
    nativeName: 'Azerbaijani',
    flag: '🇦🇿',
    code: 'az'
  },
  {
    id: 'fa',
    name: 'فارسی',
    nativeName: 'Persian',
    flag: '🇮🇷',
    code: 'fa'
  }
];

const LanguageSettingsScreen: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'LanguageSettings'>['navigation']>();
  const [selectedLanguage, setSelectedLanguage] = useState('en'); // Default to English

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleLanguageSelect = useCallback((languageId: string) => {
    setSelectedLanguage(languageId);
    // TODO: Implement language change logic here
    console.log('Selected language:', languageId);
  }, []);

  const handleApplyLanguage = useCallback(() => {
    // TODO: Implement apply language logic here
    console.log('Applying language:', selectedLanguage);
    navigation.goBack();
  }, [selectedLanguage, navigation]);

  const renderLanguageItem = useCallback(({ item, index }: { item: Language; index: number }) => {
    const isSelected = selectedLanguage === item.id;
    const isFirst = index === 0;
    const isLast = index === languages.length - 1;

    return (
      <View>
<TouchableOpacity
  onPress={() => handleLanguageSelect(item.id)}
  className={`flex-row items-center py-4 px-4 ${
    isFirst ? 'rounded-t-xl' : ''
  } ${isLast ? 'rounded-b-xl' : ''} ${
    isFirst && isLast ? 'rounded-xl' : ''
  }`}
  activeOpacity={0.7}
>
  <View className="flex-1 flex-row items-center justify-between">
    {/* Flag and Language Name */}
    <View className="flex-row items-center flex-1 mr-3">
      <View className="w-10 h-10 items-center justify-center">
        <Text className="text-2xl">{item.flag}</Text>
      </View>

      {/* Force LTR direction for the text container */}
      <View
        className="flex-1 ml-3"
        style={{flexDirection: 'row'}}
      >
        <Text
          className="text-white text-base font-int-regular flex-1"
          style={{
            textAlign: 'left',
            writingDirection: 'ltr' // Force left-to-right direction
          }}
        >
          {item.name}
        </Text>
      </View>
    </View>

    {/* Radio Button */}
    <View className={`w-6 h-6 rounded-full border-2 ${
      isSelected ? 'bg-red-500 border-red' : 'border-gray-400'
    }`}>
      {isSelected && (
        <View className="w-full h-full items-center justify-center">
          <View className="w-3 h-3 rounded-full bg-red" />
        </View>
      )}
    </View>
  </View>
</TouchableOpacity>

        {/* Horizontal line separator */}
        {!isLast && (
          <View className="h-px bg-gray-600 mx-4" />
        )}
      </View>
    );
  }, [selectedLanguage, handleLanguageSelect]);

  return (
    <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title="Language"
        customHandle={handleBack}
        rightElement={<View className="w-10" />}
        textStyles="text-lg font-bold"
      />

      <View className="flex-1 px-4 pt-4">
        <View className="bg-dark-blue-3 rounded-xl overflow-hidden">
          <FlatList
            data={languages}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item, index }) => renderLanguageItem({ item, index })}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
            removeClippedSubviews={false}
          />
        </View>
      </View>

    </SafeAreaView>
  );
};

export default LanguageSettingsScreen;
