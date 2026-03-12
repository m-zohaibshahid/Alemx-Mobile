import React, { useMemo, useState, memo, useEffect } from 'react';
import { View, FlatList, TouchableOpacity, Text, Dimensions, ActivityIndicator } from 'react-native';
import StyledFastImage from 'components/styled/fast-image';
import StyledVideo from 'components/styled/video';
import UserAvatar from 'components/avatar/user';
import LoadingModal from 'components/modals/loading';
import TextSecondary from 'components/typography/text-secondary';
import { timeAgo } from 'lib/utils/date';
import type { StoriesData } from 'navigation/screens/add-story';
import CloseIcon from 'assets/svgs/close.svg';
import FastImage from 'react-native-fast-image';
import { isVideo } from 'lib/utils/is-video';

const { width } = Dimensions.get('window');
const STORY_CARD_WIDTH = (width - 48) / 2; // 2 columns with padding

// Separate component for story item to properly use hooks
interface StoryGridItemProps {
  item: StoriesData;
  onStoryPress: (storyId: string) => void;
  onRemoveStory?: (storyId: string) => void;
  showRemoveButton?: boolean;
}

export const StoryGridItem = memo(({ item, onStoryPress, onRemoveStory, showRemoveButton }: StoryGridItemProps) => {
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  
  // Get first content item for cover
  const firstContent = item?.content?.[0];
  const contentUri = firstContent?.content?.uri || (firstContent?.content as any)?.path || '';
  const storyId = item?.id || '';
  const views = (item as any)?.view_count || 0;
  const createdAt = item?.date || (item as any)?.created;

  // Get cover URL with fallbacks
  const coverUrl = useMemo(() => {
    if (!contentUri) return '';
    
    let url = contentUri;
    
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
  }, [contentUri]);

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

  // Get user profile from story (if available)
  const profile = useMemo(() => {
    // Try to get profile from story data
    return (item as any)?.profile || null;
  }, [item]);

  const handlePress = () => {
    if (storyId) {
      onStoryPress(storyId);
    }
  };

  return (
    <View style={{ width: STORY_CARD_WIDTH, margin: 8 }} className='relative'>
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.9}
        style={{ height: STORY_CARD_WIDTH * 1.5 }}>
        <View className='w-full h-full rounded-xl overflow-hidden bg-gray-800'>
          {coverUrl ? (
            <>
              {shouldTryVideo ? (
                <StyledVideo
                  source={{ uri: coverUrl }}
                  style={{ width: '100%', height: STORY_CARD_WIDTH * 1.5 }}
                  resizeMode='cover'
                  repeat
                  controls={false}
                  volume={0}
                  paused={true}
                  onLoadStart={() => {
                    setImageLoading(true);
                    setImageError(false);
                  }}
                  onReadyForDisplay={() => {
                    setImageLoading(false);
                    setImageError(false);
                  }}
                  onError={(error) => {
                    console.warn('⚠️ Video failed in story grid, falling back:', {
                      uri: coverUrl,
                      error
                    });
                    setImageLoading(false);
                    setVideoFailed(true);
                    setImageError(false);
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
                  style={{ height: STORY_CARD_WIDTH * 1.5 }}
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
              {imageError && (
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
          {profile && (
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
          )}
          <Text className='text-gray-300 text-[10px]'>
            {views > 0 ? `${(views / 1000).toFixed(1)}K views` : ''} 
            {views > 0 && createdAt ? ' • ' : ''}
            {createdAt ? timeAgo(typeof createdAt === 'string' ? createdAt : createdAt.toISOString()) : ''}
          </Text>
        </View>
      </TouchableOpacity>
      {showRemoveButton && onRemoveStory && (
        <TouchableOpacity
          onPress={() => onRemoveStory(storyId)}
          className='absolute top-2 right-2 w-7 h-7 bg-black/50 rounded-full items-center justify-center z-10'>
          <CloseIcon width={14} height={14} color='#FFFFFF' />
        </TouchableOpacity>
      )}
    </View>
  );
});

export interface StoriesGridProps {
  stories: StoriesData[];
  isLoading?: boolean;
  isFetchingNextPage?: boolean;
  onStoryPress: (storyId: string) => void;
  onLoadMore?: () => void;
  onRemoveStory?: (storyId: string) => void;
  emptyMessage?: string;
  showRemoveButton?: boolean;
}

function StoriesGrid({
  stories,
  isLoading = false,
  isFetchingNextPage = false,
  onStoryPress,
  onLoadMore,
  onRemoveStory,
  emptyMessage = 'No stories found',
  showRemoveButton = false
}: StoriesGridProps) {
  // Show loading state only on initial load
  if (isLoading && stories.length === 0) {
    return <LoadingModal />;
  }

  // Show empty state
  if (stories.length === 0) {
    return (
      <TextSecondary className='text-center mt-5'>
        {emptyMessage}
      </TextSecondary>
    );
  }

  const renderStoryItem = ({ item }: { item: StoriesData }) => {
    return (
      <StoryGridItem
        item={item}
        onStoryPress={onStoryPress}
        onRemoveStory={onRemoveStory}
        showRemoveButton={showRemoveButton}
      />
    );
  };

  return (
    <FlatList
      data={stories}
      numColumns={2}
      keyExtractor={(item, index) => item.id || `story-${index}`}
      renderItem={renderStoryItem}
      ListFooterComponent={isFetchingNextPage ? <LoadingModal /> : null}
      onEndReached={onLoadMore}
      onEndReachedThreshold={0.1}
      contentContainerStyle={{ padding: 8 }}
      showsVerticalScrollIndicator={false}
    />
  );
}

export default StoriesGrid;
