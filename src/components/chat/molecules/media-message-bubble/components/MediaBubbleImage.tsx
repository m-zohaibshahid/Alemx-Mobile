import React from 'react';
import { Image, View, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import ProgressiveImage from 'components/progressive-image';
import { Blurhash } from 'react-native-blurhash';
import type { StyleProp, ImageStyle } from 'react-native';

const isLocalUri = (uri: string | undefined) =>
  !!uri && (uri.startsWith('ph://') || uri.startsWith('file://') || uri.startsWith('content://'));

const PLACEHOLDER_BG = '#1e2030';

export interface MediaBubbleImageOptions {
  isImage?: boolean;
  thumbnailUri?: string;
  blurhash?: string;
  useProgressive?: boolean;
}

interface MediaBubbleImageProps {
  uri: string | undefined;
  style: StyleProp<ImageStyle>;
  resizeMode?: 'cover' | 'contain';
  options?: MediaBubbleImageOptions;
}

export function MediaBubbleImage({
  uri,
  style,
  resizeMode = 'cover',
  options = {},
}: MediaBubbleImageProps) {
  const isImage = options.isImage ?? true;
  const useProgressive = options.useProgressive ?? false;
  const thumbnailUri = options.thumbnailUri?.trim();
  const blurhash = options.blurhash?.trim();

  const hasUri = !!uri && uri.trim().length > 0;

  if (!hasUri) {
    if (thumbnailUri) {
      return (
        <View style={[styles.placeholderContainer, style]}>
          {isLocalUri(thumbnailUri) ? (
            <Image source={{ uri: thumbnailUri }} style={[StyleSheet.absoluteFill, style]} resizeMode={resizeMode} />
          ) : (
            <FastImage
              source={{ uri: thumbnailUri, priority: FastImage.priority.normal, cache: FastImage.cacheControl.immutable }}
              style={[StyleSheet.absoluteFill, style]}
              resizeMode={resizeMode === 'contain' ? FastImage.resizeMode.contain : FastImage.resizeMode.cover}
            />
          )}
        </View>
      );
    }
    if (blurhash) {
      return (
        <View style={[styles.placeholderContainer, style]}>
          <Blurhash
            blurhash={blurhash}
            style={StyleSheet.absoluteFill}
            resizeMode={resizeMode as 'cover' | 'contain' | 'stretch' | 'center'}
            decodeWidth={16}
            decodeHeight={16}
            decodeAsync
          />
        </View>
      );
    }
    return <View style={[styles.placeholderContainer, style, { backgroundColor: PLACEHOLDER_BG }]} />;
  }

  // When media is already local (downloaded/cached), show directly without blur to avoid delay
  if (isImage && useProgressive && !isLocalUri(uri)) {
    const thumbUri = thumbnailUri || uri;
    const progressiveBlurhash = blurhash || 'LEHV6nWB2yk8pyo0adR*.7kCMdnj';
    return (
      <ProgressiveImage
        blurhash={progressiveBlurhash}
        thumbnailSource={{ uri: thumbUri }}
        source={{ uri }}
        style={style}
        resizeMode={resizeMode}
        blurhashDecodeWidth={16}
        blurhashDecodeHeight={16}
      />
    );
  }

  if (isImage) {
    if (isLocalUri(uri)) {
      return <Image source={{ uri }} style={style} resizeMode={resizeMode} />;
    }
    return (
      <FastImage
        source={{
          uri,
          priority: FastImage.priority.high,
          cache: FastImage.cacheControl.immutable,
        }}
        style={style}
        resizeMode={resizeMode === 'contain' ? FastImage.resizeMode.contain : FastImage.resizeMode.cover}
      />
    );
  }

  const videoDisplayUri = uri || thumbnailUri;
  if (isLocalUri(videoDisplayUri)) {
    return <FastImage source={{ uri: videoDisplayUri, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }} style={style} resizeMode={resizeMode === 'contain' ? FastImage.resizeMode.contain : FastImage.resizeMode.cover} />;
  }
  return (
    <FastImage
      source={{
        uri: videoDisplayUri,
        priority: FastImage.priority.high,
        cache: FastImage.cacheControl.immutable,
      }}
      style={style}
      resizeMode={resizeMode === 'contain' ? FastImage.resizeMode.contain : FastImage.resizeMode.cover}
    />
  );
}

const styles = StyleSheet.create({
  placeholderContainer: {
    overflow: 'hidden',
  },
});
