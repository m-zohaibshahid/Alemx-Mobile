import { View, TouchableOpacity, Dimensions, Text, Image, StyleSheet } from 'react-native';
import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { PostData } from 'types/services/posts';
import StyledVideo from 'components/styled/video';
import StyledFastImage from 'components/styled/fast-image';
import FastImage from 'react-native-fast-image';
import { isVideo } from 'lib/utils/is-video';
import CloseIcon from 'assets/svgs/close.svg';
import ReanimatedCarousel from 'react-native-reanimated-carousel';
import convertToProxyURL from 'react-native-video-cache-control';
import { createThumbnail } from 'react-native-create-thumbnail';

const VIDEO_BUFFER_CONFIG = {
  minBufferMs: 1500,
  maxBufferMs: 3000,
  bufferForPlaybackMs: 500,
  bufferForPlaybackAfterRebufferMs: 1000,
};

interface RenderGridProps {
  freeImages: PostData['post_images'];
  handleOpenMediaPopup: (url: string, index?: number) => void;
  onRemoveMedia?: (id: string | number) => void
  disableVideoAutoPlay?: boolean;
  /** When true, videos play but with volume 0 (e.g. profile posts) */
  muted?: boolean;
  isInView?: boolean;
  videoRefs?: React.MutableRefObject<Map<string, any>>;
  customWidth?: number;
}

// ✅ Separate component for 3-image layout with dynamic height matching
const ThreeImageLayout = ({
  image1,
  image2,
  image3,
  renderImage,
  handleOpenMediaPopup,
  customWidth
}: {
  image1: any;
  image2: any;
  image3: any;
  renderImage: (image: any, borderRadius: number, index?: number) => any;
  handleOpenMediaPopup: (url: string) => void;
  customWidth?: number;
}) => {
  // ✅ Calculate precise aspect ratio for the tall image to match two squares + gap
  // Formula: width / (2 * width + gap)
  const tallAspectRatio = useMemo(() => {
    const screenWidth = Dimensions.get('window').width;
    const containerWidth = customWidth || (screenWidth - 32);
    const colWidth = (containerWidth - 6) / 2;
    return colWidth / (colWidth * 2 + 6);
  }, [customWidth]);

  return (
    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'stretch' }}>
      {/* Left column: Two square images stacked */}
      <View style={{ flex: 1, gap: 6 }}>
        <View style={{ aspectRatio: 1 }}>
          {renderImage(image1, 16)}
        </View>
        <View style={{ aspectRatio: 1 }}>
          {renderImage(image2, 16)}
        </View>
      </View>

      {/* Right column: Single tall image with matching height */}
      <View style={{ flex: 1 }}>
        <View style={{
          width: '100%',
          aspectRatio: tallAspectRatio,
          borderRadius: 16,
          overflow: 'hidden',
          backgroundColor: '#2a2a2a'
        }}>
          {renderImage(image3, 16, 2)}
        </View>
      </View>
    </View>
  );
};

// ✅ Integrated video component for the grid to handle caching, thumbnails and smooth transitions
const GridVideoComponent = ({
  url,
  videoRef,
  volume,
  paused,
  borderRadius = 16
}: {
  url: string;
  videoRef: (ref: any) => void;
  volume: number;
  paused: boolean;
  borderRadius?: number;
}) => {
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [thumbnail, setThumbnail] = useState<string | null>(null);

  const proxyUrl = useMemo(() => convertToProxyURL({ url }), [url]);

  useEffect(() => {
    // Generate thumbnail if it's a video and we don't have one
    let isMounted = true;
    createThumbnail({ url, timeStamp: 1000 })
      .then(response => {
        if (isMounted) setThumbnail(response.path);
      })
      .catch(() => {
        // Fallback to just show the background color or first frame
      });
    return () => { isMounted = false };
  }, [url]);

  return (
    <View 
      style={{ width: '100%', height: '100%', position: 'relative' }}
      pointerEvents="none" // ✅ Ensure touches pass through to the parent interaction layer
    >
      {/* Poster Layer (Thumbnail) */}
      <FastImage
        source={{
          uri: thumbnail || url,
          priority: FastImage.priority.high,
          cache: FastImage.cacheControl.immutable,
        }}
        style={{
          ...StyleSheet.absoluteFillObject,
          borderRadius,
          backgroundColor: '#1a1a1a',
          zIndex: isVideoReady ? 0 : 1
        }}
        resizeMode={FastImage.resizeMode.cover}
      />
      <StyledVideo
        ref={videoRef}
        source={{ uri: proxyUrl }}
        style={{
          width: '100%',
          height: '100%',
          borderRadius,
          opacity: isVideoReady ? 1 : 0
        }}
        resizeMode='cover'
        repeat
        controls={false}
        volume={volume}
        paused={paused}
        onReadyForDisplay={() => setIsVideoReady(true)}
        bufferConfig={VIDEO_BUFFER_CONFIG}
        playInBackground={false}
        playWhenInactive={false}
        ignoreSilentSwitch="ignore"
      />
    </View>
  );
};

