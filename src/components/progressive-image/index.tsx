import React, { useRef } from 'react';
import { View, StyleSheet, Animated, StyleProp, ImageStyle } from 'react-native';
import FastImage, { FastImageProps } from 'react-native-fast-image';
/// <reference path="../../types/react-native-blurhash.d.ts" />
import { Blurhash } from 'react-native-blurhash';

interface ProgressiveImageProps extends Omit<FastImageProps, 'source' | 'style'> {
  /** When provided, used as placeholder instead of thumbnail. Takes precedence over thumbnailSource. */
  blurhash?: string;
  /** Thumbnail image URI. Used as placeholder when blurhash is not provided. */
  thumbnailSource?: { uri: string };
  source: { uri: string };
  style?: StyleProp<ImageStyle>;
  /** Decode resolution for Blurhash. Use 16 for lists, 32 otherwise. Default 32. */
  blurhashDecodeWidth?: number;
  blurhashDecodeHeight?: number;
}

const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);

const styles = StyleSheet.create({
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  container: {
    backgroundColor: '#e1e4e8',
  },
  placeholderFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});

const ProgressiveImage: React.FC<ProgressiveImageProps> = ({
  blurhash,
  thumbnailSource,
  source,
  style,
  resizeMode = 'cover',
  blurhashDecodeWidth = 32,
  blurhashDecodeHeight = 32,
  ...props
}) => {
  const imageOpacity = useRef(new Animated.Value(0)).current;

  const fadeIn = (anim: Animated.Value) => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 250,
      useNativeDriver: true,
    }).start();
  };

  const useBlurhash = !!blurhash?.trim();


  return (
    <View style={[styles.container, style]}>
        <View style={styles.placeholderFill} pointerEvents="none">
          <Blurhash
            blurhash={blurhash!}
            style={StyleSheet.absoluteFill}
            resizeMode={resizeMode as 'cover' | 'contain' | 'stretch' | 'center'}
            decodeWidth={blurhashDecodeWidth}
            decodeHeight={blurhashDecodeHeight}
            decodeAsync
          />
        </View>
      <AnimatedFastImage
        {...props}
        source={{
          uri: source.uri,
          priority: FastImage.priority.normal,
          cache: FastImage.cacheControl.immutable,
        }}
        style={[styles.imageOverlay, style, { opacity: imageOpacity }] as any}
        onLoad={() => fadeIn(imageOpacity)}
        resizeMode={resizeMode}
      />
    </View>
  );
};

export default ProgressiveImage;
