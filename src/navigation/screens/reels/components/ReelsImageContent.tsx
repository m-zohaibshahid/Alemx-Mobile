import React, { memo, useMemo, useEffect, useRef } from 'react';
import { View, TouchableOpacity } from 'react-native';
import FilteredImageWrapper from 'components/filtered-image-wrapper';
import { ReelsData, ReelTextsData, ReelStickersData } from 'types/services/reels';
import ReelsTextOverlay from './ReelsTextOverlay';
import ReelsStickersOverlay from './ReelsStickersOverlay';

interface ReelsImageContentProps {
  item: ReelsData;
  height: number;
  isActive: boolean;
  isPaused: boolean;
  isManuallySeeking: boolean;
  currentTime: number;
  onLoad: (duration: number) => void;
  onProgress: (currentTime: number) => void;
  onEnd?: () => void;
  onPress: () => void;
}

const ReelsImageContent = memo<ReelsImageContentProps>(
  ({ 
    item, 
    height, 
    isActive, 
    isPaused, 
    isManuallySeeking, 
    currentTime, 
    onLoad, 
    onProgress, 
    onEnd, 
    onPress 
  }) => {
    const DEFAULT_DURATION = 10;
    const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const accumulatedTimeRef = useRef<number>(0);
    const startTimeRef = useRef<number>(0);

    // Sync accumulated time when parent is seeking
    useEffect(() => {
      if (isActive && isManuallySeeking) {
        accumulatedTimeRef.current = currentTime;
        startTimeRef.current = 0;
      }
    }, [isActive, isManuallySeeking, currentTime]);

    // Reset progress when item changes or becomes inactive
    useEffect(() => {
      if (!isActive) {
        accumulatedTimeRef.current = 0;
      }
    }, [isActive, item.id]);

    useEffect(() => {
      if (isActive && !isPaused && !isManuallySeeking) {
        // Report 10s duration for images
        onLoad(DEFAULT_DURATION);
        startTimeRef.current = Date.now();

        progressIntervalRef.current = setInterval(() => {
          const elapsed = (Date.now() - startTimeRef.current) / 1000 + accumulatedTimeRef.current;
          
          if (elapsed >= DEFAULT_DURATION) {
            onProgress(DEFAULT_DURATION);
            accumulatedTimeRef.current = DEFAULT_DURATION;
            if (progressIntervalRef.current) {
              clearInterval(progressIntervalRef.current);
            }
            onEnd?.();
          } else {
            onProgress(elapsed);
          }
        }, 100); // 100ms for smooth slider
      } else {
        // Save current progress when pausing or starting a seek
        if (isActive && startTimeRef.current > 0) {
          accumulatedTimeRef.current += (Date.now() - startTimeRef.current) / 1000;
          startTimeRef.current = 0;
        }
        
        if (progressIntervalRef.current) {
          clearInterval(progressIntervalRef.current);
        }
      }

      return () => {
        if (progressIntervalRef.current) {
          clearInterval(progressIntervalRef.current);
        }
      };
    }, [isActive, isPaused, isManuallySeeking, onLoad, onProgress, onEnd]);
    const uri = useMemo(() => {
      const url = item.reel_images[0]?.images.image_url;
      return url?.startsWith('/') ? `file://${url}` : url || '';
    }, [item.reel_images]);

    const parsedFilters = useMemo(() => {
      const rawFilters = item.reel_images[0]?.images.filters;
      if (!rawFilters) return null;
      if (typeof rawFilters === 'object') return rawFilters;
      if (typeof rawFilters === 'string') {
        try {
          if (
            rawFilters.toLowerCase() === 'null' ||
            rawFilters.toLowerCase() === 'undefined' ||
            rawFilters.toLowerCase() === 'none'
          ) {
            return null;
          }
          const cleanedFilters = rawFilters.replace(/'/g, '"');
          return JSON.parse(cleanedFilters);
        } catch (e) {
          console.warn(`Failed to parse filters for item ${item.id}:`, rawFilters);
          return null;
        }
      }
      return null;
    }, [item.reel_images, item.id]);

    const texts = useMemo(
      () => (item?.reel_images[0]?.texts || []) as ReelTextsData[],
      [item.reel_images]
    );

    const stickers = useMemo(
      () => (item?.reel_images[0]?.stickers || []) as ReelStickersData[],
      [item.reel_images]
    );

    return (
      <View style={{ height, width: '100%' }}>
        <TouchableOpacity onPress={onPress} activeOpacity={1}>
          <FilteredImageWrapper
            uri={uri}
            filter={parsedFilters?.filter}
            intensity={parsedFilters?.intensity}
            style={{ width: '100%', height: '100%' }}
          />
        </TouchableOpacity>
        <ReelsTextOverlay texts={texts} />
        <ReelsStickersOverlay stickers={stickers} />
      </View>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.item.id === nextProps.item.id &&
      prevProps.height === nextProps.height &&
      prevProps.isActive === nextProps.isActive &&
      prevProps.isPaused === nextProps.isPaused &&
      prevProps.isManuallySeeking === nextProps.isManuallySeeking &&
      prevProps.currentTime === nextProps.currentTime
    );
  }
);

ReelsImageContent.displayName = 'ReelsImageContent';

export default ReelsImageContent;

