import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CompositeScreenProps } from '@react-navigation/native';

import Accordion from 'components/accordion';
import ScreenHeader from 'components/screen-header';
import type {
  RootStackScreenProps,
  MyProfileStackScreenProps,
} from 'types/navigation';

type Question = {
  question: string;
  answer: string;
};

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function FAQScreen({ navigation }: ScreenProps) {
  const questions: Question[] = [
    {
      question: 'What login options are available in the app?',
      answer:
        'You can log in using Google, Apple, as well as Facebook, Instagram, and Twitter.',
    },
    {
      question: 'What languages is the app available in?',
      answer:
        'Currently, our app is only available in English, but we plan to add more languages in the near future.',
    },
    {
      question: 'Can I create multiple accounts?',
      answer:
        'No, each user can create only one account on AlemX, and we strongly recommend sticking to this rule.',
    },
    {
      question: 'How can I delete my account?',
      answer: 'You can delete your account in the profile settings.',
    },
    {
      question: 'Is AlemX supported on tablets?',
      answer: 'Yes, AlemX is supported on all tablet versions.',
    },
    {
      question: 'How can I reset my password?',
      answer:
        'You can reset your password on the login page of our app, or if you are already logged in, you can change it in the settings.',
    },
    {
      question: 'How can I send a message?',
      answer:
        'You can use the messenger inside AlemX to send messages to other users.',
    },
    {
      question: 'Can I send a message if the recipient is offline?',
      answer:
        'Yes, regardless of whether the recipient is online or offline, you can send them a message.',
    },
    {
      question: 'Are stickers and GIFs supported?',
      answer:
        'Yes, AlemX messenger supports various stickers, and you can purchase them using Alem Seconds.',
    },
    {
      question: 'How can I contact support?',
      answer:
        "There is a 'Contact Support' button in the previous window. Reach out to us, and our operators will respond promptly to assist you.",
    },
    {
      question: 'How can I report a bug?',
      answer:
        'You can contact our support team, and they will work quickly to resolve the issue.',
    },
  ] as const;

  return (
    <SafeAreaView className="flex-1" edges={['bottom']}>
      <ScreenHeader
        title="FAQ"
        customHandle={() => navigation.goBack()}
        rightElement={<View className="w-[32px]" />}
        st="flex-row justify-between"
        textStyles="text-center"
      />
      <ScrollView>
        <View className="mt-[15px]" style={{ rowGap: 5 }}>
          {questions.map((item, index) => (
            <Accordion
              title={item.question}
              wrapperStyles="bg-dm-primary rounded-lg mx-4 border border-dm-primary"
              hiddenLine
              isLine
              key={index}>
              <Text className="mx-4 px-4 pb-5 font-inter text-xs font-normal text-gray-5">
                {item.answer}
              </Text>
            </Accordion>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default FAQScreen;
