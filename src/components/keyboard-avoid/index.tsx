import React, { useCallback } from 'react';
import {
  ScrollView,
  ScrollViewProps,
  Platform,
  KeyboardAvoidingView
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

function KeyboardAvoid({
  children,
  contentContainerStyle,
  ...rest
}: ScrollViewProps) {
  const onFocusEffect = useCallback(() => {
    // Відключаємо AvoidSoftInput щоб уникнути стрибання
    return () => {
      // Cleanup if needed
    };
  }, []);

  useFocusEffect(onFocusEffect);

  return (
    <KeyboardAvoidingView
      className='flex-1'
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
      <ScrollView
        bounces={false}
        overScrollMode='never'
        className='flex-1'
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior={
          Platform.OS === 'ios' ? 'never' : 'automatic'
        }
        contentContainerStyle={[
          {
            flexGrow: 1,
            alignSelf: 'stretch',
            paddingBottom: Platform.OS === 'ios' ? 20 : 0
          },
          contentContainerStyle
        ]}
        keyboardShouldPersistTaps='handled'
        keyboardDismissMode='interactive'
        {...rest}>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default KeyboardAvoid;
