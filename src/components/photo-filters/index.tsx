import React, { useMemo, useState, useEffect, useRef } from 'react';

import { Dimensions, View, Animated } from 'react-native';

import {
  Canvas,
  Image as SkiaImage,
  useImage,
  ColorMatrix
} from '@shopify/react-native-skia';

import { MediaFile } from 'navigation/screens/add-post';
import StyledFastImage from 'components/styled/fast-image';
import FastImage from 'react-native-fast-image';
import { useFileSystemCache } from 'hooks/useFileSystemCache';

interface ImageWithFiltersProps {
  photo: MediaFile | null;
  brightness: number;
  contrast: number;
  saturation: number;
  sharpness: number;
  rotation: number;
  colorHue: number;
  height: number;
  minHeight?: number;
}

const { width } = Dimensions.get('window');

function ImageWithFilters({
  photo,
  brightness,
  contrast,
  saturation,
  sharpness,
  rotation,
  colorHue,
  height,
  minHeight
}: ImageWithFiltersProps) {
  // Construct proper image URL - check if already has protocol
  const imageUrl = photo?.uri
    ? (photo.uri.startsWith('http')
        ? photo.uri
        : `https://dpgpxxmt6druy.cloudfront.net/${photo.uri}`)
    : null;

  // ✅ Early return if no valid image URL - prevents black image rendering
  if (!imageUrl || imageUrl.trim() === '' || !photo?.uri) {
    return null;
  }

  // 2. Get Local Cached Path (This is the new part)
  const localUri = useFileSystemCache(imageUrl);

  // 3. Load Image into Skia from LOCAL path
  // Skia will now load from disk (fast & offline friendly)
  const image = useImage(localUri);
  
  const finalHeight = minHeight ? Math.max(height, minHeight) : height;
  
  // Track Skia image loading state for smooth transition
  const [skiaImageReady, setSkiaImageReady] = useState(false);
  const placeholderOpacity = useRef(new Animated.Value(1)).current;
  
  // Skia image ready hone par smooth transition
  useEffect(() => {
    // Show loader while image is being cached or loaded
    if (!localUri || !image) {
      setSkiaImageReady(false);
      placeholderOpacity.setValue(1);
      return;
    }
    
    // Image is loaded, hide loader and fade in
    if (image && localUri) {
      const timer = setTimeout(() => {
        setSkiaImageReady(true);
        // Fade out placeholder - faster transition
        Animated.timing(placeholderOpacity, {
          toValue: 0,
          duration: 150, // Reduced from 200ms
          useNativeDriver: true,
        }).start();
      }, 50); // Reduced from 100ms
      return () => clearTimeout(timer);
    }
  }, [image, localUri, placeholderOpacity]);

  // Helper function for hue rotation (defined outside useMemo to avoid recreation)
  function applyHueRotation(hueDegrees: number): number[] {
    const hue = (hueDegrees * Math.PI) / 180;
    const cosH = Math.cos(hue);
    const sinH = Math.sin(hue);

    return [
      0.213 + cosH * 0.787 - sinH * 0.213,
      0.715 - cosH * 0.715 - sinH * 0.715,
      0.072 - cosH * 0.072 + sinH * 0.928,
      0,
      0,
      0.213 - cosH * 0.213 + sinH * 0.143,
      0.715 + cosH * 0.285 + sinH * 0.14,
      0.072 - cosH * 0.072 - sinH * 0.283,
      0,
      0,
      0.213 - cosH * 0.213 - sinH * 0.787,
      0.715 - cosH * 0.715 + sinH * 0.715,
      0.072 + cosH * 0.928 + sinH * 0.072,
      0,
      0,
      0,
      0,
      0,
      1,
      0
    ];
  }

  // Helper function for matrix multiplication
  function multiplyMatrices(a: number[], b: number[]): number[] {
    const result = new Array(20).fill(0);

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        const aValue0 = a[row * 5 + 0];
        const aValue1 = a[row * 5 + 1];
        const aValue2 = a[row * 5 + 2];
        const aValue3 = a[row * 5 + 3];
        const aValue4 = a[row * 5 + 4];
        const bValue0 = b[col + 0];
        const bValue1 = b[col + 5];
        const bValue2 = b[col + 10];
        const bValue3 = b[col + 15];

        if (
          aValue0 !== undefined &&
          aValue1 !== undefined &&
          aValue2 !== undefined &&
          aValue3 !== undefined &&
          aValue4 !== undefined &&
          bValue0 !== undefined &&
          bValue1 !== undefined &&
          bValue2 !== undefined &&
          bValue3 !== undefined
        ) {
          result[row * 5 + col] =
            aValue0 * bValue0 +
            aValue1 * bValue1 +
            aValue2 * bValue2 +
            aValue3 * bValue3 +
            (col === 4 ? aValue4 : 0);
        }
      }
    }
    return result;
  }

  // ✅ Memoize expensive color matrix calculations (CRITICAL for Skia performance!)
  const colorFilterMatrix = useMemo(() => {
    const brightnessMatrix = [
      brightness,
      0,
      0,
      0,
      0,
      0,
      brightness,
      0,
      0,
      0,
      0,
      0,
      brightness,
      0,
      0,
      0,
      0,
      0,
      1,
      0
    ];

    const contrastMatrix = [
      contrast,
      0,
      0,
      0,
      -(0.5 * contrast) + 0.5,
      0,
      contrast,
      0,
      0,
      -(0.5 * contrast) + 0.5,
      0,
      0,
      contrast,
      0,
      -(0.5 * contrast) + 0.5,
      0,
      0,
      0,
      1,
      0
    ];

    const saturationMatrix = [
      0.213 + 0.787 * saturation,
      0.715 - 0.715 * saturation,
      0.072 - 0.072 * saturation,
      0,
      0,
      0.213 - 0.213 * saturation,
      0.715 + 0.285 * saturation,
      0.072 - 0.072 * saturation,
      0,
      0,
      0.213 - 0.213 * saturation,
      0.715 - 0.715 * saturation,
      0.072 + 0.928 * saturation,
      0,
      0,
      0,
      0,
      0,
      1,
      0
    ];

    const hueRotationMatrix = applyHueRotation(colorHue);

    const combinedMatrix = multiplyMatrices(
      multiplyMatrices(brightnessMatrix, contrastMatrix),
      multiplyMatrices(saturationMatrix, hueRotationMatrix)
    );

    return combinedMatrix;
  }, [brightness, contrast, saturation, colorHue]);

  // 1:1 aspect ratio ke liye width aur height same rakhenge
  const imageWidth = finalHeight; // Square image ke liye width = height

  return (
    <View 
      className='overflow-hidden rounded-3xl'
      style={{ 
        height: finalHeight, 
        width: finalHeight, // 1:1 aspect ratio
        alignSelf: 'center',
        backgroundColor: '#1a1a1a', // Dark background instead of black screen
      }}>
      {/* FastImage Placeholder - Instant display like Facebook/Instagram */}
      {imageUrl && (
        <Animated.View
          style={{
            position: 'absolute',
            width: finalHeight,
            height: finalHeight,
            zIndex: skiaImageReady ? 0 : 1,
            opacity: placeholderOpacity,
          }}>
          <StyledFastImage
            source={{
              uri: imageUrl,
              priority: FastImage.priority.high,
              cache: FastImage.cacheControl.immutable, // Aggressive caching for instant display
            }}
            style={{
              width: finalHeight,
              height: finalHeight,
            }}
            resizeMode={FastImage.resizeMode.cover}
          />
        </Animated.View>
      )}
      
      {/* Skia Image with Filters - Load hone ke baad smooth fade in */}
      {image && (
        <View
          style={{
            width: finalHeight,
            height: finalHeight,
            opacity: skiaImageReady ? 1 : 0,
          }}>
          <Canvas
            style={{ 
              width: finalHeight, 
              height: finalHeight, 
              borderRadius: 24,
            }}>
            <SkiaImage
              image={image}
              fit='fill'
              rect={{
                x: 0,
                y: 0,
                width: imageWidth,
                height: finalHeight
              }}
              transform={[
                { translateX: imageWidth / 2 },
                { translateY: finalHeight / 2 },
                { rotate: (rotation * Math.PI) / 180 },
                { translateX: -imageWidth / 2 },
                { translateY: -finalHeight / 2 }
              ]}>
              <ColorMatrix matrix={colorFilterMatrix} />
            </SkiaImage>
          </Canvas>
        </View>
      )}
    </View>
  );
}

export default ImageWithFilters;
