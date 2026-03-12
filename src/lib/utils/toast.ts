import Toast from 'react-native-toast-message';

export function showErrorToast(text2?: string) {
  Toast.show({
    type: 'error',
    text1: 'Error occurred',
    ...(text2 ? { text2 } : {})
  });
}

export function showSuccessToast(text2?: string) {
  Toast.show({
    type: 'success',
    text1: 'Success!',
    ...(text2 ? { text2 } : {})
  });
}

export function showWarningToast(text2?: string) {
  Toast.show({
    type: 'warning',
    text1: 'Warning!',
    ...(text2 ? { text2 } : {})
  });
}
export function showInfoToast(text1?: string, text2?: string) {
  Toast.show({
    type: 'info',
    text1: text1 || 'Info!',
    ...(text2 ? { text2 } : {})
  });
}

export function showUndoToast({
  text2,
  onPress,
  visibilityTime = 2000
}: {
  text2: string;
  onPress?: () => void;
  visibilityTime?: number;
}) {
  Toast.show({
    type: 'undo',
    text1: 'Undo!',
    text2: text2,
    onPress: onPress,
    visibilityTime
  });
}

export function showCopiedToast() {
  Toast.show({
    type: 'copied',
    visibilityTime: 2000,
    position: 'center'
  });
}
