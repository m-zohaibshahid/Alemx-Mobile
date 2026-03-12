// screens/Onboarding/steps/Step5_Complete.tsx
import React from 'react';
import { View } from 'react-native';
import Title from 'components/typography/title';
import Button from 'components/button';
import SuccessIcon from 'assets/svgs/stepper/success-verified.svg';
import { User } from 'types/base/User';
import useUser from 'store/user';

interface Step5CompleteProps {
  user: User;
}

const Step5_Complete = ({ user }: Step5CompleteProps) => {
  const setUser = useUser(state => state.setUser);
  console.log('user', user);

  return (
    <View className='flex-1 justify-center items-center px-4'>
      <SuccessIcon width={185} height={185} />
      <Title className='text-center mt-6 mb-8 text-xl'>
        Your profile has been successfully created and verified.
      </Title>
      <View className=' rounded-2xl w-full'>
        <Button
          className='bg-[#d6334e] py-[14px] h-[54px]'
          onPress={() => {
            setUser(user.user);
          }}>
          Start exploring
        </Button>
      </View>
    </View>
  );
};

export default Step5_Complete;
