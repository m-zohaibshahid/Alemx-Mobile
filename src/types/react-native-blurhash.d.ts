declare module 'react-native-blurhash' {
  import { ComponentType } from 'react';
  import { StyleProp, ViewStyle } from 'react-native';

  export interface BlurhashProps {
    blurhash: string;
    style?: StyleProp<ViewStyle>;
    resizeMode?: 'cover' | 'contain' | 'stretch' | 'center';
    decodeWidth?: number;
    decodeHeight?: number;
    decodePunch?: number;
    decodeAsync?: boolean;
    onLoadStart?: () => void;
    onLoadEnd?: () => void;
    onLoadError?: (message?: string) => void;
  }

  export const Blurhash: ComponentType<BlurhashProps>;
}
