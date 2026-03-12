import React, { useMemo, useState, memo, useEffect } from 'react';
import { View, FlatList, TouchableOpacity, Text, Dimensions, ActivityIndicator } from 'react-native';
import StyledFastImage from 'components/styled/fast-image';
import StyledVideo from 'components/styled/video';
import UserAvatar from 'components/avatar/user';
import LoadingModal from 'components/modals/loading';
import TextSecondary from 'components/typography/text-secondary';
import { timeAgo } from 'lib/utils/date';
import type { ReelsData } from 'types/services/reels';
import CloseIcon from 'assets/svgs/close.svg';
import FastImage from 'react-native-fast-image';
import { isVideo } from 'lib/utils/is-video';

const { width } = Dimensions.get('window');
const REEL_CARD_WIDTH = (width - 48) / 2; // 2 columns with padding

// Separate component for reel item to properly use hooks
interface ReelGridItemProps {
  item: ReelsData;
  onReelPress: (reelId: string) => void;
  onRemoveReel?: (reelId: string) => void;
  showRemoveButton?: boolean;
  width?: number; // ✅ Added width prop
  style?: any;   // ✅ Added style prop
}

export const ReelGridItem = memo(({ item, onReelPress, onRemoveReel, showRemoveButton, width: customWidth, style: customStyle }: ReelGridItemProps) => {
  const finalWidth = customWidth || REEL_CARD_WIDTH;
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  
  // Handle profile - can be from profile_data or profile field
  const profile = (item as any).profile_data || item.profile;
  const views = item.total_views || 0;
  const createdAt = item.created;

  // Get cover URL with multiple fallbacks
  const coverUrl = useMemo(() => {
    // Try cover first (from reel_cover or cover field)
    const cover = (item as any).reel_cover || item.cover;
    let url = '';
    
    if (cover) {
      if (typeof cover === 'string') {
        url = cover;
      } else if (cover?.image_url) {
        url = cover.image_url;
      } else if (cover?.images?.image_url) {
        url = cover.images.image_url;
      }
    }
    
    // Fallback to first reel_image if cover is missing
    if (!url && item.reel_images && item.reel_images.length > 0) {
      url = item.reel_images[0]?.images?.image_url || '';
    }
    
    // Format URL - add CDN prefix if needed
    if (url) {
      // If URL starts with /, add file:// prefix for local files
      if (url.startsWith('/') && !url.startsWith('//')) {
        url = `file://${url}`;
      }
      // If URL doesn't start with http or file://, add CDN prefix
      else if (!url.startsWith('http') && !url.startsWith('file://') && !url.startsWith('ph://') && !url.startsWith('assets-library://')) {
        const cleanUrl = url.startsWith('/') ? url.substring(1) : url;
        url = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
      }
    }
    
    return url;
  }, [(item as any).reel_cover, item.cover, item.reel_images]);

  // Reset video failed state when URL changes
  useEffect(() => {
    setVideoFailed(false);
    setImageError(false);
    setImageLoading(true);
  }, [coverUrl]);

  // Check if content is video
  const isVideoContent = useMemo(() => {
    if (!coverUrl) return false;
    return isVideo(coverUrl);
  }, [coverUrl]);

  const shouldTryVideo = isVideoContent && !videoFailed;
  const shouldShowImage = !isVideoContent || videoFailed;

  return (
    <View style={[{ width: finalWidth, margin: 8 }, customStyle]} className='relative'>
      <TouchableOpacity
        onPress={() => onReelPress(item.reel_id)}
        activeOpacity={0.9}
        style={{ height: finalWidth * 1.5 }}>
        <View className='w-full h-full rounded-xl overflow-hidden bg-gray-800'>
          {coverUrl ? (
            <>
              {shouldTryVideo ? (
                <StyledVideo
                  source={{ uri: coverUrl }}
                  style={{ width: '100%', height: REEL_CARD_WIDTH * 1.5 }}
                  resizeMode='cover'
                  repeat
                  muted
                  paused={true}
                  volume={0}
                  controls={false}
                  onLoadStart={() => {
                    setImageLoading(true);
                    setVideoFailed(false);
                  }}
                  onLoad={() => {
                    setImageLoading(false);
                    setVideoFailed(false);
                  }}
                  onError={(error) => {
                    console.log('[ReelGridItem] Video load error:', error);
                    setImageLoading(false);
                    setVideoFailed(true);
                  }}
                />
              ) : shouldShowImage ? (
                <StyledFastImage
                  source={{ 
                    uri: coverUrl,
                    priority: FastImage.priority.high,
                    cache: FastImage.cacheControl.immutable
                  }}
                  className='w-full h-full'
                  style={{ height: REEL_CARD_WIDTH * 1.5 }}
                  resizeMode={FastImage.resizeMode.cover}
                  onLoadStart={() => {
                    setImageLoading(true);
                    setImageError(false);
                  }}
                  onLoad={() => setImageLoading(false)}
                  onError={() => {
                    setImageLoading(false);
                    setImageError(true);
                  }}
                />
              ) : null}
              {imageLoading && (
                <View className='absolute inset-0 items-center justify-center bg-gray-800'>
                  <ActivityIndicator size='small' color='#FFFFFF' />
                </View>
              )}
              {(imageError || videoFailed) && (
                <View className='absolute inset-0 items-center justify-center bg-gray-800'>
                  <Text className='text-white text-xs'>Failed to load</Text>
                </View>
              )}
            </>
          ) : (
            <View className='w-full h-full items-center justify-center bg-gray-800'>
              <Text className='text-gray-500 text-xs'>No image</Text>
            </View>
          )}
        </View>
        <View className='absolute bottom-0 left-0 right-0 p-2 bg-black/60 rounded-b-xl'>
          <View className='flex-row items-center mb-1'>
            <UserAvatar
              source={{ uri: profile?.profile_photo }}
              className='w-5 h-5 mr-2'
              category='GRAY'
            />
            <Text className='text-white text-xs font-medium flex-1' numberOfLines={1}>
              {profile?.username || profile?.nickname || ''}
            </Text>
          </View>
          <Text className='text-gray-300 text-[10px]'>
            {views > 0 ? `${(views / 1000).toFixed(1)}K views` : ''} 
            {views > 0 && createdAt ? ' • ' : ''}
            {createdAt ? timeAgo(createdAt) : ''}
          </Text>
        </View>
      </TouchableOpacity>
      {showRemoveButton && onRemoveReel && (
        <TouchableOpacity
          onPress={() => onRemoveReel(item.reel_id)}
          className='absolute top-2 right-2 w-7 h-7 bg-black/50 rounded-full items-center justify-center z-10'>
          <CloseIcon width={14} height={14} color='#FFFFFF' />
        </TouchableOpacity>
      )}
    </View>
  );
});

