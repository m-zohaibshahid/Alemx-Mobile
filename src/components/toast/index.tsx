import React from 'react';

import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Toast from 'react-native-toast-message';
import { BlurView } from '@react-native-community/blur';

import { IS_IOS } from 'lib/constants/platform';

import SuccessIcon from 'assets/svgs/success-icon.svg';
import ErrorIcon from 'assets/svgs/error-icon.svg';
import WarningIcon from 'assets/svgs/warning-icon.svg';
import CheckmarkIcon from 'assets/svgs/checkmark-white.svg';
import IconButton from 'components/icon-button';

import PointsIcon from 'assets/svgs/undo.svg';

interface ToastContentProps {
  icon: React.ReactNode;
  text1: string;
  text2: string;
  padding?: string;
}

function ToastContent({ icon, text1, text2, padding }: ToastContentProps) {
  return (
    <View className={`w-full ${padding} max-h-16 `}>
      <View className='w-full h-auto border border-gray-2 rounded-lg'>
        {IS_IOS ? (
          <BlurView
            blurType='light'
            blurAmount={10}
            style={{
              padding: 16,
              minHeight:94,
              borderRadius: 8
            }}>
            <View className='flex-row items-center'>
              {icon}
              <View className='flex-col flex-1'>
                <Text
                  className='font-inter font-normal text-sm text-lm-primary'
                  style={{ flexShrink: 1 }}>
                  {text1}
                </Text>
                <Text
                  className='font-inter font-light text-xs text-lm-primary'
                  style={{ flexShrink: 1 }}>
                  {text2}
                </Text>
              </View>
            </View>
          </BlurView>
        ) : (
          <View className='p-4 rounded-lg bg-[#6a6f7d]'>
            <View className='flex-row items-center'>
              {icon}
              <View className='flex-col flex-1'>
                <Text
                  className='font-inter font-normal text-sm text-lm-primary'
                  style={{ flexShrink: 1 }}>
                  {text1}
                </Text>
                <Text
                  className='font-inter font-light text-xs text-lm-primary'
                  style={{ flexShrink: 1 }}>
                  {text2}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

function ToastCopiedContent({ padding = 'px-4' }: { padding?: string }) {
  return (
    <View className='w-full items-center justify-center' style={{ paddingHorizontal: 16 }}>
      <View 
        className='items-center justify-center py-4 px-6 rounded-2xl'
        style={{ 
          backgroundColor: '#1A1A1A',
          minWidth: 120
        }}>
        <View className='items-center'>
          <View className='mb-2'>
            <CheckmarkIcon width={24} height={24} />
          </View>
          <Text className='font-inter font-medium text-base text-white'>
            Copied!
          </Text>
        </View>
      </View>
    </View>
  );
}

function ToastUndoContent({
  text1,
  text2,
  onPress,
  padding = 'px-4'
}: {
  text1: string;
  text2: string;
  onPress: () => void;
  padding?: string;
}) {
  return (
    <View className={`w-full ${padding} max-h-16`}>
      <View className='w-full h-auto border border-gray-2 rounded-lg'>
        {IS_IOS ? (
          <BlurView
            blurType='light'
            blurAmount={10}
            style={{
              padding: 16,
              minHeight:94,
              borderRadius: 8
            }}>
            <View className='flex-row items-center justify-between'>
              <View className='flex-col flex-1 mr-2'>
                <Text
                  className='font-inter font-normal text-sm text-lm-primary'
                  style={{ flexShrink: 1 }}>
                  {text1}
                </Text>
                <Text
                  className='font-inter font-light text-xs text-lm-primary'
                  style={{ flexShrink: 1 }}>
                  {text2}
                </Text>
              </View>
              <IconButton onPress={onPress}>
                <PointsIcon color='white' width={20} height={20} />
              </IconButton>
            </View>
          </BlurView>
        ) : (
          <View className='p-4 rounded-lg bg-[#6a6f7d]'>
            <View className='flex-row items-center justify-between'>
              <View className='flex-col flex-1 mr-2'>
                <Text
                  className='font-inter font-normal text-sm text-lm-primary'
                  style={{ flexShrink: 1 }}>
                  {text1}
                </Text>
                <Text
                  className='font-inter font-light text-xs text-lm-primary'
                  style={{ flexShrink: 1 }}>
                  {text2}
                </Text>
              </View>
              <IconButton onPress={onPress}>
                <PointsIcon color='white' width={20} height={20} />
              </IconButton>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

function ToastContainer({ padding }: { padding?: string }) {
  const { top, bottom } = useSafeAreaInsets();

  const toastConfig = {
    success: ({ text1, text2 }: { text1?: string; text2?: string }) => (
      <ToastContent
        icon={<SuccessIcon className='mr-2' />}
        text1={text1 || ''}
        text2={text2 || ''}
        padding={padding}
      />
    ),
    error: ({ text1, text2 }: { text1?: string; text2?: string }) => (
      <ToastContent
        icon={<ErrorIcon className='mr-2' width={32} height={32} />}
        text1={text1 || ''}
        text2={text2 || ''}
        padding={padding}
      />
    ),
    warning: ({ text1, text2 }: { text1?: string; text2?: string }) => (
      <ToastContent
        icon={<WarningIcon className='mr-2' width={32} height={32} />}
        text1={text1 || ''}
        text2={text2 || ''}
        padding={padding}
      />
    ),
    undo: ({
      text1,
      text2,
      onPress,
      visibilityTime
    }: {
      text1?: string;
      text2?: string;
      onPress: () => void;
      visibilityTime: number;
    }) => (
      <ToastUndoContent
        text1={text1 || ''}
        text2={text2 || ''}
        onPress={onPress}
        padding={padding}
      />
    ),
    copied: () => (
      <ToastCopiedContent padding={padding} />
    )
  };

  return (
    <Toast
      position='top'
      topOffset={top + 10}
      bottomOffset={bottom + 20}
      visibilityTime={2000}
      config={toastConfig}
      autoHide={true}
    />
  );
}

export default ToastContainer;
