import { View, TouchableOpacity, Dimensions } from 'react-native';
import { PostData } from 'types/services/posts';
import ImageWithFilters from 'components/photo-filters';
import StyledVideo from 'components/styled/video';
import { isVideo } from 'lib/utils/is-video';
import { parseFilters } from 'lib/utils/parse-filters';
import { MediaFile } from 'navigation/screens/add-post';
import { imageSize } from './constants';
import FastImage from 'react-native-fast-image';

const { width } = Dimensions.get('window');

interface RenderMediaProps {
  item: PostData['post_images'][0];
  handleOpenMediaPopup: (url: string) => void;
  videoRefs: React.MutableRefObject<Map<string, any>>;
  isMountedRef: React.MutableRefObject<boolean>;
  isInView?: boolean;
}

export const renderCarouselItem = ({
  item,
  handleOpenMediaPopup,
  videoRefs,
  isMountedRef,
  isInView = true
}: RenderMediaProps) => {
  // ✅ Validate item before rendering to prevent object rendering errors
  if (!item || !item.images || !item.images.image_url || typeof item.images.image_url !== 'string') {
    return null;
  }
  
  const filters = parseFilters(item.images.filters);
  
  // ✅ Construct proper image URL with leading slash handling
  let imageUrl = item.images.image_url;
  if (!imageUrl.startsWith('http')) {
    // Remove leading slash if present
    const cleanUrl = imageUrl.startsWith('/') ? imageUrl.substring(1) : imageUrl;
    imageUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
  }
  
  // ✅ Ensure URL is valid
  if (!imageUrl || imageUrl.trim() === '') {
    console.warn('Invalid image URL:', item.images.image_url);
    return null;
  }
  
  const photo: MediaFile = {
    id: item.id.toString(),
    uri: imageUrl,
    brightness: filters.brightness,
    contrast: filters.contrast,
    saturation: filters.saturation,
    sharpness: filters.sharpness,
    rotation: filters.rotation,
    colorHue: filters.colorHue,
    height: 0,
    width: 0
  };
  
  return (
    <View style={{ width: width, alignItems: 'center', justifyContent: 'center' }}>
      <TouchableOpacity
        className='rounded-full z-20'
        style={{ 
          width: imageSize,
          height: imageSize,
        }}
        onPress={e => {
          e.stopPropagation();
          handleOpenMediaPopup(item.images.image_url);
        }}>
        {isVideo(item.images.image_url) ? (
          <View style={{ width: imageSize, height: imageSize, position: 'relative' }} pointerEvents="box-none">
            {/* Poster image - always visible for instant display */}
            <FastImage
              source={{
                uri: imageUrl,
                priority: FastImage.priority.high,
                cache: FastImage.cacheControl.immutable,
              }}
              style={{
                width: imageSize,
                height: imageSize,
                position: 'absolute',
                top: 0,
                left: 0,
                borderRadius: 16,
                backgroundColor: '#1a1a1a',
              }}
              resizeMode={FastImage.resizeMode.cover}
            />
            <StyledVideo
              ref={(ref) => {
                if (ref && item.images.image_url) {
                  videoRefs.current.set(item.images.image_url, ref);
                }
              }}
              source={{
                uri: imageUrl
              }}
              poster={imageUrl}
              posterResizeMode="cover"
              style={{
                width: imageSize,
                height: imageSize,
              }}
              resizeMode='cover'
              repeat
              controls={false}
              className='rounded-2xl overflow-hidden' 
              volume={1}
              paused={!isInView}
              pointerEvents="none"
              playInBackground={false}
              playWhenInactive={false}
              ignoreSilentSwitch="ignore"
              onLoad={() => {
                if (!isMountedRef.current) return;
              }}
              onError={(error) => {
                console.warn('Video error:', error);
                if (item.images.image_url) {
                  videoRefs.current.delete(item.images.image_url);
                }
              }}
            />
          </View>
        ) : (
          <ImageWithFilters
            photo={photo}
            brightness={filters.brightness}
            contrast={filters.contrast}
            saturation={filters.saturation}
            sharpness={filters.sharpness}
            rotation={filters.rotation}
            colorHue={filters.colorHue}
            height={imageSize}
            minHeight={imageSize}
          />
        )}
      </TouchableOpacity>
    </View>
  );
};

