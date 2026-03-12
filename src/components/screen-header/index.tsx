import React, { memo, useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import IconButton from 'components/icon-button';
import TextPrimary from 'components/typography/text-primary';
import ArrowIcon from 'assets/svgs/backArrowIcon.svg';
import { View } from 'react-native';

interface Props {
  backIcon?: boolean;
  title: string;
  rightElement?: React.ReactNode;
  rightComponent?: React.ReactNode;
  onRightPress?: () => void;
  RightIcon?: React.ElementType;
  customHandle?: () => void;
  st?: string;
  textStyles?: string;
  textContainerStyles?: string;
}

function ScreenHeader({
  backIcon = true,
  title,
  rightElement,
  rightComponent,
  onRightPress,
  RightIcon,
  customHandle,
  st,
  textStyles,
  textContainerStyles = ''
}: Props) {
  const navigation = useNavigation();

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  return (
    <SafeAreaView
      edges={['top']}
      className={`flex-row items-center justify-between bg-primary-bg px-4 py-3 mt-1 ${st || ''}`}>
      {backIcon ? (
        <IconButton onPress={customHandle || handleBack} className='w-10 h-10'>
          <ArrowIcon />
        </IconButton>
      ) : (
        <View className='w-10' />
      )}

      <View className={`items-center justify-center flex-1 ${textContainerStyles}`}>
        <TextPrimary
          className={`text-lg font-semibold text-white ${textStyles || ''}`}
          numberOfLines={1}
          ellipsizeMode='tail'>
          {title}
        </TextPrimary>
      </View>

      {rightComponent || rightElement || (RightIcon ? (
        <IconButton onPress={onRightPress} className='w-10 h-10'>
          <RightIcon />
        </IconButton>
      ) : (
        <View className='w-10' />
      ))}
    </SafeAreaView>
  );
}

export default memo(ScreenHeader);
