import React from 'react';
import {
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
  View
} from 'react-native';
import FastImage from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import { isVideo } from 'lib/utils/is-video';
import { StoryUserGroup } from 'services/stories/get-feed-stories';
import UserAvatar from 'components/avatar/user';
import useRefetchStory from 'store/is-refetch-story';
import StyledVideo from 'components/styled/video';

interface HomeStoryCardProps extends TouchableOpacityProps {
  item: StoryUserGroup;
  profileIds: string[];
  data?: StoryUserGroup[];
  index: number;
}

// Helper to get the last image URL from a StoryUserGroup safely
const getLastStoryImageUrl = (item: StoryUserGroup): string | null => {
  if (!item?.stories?.length) return null;

  const lastStory = item.stories[item.stories.length - 1];

  if (lastStory?.story_images?.length) {
    // Loop backwards to get the last story image
    for (let i = lastStory.story_images.length - 1; i >= 0; i--) {
      const storyImage = lastStory.story_images[i];
      if (storyImage?.images?.image_url) {
        return storyImage.images.image_url;
      }
    }
  }

  return lastStory?.shared_reel?.content_url || null;
};


function HomeStoryCard({ item, data, profileIds, index }: HomeStoryCardProps) {
  const navigation = useNavigation();
  const { toggleIsRefetchStory } = useRefetchStory();
  const [videoFailed, setVideoFailed] = React.useState(false);

  const handleNavigateToStory = (id: string) => {
    if (id) {
      // Find the user index in the data array (which card was clicked)
      const userIndex = data?.findIndex(user => user.profile?.user_id === id) ?? -1;
      const storyIndex = 0;
      
      console.log('🖱️ [STORY_CARD_CLICK] Navigating to story:', {
        userId: id,
        userIndex,
        cardIndex: index,
        totalStories: item?.stories?.length || 0,
        clickedStoryIndex: storyIndex,
        lastImageUrl: getLastStoryImageUrl(item),
        dataLength: data?.length || 0
      });
      
      navigation.navigate('PreviewStory', {
        userId: id,
        profileIds: profileIds,
        data: data,
        index: userIndex >= 0 ? userIndex : 0, // Pass the user index (which card was clicked)
        initialStoryIndex: storyIndex, // Always start from first story (index 0)
      });
    }
    setTimeout(() => {
      toggleIsRefetchStory();
    }, 1000);
  };

  const lastImageUrl = getLastStoryImageUrl(item);

  // Reset video failed state when URL changes
  React.useEffect(() => {
    setVideoFailed(false);
  }, [lastImageUrl]);

  const isVideoContent = React.useMemo(() => {
    if (!lastImageUrl) return false;

    const hasImageExtension = /\.(jpg|jpeg|png|gif|webp|heic|heif)$/i.test(lastImageUrl);
    const hasVideoExtension = /\.(mp4|mov|avi|mkv|webm|flv|m4v)$/i.test(lastImageUrl);
    const isPhotosStoriesPath = lastImageUrl.includes('/photos/') &&
      lastImageUrl.includes('/stories/') &&
      !hasImageExtension &&
      !hasVideoExtension;

    if (hasVideoExtension) return true;
    if (hasImageExtension) return false;
    if (isPhotosStoriesPath) return true;
    return isVideo(lastImageUrl);
  }, [lastImageUrl]);
  const shouldTryVideo = isVideoContent && !videoFailed;
  const shouldShowImage = !isVideoContent || videoFailed;

  return (
    <TouchableOpacity
      className='w-full h-[224px] relative overflow-hidden rounded-xl border border-transparent'
      onPress={() => handleNavigateToStory(item.profile.user_id)}
    >
      {/* Overlay info */}
      <View className='flex-1 justify-end pb-5 z-20 mt-3 mx-3'>
        <View className='flex-row items-center'>
          <UserAvatar
            category='GRAY'
            className='w-8 h-8'
            source={{ uri: item.profile.profile_photo || undefined }}
          />
          <Text
            className='ml-2 font-[AristaProAlternate] text-[11px] font-semibold text-lm-primary'
            style={{ maxWidth: 65 }}
            numberOfLines={1}
          >
            {item.profile.nickname}
          </Text>
        </View>
      </View>

      {/* Dark overlay */}
      <View className='absolute top-0 left-0 right-0 bottom-0 bg-[#0000004D] z-10' />

      {/* Story media */}
      <View className='absolute w-full h-full'>
        {lastImageUrl && shouldTryVideo ? (
          <StyledVideo
            source={{ uri: lastImageUrl }}
            style={{ width: '100%', height: '100%' }}
            resizeMode='cover'
            repeat
            controls={false}
            className='rounded-2xl overflow-hidden'
            volume={0}
            paused={true}
            onError={(error) => {
              console.warn('⚠️ Video failed in thumbnail, falling back to image:', {
                uri: lastImageUrl,
                error
              });
              setVideoFailed(true);
            }}
          />
        ) : lastImageUrl && shouldShowImage ? (
          <FastImage
            source={{ uri: lastImageUrl }}
            className='w-full h-full object-cover rounded'
            resizeMode={FastImage.resizeMode.cover}
            onError={() => {
              console.warn('⚠️ FastImage error loading story thumbnail:', lastImageUrl);
            }}
            onLoad={() => {
              console.log('✅ Image thumbnail loaded successfully:', lastImageUrl);
            }}
          />
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

export default HomeStoryCard;
