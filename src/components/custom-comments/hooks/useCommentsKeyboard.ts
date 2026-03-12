import { useCallback, useEffect, useState, useRef } from 'react';
import { Keyboard, Animated, Platform } from 'react-native';

export function useCommentsKeyboard(isSheetOpen: boolean) {
  const [keyboardHeight] = useState(new Animated.Value(0));
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  const handleKeyboardShow = useCallback(
    (event: any) => {
      Animated.timing(keyboardHeight, {
        toValue: event.endCoordinates.height,
        duration: Platform.OS === 'ios' ? 250 : 200,
        useNativeDriver: false
      }).start();
      setIsKeyboardVisible(true);
    },
    [keyboardHeight]
  );

  const handleKeyboardHide = useCallback(() => {
    Animated.timing(keyboardHeight, {
      toValue: 0,
      duration: Platform.OS === 'ios' ? 250 : 200,
      useNativeDriver: false
    }).start();
    setIsKeyboardVisible(false);
  }, [keyboardHeight]);

  useEffect(() => {
    if (!isSheetOpen) return;

    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const keyboardShowListener = Keyboard.addListener(showEvent, handleKeyboardShow);
    const keyboardHideListener = Keyboard.addListener(hideEvent, handleKeyboardHide);

    return () => {
      keyboardShowListener.remove();
      keyboardHideListener.remove();
    };
  }, [handleKeyboardShow, handleKeyboardHide, isSheetOpen]);

  return {
    keyboardHeight,
    isKeyboardVisible
  };
}