export interface ReelsGridProps {
  reels: ReelsData[];
  isLoading?: boolean;
  isFetchingNextPage?: boolean;
  onReelPress: (reelId: string) => void;
  onLoadMore?: () => void;
  onRemoveReel?: (reelId: string) => void;
  emptyMessage?: string;
  showRemoveButton?: boolean;
}

function ReelsGrid({
  reels,
  isLoading = false,
  isFetchingNextPage = false,
  onReelPress,
  onLoadMore,
  onRemoveReel,
  emptyMessage = 'No reels found',
  showRemoveButton = false
}: ReelsGridProps) {
  // Show loading state only on initial load
  if (isLoading && reels.length === 0) {
    return <LoadingModal />;
  }

  // Show empty state
  if (reels.length === 0) {
    return (
      <TextSecondary className='text-center mt-5'>
        {emptyMessage}
      </TextSecondary>
    );
  }

  const renderReelItem = ({ item }: { item: ReelsData }) => {
    return (
      <ReelGridItem
        item={item}
        onReelPress={onReelPress}
        onRemoveReel={onRemoveReel}
        showRemoveButton={showRemoveButton}
      />
    );
  };

  return (
    <FlatList
      data={reels}
      numColumns={2}
      keyExtractor={(item, index) => item.reel_id || `reel-${index}`}
      renderItem={renderReelItem}
      ListFooterComponent={isFetchingNextPage ? <LoadingModal /> : null}
      onEndReached={onLoadMore}
      onEndReachedThreshold={0.1}
      contentContainerStyle={{ padding: 8 }}
      showsVerticalScrollIndicator={false}
    />
  );
}

export default ReelsGrid;
