import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface InitialConfirmScreenProps {
  onContinue: () => void;
}

const InitialConfirmScreen: React.FC<InitialConfirmScreenProps> = ({ onContinue }) => {
  // Get the full screen dimensions
  const screenHeight = Dimensions.get('window').height * 0.88;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
          <View style={[styles.containerContentStyles, { height: screenHeight }]}>
            <View style={styles.content}>
              <Text style={styles.title}>
                Are you sure you want to delete your account?
              </Text>

              <Text style={styles.description}>
                Once you delete your account, it cannot be undone. All your data will be
                permanently erased from this app including your profile information,
                preferences, saved content, and any activity history.
              </Text>

              <Text style={styles.description}>
                We're sad to see you go, but we understand that sometimes it's
                necessary. Please take a moment to consider the consequences before
                proceeding.
              </Text>
            </View>
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                onPress={onContinue}
                style={styles.button}
              >
                <Text style={styles.buttonText}>Yes, continue</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#191B2A',
  },
  container: {
    flex: 1,
    paddingVertical: 24,
  },
  containerContentStyles: {
    flex: 1,
    paddingHorizontal: 20,
    flexDirection: 'column',
    justifyContent: 'space-between',
    paddingBottom: 60,
  },
  content: {
    flex: 1,
  },
  title: {
    color: '#D1D5DB',
    textAlign: 'left',
    marginBottom: 24,
    fontSize: 20,
    fontFamily: 'int-medium',
    fontWeight: '700',
    lineHeight: 24,
  },
  description: {
    color: '#FFFFFFCC',
    lineHeight: 24,
    marginBottom: 16,
    fontSize: 16,
    fontFamily: 'int-regular',
    fontWeight: '400',
  },
  buttonContainer: {
    // paddingBottom: 32,
  },
  button: {
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E56B1A',
  },
  buttonText: {
    color: '#FFFFFF',
    fontFamily: 'int-regular',
    fontSize: 16,
    fontWeight: '400',
  },
});

export default InitialConfirmScreen;
