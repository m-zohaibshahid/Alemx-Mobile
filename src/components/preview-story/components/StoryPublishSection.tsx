import React, { memo, useCallback } from 'react';
import { View, Text, ScrollView } from 'react-native';
import IconButton from 'components/icon-button';
import UserIcon from 'assets/svgs/User.svg';
import ArrowIcon from 'assets/svgs/arrowIcon.svg';
import StoryThumbnails from './StoryThumbnails';
import type { StoriesData } from 'navigation/screens/add-story';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';

interface StoryPublishSectionProps {
  release: boolean;
  stories: StoriesData | null;
  postData?: { mediaUrls: string[]; description: string; postLink: string };
  reel: any;
  currentStoryIndex: number;
  selectedThumbnailIndex: number | null;
  storyPrivacy: any;
  PublishMultiRef: React.RefObject<BottomSheetModal>;
  PrivacyModalRef: React.RefObject<BottomSheetModal>;
  onPublish: () => void;
  onPrivacyPress: () => void;
  onThumbnailPress: (index: number) => void;
  onShowDeleteModal: () => void;
  onRemoveStory: (index: number) => void;
  capitalizeFirstLetter: (str: string) => string;
  setIsSheetOpen: (value: boolean) => void;
}

const StoryPublishSection = memo<StoryPublishSectionProps>(({
  release,
  stories,
  postData,
  reel,
  currentStoryIndex,
  selectedThumbnailIndex,
  storyPrivacy,
  PublishMultiRef,
  PrivacyModalRef,
  onPublish,
  onPrivacyPress,
  onThumbnailPress,
  onShowDeleteModal,
  onRemoveStory,
  capitalizeFirstLetter,
  setIsSheetOpen
}) => {
  const handlePrivacyPress = useCallback(() => {
    PrivacyModalRef.current?.present();
    setIsSheetOpen(true);
  }, [PrivacyModalRef, setIsSheetOpen]);

  if (release) return null;

  return (
    <View className="w-full" style={{ zIndex: 2000, elevation: 2000 }} pointerEvents="box-none">
      {((stories?.content?.length === 1) || reel) && (
        <View className="flex-row-reverse w-full justify-between items-center px-4" pointerEvents="box-none">
          <IconButton
            onPress={(e) => {
              e?.stopPropagation?.();
              onPublish();
            }}
            className="bg-red-11 flex-1 mx-2 h-11 rounded-lg justify-center items-center mt-3"
            style={{ zIndex: 2001, elevation: 2001 }}
          >
            <Text className="font-inter text-[15px] font-normal text-lm-primary">
              Publish
            </Text>
          </IconButton>

          <IconButton
            onPress={(e) => {
              e?.stopPropagation?.();
              handlePrivacyPress();
            }}
            className="flex-1 mx-2 h-11 rounded-lg flex-row justify-center items-center mt-3"
            style={{ zIndex: 2001, elevation: 2001 }}
          >
            <UserIcon width={18} height={18} />
            <Text className="font-inter ml-2 text-[15px] font-normal text-lm-primary">
              {capitalizeFirstLetter(storyPrivacy)}
            </Text>
          </IconButton>
        </View>
      )}

      {stories?.content && stories.content.length > 1 && (
        <>
          <StoryThumbnails
            stories={stories}
            currentStoryIndex={currentStoryIndex}
            selectedThumbnailIndex={selectedThumbnailIndex}
            onThumbnailPress={onThumbnailPress}
            onDeletePress={() => onRemoveStory(currentStoryIndex)}
            showDeleteFilesModal={false}
            onShowDeleteModal={onShowDeleteModal}
          />
          <IconButton
            onPress={() => PublishMultiRef.current?.present()}
            className="w-11 h-14 justify-center items-center absolute right-6 bottom-[-8px] rounded-[40px] bg-[#D6334E]"
          >
            <ArrowIcon />
          </IconButton>
        </>
      )}
    </View>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.release === nextProps.release &&
    prevProps.stories?.content?.length === nextProps.stories?.content?.length &&
    prevProps.currentStoryIndex === nextProps.currentStoryIndex &&
    prevProps.selectedThumbnailIndex === nextProps.selectedThumbnailIndex &&
    prevProps.storyPrivacy === nextProps.storyPrivacy &&
    prevProps.postData === nextProps.postData &&
    prevProps.reel === nextProps.reel
  );
});

StoryPublishSection.displayName = 'StoryPublishSection';

export default StoryPublishSection;