export const RenderGrid = ({
  freeImages,
  handleOpenMediaPopup,
  onRemoveMedia,
  disableVideoAutoPlay = false,
  muted = false,
  isInView = true,
  videoRefs: parentVideoRefs,
  customWidth
}: RenderGridProps) => {
  const volume = muted || disableVideoAutoPlay ? 0 : 1;
  // ✅ Hooks must be at the top level - cannot be conditional
  const [activeSlide, setActiveSlide] = useState(0);
  // ✅ Use refs to control video playback - use parent refs if provided, otherwise create local
  const localVideoRefs = useRef<Map<string, any>>(new Map());
  const videoRefs = parentVideoRefs || localVideoRefs;

  // ✅ Filter out invalid images to prevent rendering issues
  const validImages = freeImages.filter(
    (img) => img && img.images && img.images.image_url && img.images.image_url.trim() !== ''
  );

  const mediaItems = validImages.slice(0, 5);
  const totalImages = mediaItems.length;

  // ✅ Return null if no valid images
  if (totalImages === 0) {
    return null;
  }

  // ✅ Check if we should use carousel: 2+ videos OR mixed media (images + videos)
  const videoCount = useMemo(() =>
    mediaItems.filter(item => item?.images?.image_url && isVideo(item.images.image_url)).length,
    [mediaItems]
  );
  const imageCount = useMemo(() =>
    mediaItems.filter(item => item?.images?.image_url && !isVideo(item.images.image_url)).length,
    [mediaItems]
  );
  const shouldUseCarousel = videoCount >= 2 || (videoCount >= 1 && imageCount >= 1);


  // ✅ Define renderImage function first
  const renderImage = (imageItem: typeof mediaItems[0], borderRadius: number = 16, index?: number, useActiveSlideIndex?: boolean) => {
    // ✅ Validate image item before rendering
    if (!imageItem || !imageItem.images || !imageItem.images.image_url) {
      return null;
    }

    // ✅ Construct proper image URL
    let imageUrl = imageItem.images.image_url;
    // For local URIs (file://, content://, etc.) use as-is.
    const isLocalUri =
      imageUrl.startsWith('file://') || imageUrl.startsWith('content://');
    if (!imageUrl.startsWith('http') && !isLocalUri) {
      // Remove leading slash if present
      const cleanUrl = imageUrl.startsWith('/') ? imageUrl.substring(1) : imageUrl;
      imageUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
    }

    // ✅ Ensure URL is valid
    if (!imageUrl || imageUrl.trim() === '') {
      return null;
    }


    return (
      <View style={{ width: '100%', height: '100%', borderRadius, overflow: 'hidden', backgroundColor: '#2a2a2a', position: 'relative' }}>
        {/* Content Layer - Disabled touches so parent Pressable captures everything */}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {isVideo(imageItem.images.image_url) || (imageItem.images as any).type?.startsWith('video') ? (
            <GridVideoComponent
              url={imageUrl}
              videoRef={(ref) => {
                if (ref && imageItem.images.image_url) {
                  videoRefs.current.set(imageItem.images.image_url, ref);
                }
              }}
              volume={volume}
              paused={disableVideoAutoPlay || !isInView || (shouldUseCarousel && totalImages >= 2 && (index === undefined || index !== activeSlide))}
              borderRadius={borderRadius}
            />
          ) : (
            imageUrl.startsWith('ph://') ? (
              <Image
                source={{ uri: imageUrl }}
                style={{ width: '100%', height: '100%', borderRadius }}
                resizeMode="cover"
              />
            ) : (
              <StyledFastImage
                source={{
                  uri: imageUrl,
                  priority: FastImage.priority.high,
                  cache: FastImage.cacheControl.immutable
                }}
                style={{ width: '100%', height: '100%', borderRadius }}
                resizeMode={FastImage.resizeMode.cover}
                onError={() => {
                  console.warn('Image load error in grid:', imageUrl);
                }}
              />
            )
          )}
        </View>

        {/* Interaction Layer - Optimized for Android touch delivery */}
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={0.7}
          onPress={() => {
            let urlToOpen = imageItem.images.image_url;
            let indexToPass: number | undefined = index;

            if (useActiveSlideIndex && activeSlide >= 0 && activeSlide < mediaItems.length) {
              const activeItem = mediaItems[activeSlide];
              if (activeItem?.images?.image_url) {
                urlToOpen = activeItem.images.image_url;
                indexToPass = activeSlide;
              }
            }
            handleOpenMediaPopup(urlToOpen, indexToPass);
          }}
        />

        {onRemoveMedia && (
          <TouchableOpacity
            style={{
              position: 'absolute',
              top: 6,
              right: 6,
              width: 24,
              height: 24,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(0,0,0,0.7)',
            }}
            onPress={(e) => {
              e.stopPropagation();
              onRemoveMedia(imageItem.id as string | number);
            }}
            activeOpacity={0.8}
          >
            <CloseIcon width={14} height={14} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  // ✅ Use carousel for 2+ videos or mixed media (images + videos)
  if (shouldUseCarousel && totalImages >= 2) {
    const { width: screenWidth } = Dimensions.get('window');
    const carouselWidth = customWidth || (screenWidth - 32); // Use customWidth if provided
    const carouselHeight = carouselWidth; // Square aspect ratio

    const renderCarouselItem = ({ item, index }: { item: typeof mediaItems[0]; index: number }) => {
      return (
        <View style={{ width: carouselWidth, height: carouselHeight }}>
          {item ? renderImage(item, 16, index, true) : <View style={{ width: carouselWidth, height: carouselHeight }} />}
        </View>
      );
    };

    return (
      <View style={{ aspectRatio: 1, overflow: 'hidden', borderRadius: 16 }}>
        <ReanimatedCarousel
          data={mediaItems}
          renderItem={renderCarouselItem}
          width={carouselWidth}
          height={carouselHeight}
          loop={false}
          scrollAnimationDuration={250}
          onSnapToItem={(index) => setActiveSlide(index)}
        />
        {totalImages > 1 && (
          <View style={{
            position: 'absolute',
            top: 14,
            left: 14,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            borderRadius: 15,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.3)'
          }}>
            <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' }}>
              {activeSlide + 1}/{totalImages}
            </Text>
          </View>
        )}
      </View>
    );
  }

  // Special handling for 1 image - consistent square layout
  if (totalImages === 1) {
    const [image1] = mediaItems;
    if (!image1) return null;

    return (
      <View style={{ aspectRatio: 1 }}>
        {renderImage(image1, 16)}
      </View>
    );
  }

  // Special handling for 2 images - consistent side-by-side layout
  if (totalImages === 2) {
    const [image1, image2] = mediaItems;

    // ✅ Validate all images exist before rendering
    if (!image1 || !image2) {
      return null;
    }

    return (
      <View style={{ flexDirection: 'row', gap: 6, alignItems: 'stretch' }}>
        <View style={{ flex: 1, aspectRatio: 1 }}>
          {renderImage(image1, 16)}
        </View>
        <View style={{ flex: 1, aspectRatio: 1 }}>
          {renderImage(image2, 16)}
        </View>
      </View>
    );
  }

  // Special handling for 3 images - consistent layout with fixed dimensions
  if (totalImages === 3) {
    const [image1, image2, image3] = mediaItems;

    // ✅ Validate all images exist before rendering
    if (!image1 || !image2 || !image3) {
      return null;
    }

    return (
      <ThreeImageLayout
        image1={image1}
        image2={image2}
        image3={image3}
        renderImage={renderImage}
        handleOpenMediaPopup={handleOpenMediaPopup}
        customWidth={customWidth}
      />
    );
  }

  // Default layout for 4, 5 images - ensure consistent sizing
  const topRow = mediaItems.slice(0, 2);
  const bottomRow = mediaItems.slice(2, 5);
  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 6, marginBottom: 6, alignItems: 'stretch' }}>
        {topRow.map((imageItem, idx) => {
          if (!imageItem || !imageItem.images || !imageItem.images.image_url) {
            return null;
          }

          let imageUrl = imageItem.images.image_url;
          const isLocalUri =
            imageUrl.startsWith('file://') || imageUrl.startsWith('content://');
          if (!imageUrl.startsWith('http') && !isLocalUri) {
            const cleanUrl = imageUrl.startsWith('/') ? imageUrl.substring(1) : imageUrl;
            imageUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
          }

          // ✅ Use unique key: id + index + image_url to ensure uniqueness
          const uniqueKey = imageItem.id ? `top-${imageItem.id}-${idx}-${imageItem.images.image_url}` : `top-${idx}-${imageItem.images.image_url}`;

          return (
            <View key={uniqueKey} style={{ flex: 1, aspectRatio: 1 }}>
              <TouchableOpacity
                style={{ width: '100%', height: '100%', borderRadius: 16, overflow: 'hidden', backgroundColor: '#1a1a1a' }}
                onPress={() => handleOpenMediaPopup(imageItem.images.image_url)}
                activeOpacity={0.8}
              >
                {isVideo(imageItem.images.image_url) || (imageItem.images as any).type?.startsWith('video') ? (
                  <GridVideoComponent
                    url={imageUrl}
                    videoRef={(ref) => {
                      if (ref && imageItem.images.image_url) {
                        videoRefs.current.set(imageItem.images.image_url, ref);
                      }
                    }}
                    volume={volume}
                    paused={disableVideoAutoPlay || !isInView}
                    borderRadius={16}
                  />
                ) : imageUrl.startsWith('ph://') ? (
                  <Image
                    source={{ uri: imageUrl }}
                    style={{ width: '100%', height: '100%', borderRadius: 16 }}
                    resizeMode="cover"
                  />
                ) : (
                  <StyledFastImage
                    source={{
                      uri: imageUrl,
                      priority: FastImage.priority.high,
                      cache: FastImage.cacheControl.immutable
                    }}
                    style={{ width: '100%', height: '100%', borderRadius: 16 }}
                    resizeMode={FastImage.resizeMode.cover}
                    onError={() => {
                      console.warn('Image load error in grid (top row):', imageUrl);
                    }}
                  />
                )}
              </TouchableOpacity>

              {onRemoveMedia && (
                <TouchableOpacity
                  style={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(0,0,0,0.7)',
                  }}
                  onPress={(e) => {
                    e.stopPropagation();
                    onRemoveMedia(imageItem.id as string | number);
                  }}
                  activeOpacity={0.8}
                >
                  <CloseIcon width={14} height={14} color="#FFFFFF" />
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </View>

      {bottomRow.length > 0 && (
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'stretch' }}>
          {bottomRow.map((imageItem, idx) => {
            if (!imageItem || !imageItem.images || !imageItem.images.image_url) {
              return null;
            }

            let imageUrl = imageItem.images.image_url;
            const isLocalUri =
              imageUrl.startsWith('file://') || imageUrl.startsWith('content://');
            if (!imageUrl.startsWith('http') && !isLocalUri) {
              const cleanUrl = imageUrl.startsWith('/') ? imageUrl.substring(1) : imageUrl;
              imageUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
            }

            // ✅ Use unique key: id + index + image_url to ensure uniqueness
            const uniqueKey = imageItem.id ? `bottom-${imageItem.id}-${idx}-${imageItem.images.image_url}` : `bottom-${idx}-${imageItem.images.image_url}`;

            return (
              <View key={uniqueKey} style={{ flex: 1, aspectRatio: 1 }}>
                <TouchableOpacity
                  style={{ width: '100%', height: '100%', borderRadius: 12, overflow: 'hidden', backgroundColor: '#1a1a1a' }}
                  onPress={() => handleOpenMediaPopup(imageItem.images.image_url)}
                  activeOpacity={0.8}
                >
                  {isVideo(imageItem.images.image_url) || (imageItem.images as any).type?.startsWith('video') ? (
                    <GridVideoComponent
                      url={imageUrl}
                      videoRef={(ref) => {
                        if (ref && imageItem.images.image_url) {
                          videoRefs.current.set(imageItem.images.image_url, ref);
                        }
                      }}
                      volume={volume}
                      paused={disableVideoAutoPlay || !isInView}
                      borderRadius={12}
                    />
                  ) : imageUrl.startsWith('ph://') ? (
                    <Image
                      source={{ uri: imageUrl }}
                      style={{ width: '100%', height: '100%', borderRadius: 12 }}
                      resizeMode="cover"
                    />
                  ) : (
                    <StyledFastImage
                      source={{
                        uri: imageUrl,
                        priority: FastImage.priority.high,
                        cache: FastImage.cacheControl.immutable
                      }}
                      style={{ width: '100%', height: '100%', borderRadius: 12 }}
                      resizeMode={FastImage.resizeMode.cover}
                      onError={() => {
                        console.warn('Image load error in grid (bottom row):', imageUrl);
                      }}
                    />
                  )}
                </TouchableOpacity>

                {onRemoveMedia && (
                  <TouchableOpacity
                    style={{
                      position: 'absolute',
                      top: 6,
                      right: 6,
                      width: 24,
                      height: 24,
                      borderRadius: 12,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: 'rgba(0,0,0,0.7)',
                    }}
                    onPress={(e) => {
                      e.stopPropagation();
                      onRemoveMedia(imageItem.id as string | number);
                    }}
                    activeOpacity={0.8}
                  >
                    <CloseIcon width={14} height={14} color="#FFFFFF" />
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
};

