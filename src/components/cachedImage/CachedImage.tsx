import React from 'react';
import FastImage, { FastImageProps, Priority, ResizeMode, Source } from 'react-native-fast-image';
import { StyleSheet, View, ActivityIndicator, ImageRequireSource } from 'react-native';

interface CDNParams {
  width?: number;
  height?: number;
  quality?: number;
  format?: 'webp' | 'jpeg' | 'jpg' | 'png' | 'auto';
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
}

interface CachedImageProps extends Omit<FastImageProps, 'source'> {
  uri: string;
  cdnParams?: CDNParams;
  showLoader?: boolean;
  loaderColor?: string;
  fallbackSource?: string | ImageRequireSource;
  priority?: Priority;
  resizeMode?: ResizeMode;
}

const CachedImage: React.FC<CachedImageProps> = ({
  uri,
  cdnParams,
  showLoader = true,
  loaderColor = '#999',
  fallbackSource,
  priority = FastImage.priority.normal,
  resizeMode = FastImage.resizeMode.cover,
  style,
  onError,
  onLoad,
  onLoadStart,
  onLoadEnd,
  ...rest
}) => {
  const resolveRemoteSource = React.useCallback(
    (targetUri: string, cacheControl: Source['cache']): Source => ({
      uri: targetUri,
      priority,
      cache: cacheControl,
    }),
    [priority],
  );

  const imageUri = React.useMemo(() => {
    const trimmedUri = uri?.trim();
    if (!trimmedUri) return '';
    if (!cdnParams) return trimmedUri;
    try {
      const url = new URL(trimmedUri);
      if (cdnParams.width) url.searchParams.set('w', cdnParams.width.toString());
      if (cdnParams.height) url.searchParams.set('h', cdnParams.height.toString());
      if (cdnParams.quality) url.searchParams.set('q', cdnParams.quality.toString());
      if (cdnParams.format) url.searchParams.set('fm', cdnParams.format);
      if (cdnParams.fit) url.searchParams.set('fit', cdnParams.fit);
      return url.toString();
    } catch (error) {
      return trimmedUri;
    }
  }, [uri, cdnParams]);

  const fallbackSourceValue = React.useMemo<Source | ImageRequireSource | null>(() => {
    if (!fallbackSource) {
      return null;
    }
    if (typeof fallbackSource === 'string') {
      const trimmedFallback = fallbackSource.trim();
      if (!trimmedFallback) {
        return null;
      }
      return resolveRemoteSource(trimmedFallback, FastImage.cacheControl.web);
    }
    return fallbackSource;
  }, [fallbackSource, resolveRemoteSource]);

  const [currentSource, setCurrentSource] = React.useState<Source | ImageRequireSource | null>(() => {
    if (imageUri) {
      return resolveRemoteSource(imageUri, FastImage.cacheControl.immutable);
    }
    return fallbackSourceValue;
  });
  const [loading, setLoading] = React.useState(() => {
    if (!currentSource) {
      return false;
    }
    return typeof currentSource === 'object' && 'uri' in currentSource;
  });
  const [error, setError] = React.useState(false);

  const isRemoteSource = React.useCallback(
    (source: Source | ImageRequireSource | null): source is Source => !!source && typeof source === 'object' && 'uri' in source,
    [],
  );

  React.useEffect(() => {
    if (imageUri) {
      setCurrentSource((prev) => {
        if (prev && isRemoteSource(prev) && prev.uri === imageUri && prev.priority === priority) {
          return prev.cache === FastImage.cacheControl.immutable ? prev : resolveRemoteSource(imageUri, FastImage.cacheControl.immutable);
        }
        return resolveRemoteSource(imageUri, FastImage.cacheControl.immutable);
      });
      setLoading(true);
      setError(false);
      return;
    }

    if (fallbackSourceValue) {
      setCurrentSource((prev) => (prev === fallbackSourceValue ? prev : fallbackSourceValue));
    } else {
      setCurrentSource((prev) => (prev ? null : prev));
    }
    setLoading(false);
    setError(false);
  }, [fallbackSourceValue, imageUri, isRemoteSource, priority, resolveRemoteSource]);

  const handleLoadStart = () => {
    if (isRemoteSource(currentSource)) {
      setLoading(true);
    }
    onLoadStart?.();
  };

  const handleLoad = (event: any) => {
    setLoading(false);
    setError(false);
    onLoad?.(event);
  };

  const handleLoadEnd = () => {
    setLoading(false);
    onLoadEnd?.();
  };

  const handleError = (event?: any) => {
    setLoading(false);
    setError(true);
    if (fallbackSourceValue) {
      setCurrentSource((prev) => (prev === fallbackSourceValue ? prev : fallbackSourceValue));
    } else {
      setCurrentSource((prev) => (prev ? null : prev));
    }
    onError?.();
  };

  return (
    <View style={style}>
      {currentSource && (
        <FastImage
          style={StyleSheet.absoluteFillObject}
          source={currentSource}
          resizeMode={resizeMode}
          onLoadStart={handleLoadStart}
          onLoad={handleLoad}
          onLoadEnd={handleLoadEnd}
          onError={handleError}
          {...rest}
        />
      )}
      {loading && showLoader && isRemoteSource(currentSource) && (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="small" color={loaderColor} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  loaderContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
});

export default CachedImage;