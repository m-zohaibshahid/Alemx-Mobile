import React, { useCallback, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import type { AuthStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';

const PRIVACY_POLICY_URL = 'https://www.alemx.com/privacy-policy';

const PrivacyPolicyScreen: React.FC = () => {
  const navigation = useNavigation<AuthStackScreenProps<'PrivacyPolicy'>['navigation']>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleLoadEnd = useCallback(() => {
    setIsLoading(false);
  }, []);

  const handleError = useCallback(() => {
    setIsLoading(false);
    setError(true);
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title="Privacy Policy"
        customHandle={handleBack}
        rightElement={<View className="w-10" />}
        textStyles="text-lg font-bold"
      />

      <View className="flex-1">
        {error ? (
          <View className="flex-1 justify-center items-center px-4">
            <Text className="text-red-500 text-center text-lg font-semibold mb-2">
              Error Loading Privacy Policy
            </Text>
            <Text className="text-gray-300 text-center">
              Unable to load privacy policy. Please check your internet connection.
            </Text>
          </View>
        ) : (
          <>
            <WebView
              source={{ uri: PRIVACY_POLICY_URL }}
              style={{ flex: 1 }}
              showsVerticalScrollIndicator={true}
              showsHorizontalScrollIndicator={false}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              startInLoadingState={true}
              onLoadEnd={handleLoadEnd}
              onError={handleError}
            />
            {isLoading && (
              <View className="absolute inset-0 justify-center items-center bg-dark-blue">
                <ActivityIndicator size="large" color="#EF3A58" />
                <Text className="text-white mt-4">Loading privacy policy...</Text>
              </View>
            )}
          </>
        )}
      </View>
    </SafeAreaView>
  );
};

export default PrivacyPolicyScreen;
