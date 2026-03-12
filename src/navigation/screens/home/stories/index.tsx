import React, { useCallback, useMemo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Camera } from 'react-native-vision-camera';
import { FlashList } from '@shopify/flash-list';
import FastImage from 'react-native-fast-image';
import { showErrorToast } from 'lib/utils/toast';
import useUser from 'store/user';
import { StoryUserGroup } from 'services/stories/get-feed-stories';
import type { RootStackScreenProps } from 'types/navigation';
import HomeStoryCard from './story';
import UserAvatar from 'components/avatar/user';
import PlusIcon from 'assets/svgs/plus.svg';
export interface HomePageStoriesProps {
  data: StoryUserGroup[];
}

function HomePageStories({ data }: HomePageStoriesProps) {
  const user = useUser(state => state.user);
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  const { storiesData, myStories, profileIds } = useMemo(() => {
    if (!data || !Array.isArray(data)) {
      return { storiesData: [], myStories: null, profileIds: [] };
    }
    const ids = data.map(item => item.profile?.user_id);
    const myStory = data.find(
      item => item.profile?.user_id === user?.user_id
    );

    const otherStories = data.filter(
      item => item.profile?.user_id !== user?.user_id
    );

    return {
      profileIds: ids,
      myStories: myStory || null,
      storiesData: otherStories
    };
  }, [data, user?.user_id]);

  const handleNavigateToAddStory = useCallback(async () => {
    const cameraPermission = await Camera.requestCameraPermission();
    const microphonePermission = await Camera.requestMicrophonePermission();

    if (cameraPermission === 'denied' || microphonePermission === 'denied') {
      showErrorToast('Camera or Microphone permission not granted.');
    } else {
      navigation.navigate('AddStory', {
        step: 1
      });
    }
  }, [navigation]);

  const renderAddStoryCard = useCallback(() => (
    <View className='pr-1 w-[134px]'>
      <TouchableOpacity
        className='w-full h-[224px] border border-blue-9 border-dashed rounded-2xl relative pt-3 px-3 pb-6'
        onPress={handleNavigateToAddStory}>
        <View className='flex-row items-center'>
          <UserAvatar
            category={'GRAY'}
            className='w-8 h-8'
            source={{ uri: user?.profile_photo }}
          />
          <Text className='ml-2 font-[AristaProAlternate] text-[11px] font-semibold text-lm-primary'>
            Me
          </Text>
        </View>
        <View className='flex-1 justify-start items-center relative'>
          <FastImage
            className='absolute w-[100px] h-[100px] top-[10px] left-[50%]'
            style={{ transform: [{ translateX: -50 }] }}
            source={require('assets/images/Xbg.png')}
            resizeMode={FastImage.resizeMode.contain}
          />
        </View>
        <View className='flex-col justify-center items-center text-center'>
          <PlusIcon width={16} height={16} />
          <Text className='font-inter text-[12px] font-normal text-gray-5 mt-2'>
            Add story
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  ), [handleNavigateToAddStory, user?.profile_photo]);

  const renderMyStoryCard = useCallback(() => (
    <View className='w-[134px] px-1'>
      <HomeStoryCard data={data} index={0} item={myStories!} profileIds={profileIds} />
    </View>
  ), [data, myStories, profileIds]);

  const renderItem = useCallback(
    ({ item, index }: { item: StoryUserGroup, index: number }) => (
      <View className='w-[134px] px-1'>
        <HomeStoryCard data={data} index={myStories ? index + 1 : index} item={item} profileIds={profileIds} />
      </View>
    ),
    [data, myStories, profileIds]
  );

  const keyExtractor = useCallback(
    (item: StoryUserGroup) => item.profile.id?.toString(),
    []
  );

  const ListHeaderComponent = useMemo(
    () => (myStories ? renderMyStoryCard() : renderAddStoryCard()),
    [myStories, renderAddStoryCard, renderMyStoryCard]
  );

  const filteredStories = useMemo(() => {
    const filtered = storiesData?.filter(item => {
      if (!item) return false;

      // Check if story has images
      const hasImages = item.stories?.some(story =>
        story.story_images?.some(img => img.images?.image_url)
      );

      // Check if story has shared reel
      const hasSharedReel = item.stories?.some(story =>
        story.shared_reel?.content_url || story.shared_reel?.cover_url
      );

      return hasImages || hasSharedReel;
    }) || [];

    console.log('📖 Filtered stories for display:', {
      beforeFilter: storiesData?.length || 0,
      afterFilter: filtered.length,
      filteredUsers: filtered.map(item => ({
        userId: item.profile?.user_id,
        username: item.profile?.username
      }))
    });

    return filtered;
  }, [storiesData]);

  return (
    <FlashList
      data={filteredStories}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      ListHeaderComponent={ListHeaderComponent}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 4 }}
    />
  );
}

export default HomePageStories;