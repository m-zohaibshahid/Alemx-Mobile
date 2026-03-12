import React, { useEffect, useState, useRef } from 'react';
import { ScrollView, Text, TouchableOpacity, View, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import { launchImageLibrary } from 'react-native-image-picker';
import { createThumbnail } from 'react-native-create-thumbnail';
import IconButton from 'components/icon-button';
import TextPrimary from 'components/typography/text-primary';
import StyledVideo from 'components/styled/video';
import { ReelCreateData } from 'navigation/screens/add-reel';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import { showErrorToast } from 'lib/utils/toast';
import ArrowIcon from 'assets/svgs/arrow-down.svg';
import MovieIcon from 'assets/svgs/stats-reels.svg';
import CloseIcon from 'assets/svgs/close-reels.svg';

interface ChangeCoverReelProps {
  setIsEditCover: (value: boolean) => void;
  renderReelContent: any;
  thumbnails: string[];
  reel: ReelCreateData;
  isVideo: boolean;
  setReel: (value: any) => void;
  EditReel?: boolean;
}

const normalizeVideoUri = (uri: string) => {
  if (!uri) return '';
  let finalUri = uri;
  if (Platform.OS === 'ios') {
    // iOS native libraries often prefer raw paths without file:// and decoded
    finalUri = uri.startsWith('file://') ? uri.replace('file://', '') : uri;
    return decodeURIComponent(finalUri);
  }
  if (uri.startsWith('file://') || uri.startsWith('content://')) return uri;
  if (uri.startsWith('/')) return `file://${uri}`;
  return uri;
};

const normalizeImageUri = (uri: string | undefined) => {
  if (!uri || uri === 'VIDEO_FRAME' || uri === 'FAILED') return uri;
  if (uri.startsWith('file://') || uri.startsWith('http')) return uri;
  if (uri.startsWith('/')) return `file://${uri}`;
  return uri;
};

function ChangeCoverReel({
  setIsEditCover,
  renderReelContent,
  thumbnails,
  reel,
  isVideo,
  setReel,
  EditReel
}: ChangeCoverReelProps) {
  const videoPlayerRef = useRef<any>(null);
  const [isGallerySelection, setIsGallerySelection] = useState(false);
  const [duration, setDuration] = useState<number>(
    (reel.content.content as any).duration || 0
  );
  const [localThumbnails, setLocalThumbnails] = useState<string[]>([]);
  const effectiveThumbnails = thumbnails && thumbnails.length > 0 ? thumbnails : localThumbnails;

  const [tempCover, setTempCover] = useState<{
    id: string;
    uri: string;
    height: number;
    width: number;
    fileName: string;
    fileSize: number;
    type: string;
  } | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  async function openGallery() {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1
      });

      if (!result.didCancel && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const contentData = {
          id: generateUniqueId(),
          uri: asset.uri || '',
          height: asset.height || 1280,
          width: asset.width || 720,
          fileName: asset.fileName || generateUniqueId(),
          fileSize: asset.fileSize || 0,
          type: asset.type || 'image/jpeg'
        };

        setTempCover(contentData);
        setSelectedIndex(null);
        setIsGallerySelection(true);
      }
    } catch (error) {
      console.error('Error opening gallery:', error);
      showErrorToast('Failed to open gallery.');
    }
  }

  async function handlePressCover(_: string, index: number) {
    try {
      const step = Math.max(1, Math.floor(duration / 10));
      const timeInSec = index * step;
      const timeInMs = timeInSec * 1000;

      // 1️⃣ Seek video
      videoPlayerRef.current?.seek(timeInSec);

      // 2️⃣ Generate thumbnail from SAME time
      const thumb = await createThumbnail({
        url: normalizeVideoUri(reel.content.content.uri),
        timeStamp: timeInMs,
      });

      let fileSize = 0;
      try {
        const RNFS = require('react-native-fs');
        const stat = await RNFS.stat(thumb.path.replace('file://', ''));
        fileSize = stat.size;
      } catch (e) {
        console.warn('Could not get thumbnail size:', e);
      }

      const contentData = {
        id: generateUniqueId(),
        uri: thumb.path,
        height: thumb.height ?? 1280,
        width: thumb.width ?? 720,
        fileName: `${generateUniqueId()}.jpg`,
        fileSize: fileSize || 1024, // Fallback to 1KB if stat fails
        type: 'image/jpeg',
      };

      setTempCover(contentData);
      setSelectedIndex(index);
      setIsGallerySelection(false);

      // Auto-save to parent as well so it's "implemented" immediately for preview
      setReel({
        ...reel,
        cover: contentData
      });

    } catch (e) {
      console.warn('❌ Manual thumbnail error', e);
    }
  }

  function handleSaveCover() {
    if (tempCover) {
      setReel({
        ...reel,
        cover: tempCover
      });
      setIsEditCover(false);
    }
  }

  useEffect(() => {
    if (reel.cover) {
      setTempCover(reel.cover);
      
      // If cover is literally the video file (placeholder), show video
      if (reel.cover.type?.startsWith('video/')) {
        setIsGallerySelection(false);
        return;
      }

      // Determine if the current cover is from gallery or video frames
      if (effectiveThumbnails.length > 0) {
        const isFrame = effectiveThumbnails.includes(reel.cover.uri);
        
        if (thumbnails.length === 0 && localThumbnails.length > 0 && !isFrame) {
            // Edge case: We are using locally generated thumbnails. 
            // The current cover might be a frame from a previous session (different path)
            // or a gallery image. 
            // We default to displaying the Video (isGallerySelection = false) so the user 
            // can use the scrubber, which is a better UX than showing a static image 
            // that might just be an old frame.
            setIsGallerySelection(false);
        } else {
            setIsGallerySelection(!isFrame);
        }
      } else {
        // Default to video view if thumbnails aren't ready
        setIsGallerySelection(false);
      }
    }
  }, [reel.cover, effectiveThumbnails, thumbnails, localThumbnails]);

  useEffect(() => {
    let isMounted = true;
    
    const startGeneration = async () => {
      // ONLY generate if parent didn't provide any thumbnails
      if (thumbnails && thumbnails.length > 0) {
        console.log('🎬 [ChangeCoverReel] Using parent thumbnails');
        return;
      }
      if (duration === 0) return;

      try {
        const step = Math.max(1, Math.floor(duration / 10)); 
        const framesToGen = Math.min(Math.floor(duration / step), 12);
        
        const uri = normalizeVideoUri(reel.content.content.uri);
        console.log('🎬 [ChangeCoverReel] Starting background generation for:', uri);
        
        // Finalize placeholders
        if (localThumbnails.length === 0) {
          setLocalThumbnails(new Array(framesToGen).fill('VIDEO_FRAME'));
        }

        for (let i = 0; i < framesToGen; i++) {
          try {
            const result = await createThumbnail({
              url: uri,
              timeStamp: i * step * 1000,
            });
            
            if (!isMounted) return;
            
            const path = result.path.startsWith('/') ? `file://${result.path}` : result.path;
            
            setLocalThumbnails(prev => {
              const updated = [...prev];
              updated[i] = path;
              return updated;
            });
          } catch (err) {
            console.warn(`Scrubber error at frame ${i}:`, err);
            // Replace with a failed marker so we don't spin forever
            setLocalThumbnails(prev => {
              const updated = [...prev];
              if (updated[i] === 'VIDEO_FRAME') updated[i] = 'FAILED';
              return updated;
            });
          }
        }
      } catch (e) {
        console.error('Thumbnail generation failed:', e);
      }
    };

    startGeneration();

    return () => {
      isMounted = false;
    };
  }, [duration]); // REMOVED thumbnails from here to prevent reset loop

  const videoUri = reel.content.content.uri.startsWith('/')
    ? `file://${reel.content.content.uri}`
    : reel.content.content.uri;

  return (
    <View className='flex-1 flex-col justify-between mb-3 mt-2 bg-dm-background-primary'>
      <View>
        {(() => {
          const HeaderContent = (
            <View className='flex-row items-center justify-between px-[17px] h-14'>
              <IconButton onPress={() => setIsEditCover(false)}>
                <CloseIcon width={24} height={24} color='white' />
              </IconButton>
              <View className='absolute left-0 right-0 items-center -z-10'>
                <TextPrimary className='text-[17px] font-int-semibold'>
                  Change cover
                </TextPrimary>
              </View>
              <TouchableOpacity onPress={handleSaveCover}>
                <Text className='font-inter font-semibold text-[17px] text-lm-primary'>
                  Done
                </Text>
              </TouchableOpacity>
            </View>
          );

          if (EditReel) {
            return <SafeAreaView edges={['top']}>{HeaderContent}</SafeAreaView>;
          }
          return HeaderContent;
        })()}
        <View className='items-center mt-[45px]'>
          <View className='rounded-[32px] overflow-hidden relative w-[233px] h-[420px] bg-black'>
            {isVideo && !isGallerySelection ? (
              <StyledVideo
                ref={videoPlayerRef}
                source={{ uri: videoUri }}
                resizeMode='cover'
                repeat={false}
                paused={true}
                className='w-full h-full'
                onLoad={({ duration }) => {
                  console.log('🎬 [ChangeCoverReel] Video loaded. Duration:', duration);
                  setDuration(duration);
                }}
              />
            ) : (
              <FastImage
                className='object-cover'
                style={{
                  width: '100%',
                  height: '100%'
                }}
                source={{
                  uri: normalizeImageUri(tempCover?.uri),
                  priority: FastImage.priority.normal
                }}
              />
            )}
          </View>
          {isVideo && (
            <Text className='mt-[46px] font-inter font-normal text-[15px] text-gray-22 mx-[60px] text-center'>
              Swipe along the clip to find and set a cover frame.
            </Text>
          )}
        </View>
        <View className='px-4 mt-8'>
          {isVideo && (
            <View className="bg-[#1A1D21] rounded-2xl overflow-hidden py-1 px-1">
                <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ height: 74 }}
                contentContainerStyle={{ alignItems: 'center' }}
                className='max-h-[74px] w-full'>
                {effectiveThumbnails.map((uri, index) => {
                    const isSelected = selectedIndex === index;
                    const isPlaceholder = uri === 'VIDEO_FRAME';
                    const normalizedUri = normalizeImageUri(uri);

                    return (
                    <TouchableOpacity 
                        key={index} 
                        onPress={() => handlePressCover(uri, index)}
                        activeOpacity={0.8}
                    >
                        <View className={`${isSelected ? 'border-2 border-[#FF3B30] rounded-xl overflow-hidden' : ''}`}>
                            {isPlaceholder ? (
                            <View
                                className={`h-[70px] w-[44px] bg-gray-2 flex items-center justify-center`}>
                                <ActivityIndicator size="small" color="#FFFFFF" />
                            </View>
                            ) : uri === 'FAILED' ? (
                            <View
                                className={`h-[70px] w-[44px] bg-gray-2 flex items-center justify-center`}>
                                <MovieIcon width={20} height={20} color="#888" />
                            </View>
                            ) : (
                            <FastImage
                                className={`h-[70px] w-[44px] object-cover`}
                                source={{ uri: normalizedUri, priority: FastImage.priority.normal }}
                                resizeMode={FastImage.resizeMode.cover}
                            />
                            )}
                        </View>
                    </TouchableOpacity>
                    );
                })}
                </ScrollView>
            </View>
          )}
        </View>
      </View>

      <TouchableOpacity
        className='py-3 bg-[#1A1D21] mb-10 rounded-2xl mx-4 mt-5'
        onPress={openGallery}>
        <Text className='text-center font-inter font-normal text-[15px] text-white'>
          Choose from gallery
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export default ChangeCoverReel;
