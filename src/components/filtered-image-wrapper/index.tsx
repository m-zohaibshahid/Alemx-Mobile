import React, { useMemo, useRef, useImperativeHandle, forwardRef } from 'react';
import {
  Sepia,
  Polaroid,
  Kodachrome,
  Vintage,
  Cool,
  Warm,
  Grayscale,
  Contrast,
  Saturate,
  HueRotate,
  Nightvision,
  Technicolor,
  DuoTone,
  Tint,
  ColorTone,
  Predator,
  Lsd
} from 'react-native-color-matrix-image-filters';
import FastImage from 'react-native-fast-image';

interface FilteredImageWrapperProps {
  uri: string;
  filter?: string | null;
  intensity?: number | null;
  style?: any;
}

export type FilteredImageWrapperRef = {
  updateIntensity: (value: number) => void;
};

const FilteredImageWrapper = forwardRef<
  FilteredImageWrapperRef,
  FilteredImageWrapperProps
>(({ uri, filter, intensity = 1, style }, ref) => {
  const localIntensity = useRef<number>(intensity ?? 1);

  useImperativeHandle(ref, () => ({
    updateIntensity: (value: number) => {
      localIntensity.current = value;
    }
  }));

  const normalizedFilter =
    typeof filter === 'string' ? filter.toLowerCase() : null;
  const normalizedIntensity = typeof intensity === 'number' ? intensity : 1;

  const filterComponents = useMemo(
    () => ({
      sepia: (children: React.ReactNode) => (
        <Sepia amount={localIntensity.current ?? 1}>{children}</Sepia>
      ),
      grayscale: (children: React.ReactNode) => (
        <Grayscale amount={localIntensity.current ?? 1}>{children}</Grayscale>
      ),
      contrast: (children: React.ReactNode) => (
        <Contrast amount={localIntensity.current ?? 1}>{children}</Contrast>
      ),
      saturate: (children: React.ReactNode) => (
        <Saturate amount={localIntensity.current ?? 1}>{children}</Saturate>
      ),
      huerotate: (children: React.ReactNode) => (
        <HueRotate amount={(localIntensity.current ?? 1) * 3.14}>
          {children}
        </HueRotate>
      ),
      polaroid: (children: React.ReactNode) => <Polaroid>{children}</Polaroid>,
      kodachrome: (children: React.ReactNode) => (
        <Kodachrome>{children}</Kodachrome>
      ),
      vintage: (children: React.ReactNode) => <Vintage>{children}</Vintage>,
      cool: (children: React.ReactNode) => <Cool>{children}</Cool>,
      warm: (children: React.ReactNode) => <Warm>{children}</Warm>,
      nightvision: (children: React.ReactNode) => (
        <Nightvision>{children}</Nightvision>
      ),
      technicolor: (children: React.ReactNode) => (
        <Technicolor>{children}</Technicolor>
      ),
      duotone: (children: React.ReactNode) => <DuoTone>{children}</DuoTone>,
      tint: (children: React.ReactNode) => <Tint>{children}</Tint>,
      colortone: (children: React.ReactNode) => (
        <ColorTone>{children}</ColorTone>
      ),
      predator: (children: React.ReactNode) => <Predator>{children}</Predator>,
      lsd: (children: React.ReactNode) => <Lsd>{children}</Lsd>
    }),
    []
  );

  const image = (
    <FastImage
      source={{ uri }}
      style={style}
      resizeMode={FastImage.resizeMode.cover}
    />
  );

  const Filter =
    normalizedFilter &&
    filterComponents[normalizedFilter as keyof typeof filterComponents];
  return Filter ? Filter(image) : image;
});

export default FilteredImageWrapper;
