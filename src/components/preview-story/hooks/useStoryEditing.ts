import { useCallback, useRef } from 'react';
import type { StoriesData } from 'navigation/screens/add-story';
import type { MediaItem } from '../index';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import type { StoryMusic } from 'navigation/screens/add-story';

export function useStoryEditing(
  stories: StoriesData | null,
  setStories: React.Dispatch<React.SetStateAction<StoriesData>>,
  currentStoryIndex: number,
  setCurrentMediaIndex: (value: number) => void,
  setSelectedMediaItem: (value: MediaItem | null) => void,
  setGallerySelectedItems: (value: MediaItem[]) => void,
  setIsMediaEditorVisible: (value: boolean) => void,
  setStoryId: (value: number | undefined) => void,
  activeStory: any,
  setMusic?: (value: StoryMusic | null) => void,
  originalStoriesRef?: React.MutableRefObject<StoriesData | null>,
  originalMusicRef?: React.MutableRefObject<StoryMusic | null>,
  gallerySelectedItems?: MediaItem[], // Add current gallerySelectedItems to access them
  currentMediaIndex?: number // Add currentMediaIndex to track current position in editor
) {
  const handleDone = useCallback(() => {
    if (!stories?.content || stories.content.length === 0) {
      console.warn('No stories found');
      return;
    }

    const mediaItems = stories.content.map((story, index) => {
      const content = story.content;
      const videoUrl = 'videoUrl' in content ? (content.videoUrl as string | undefined) : undefined;
      const path = 'path' in content ? (content.path as string | undefined) : undefined;
      const originalUri: string = content.uri || videoUrl || path || '';
      const uri: string = originalUri && originalUri !== ''
        ? originalUri.startsWith('/')
          ? originalUri.startsWith('file://')
            ? originalUri
            : `file://${originalUri}`
          : originalUri
        : '';

      const duration = 'duration' in content ? content.duration : 0;
      const height = 'height' in content ? content.height : 0;

      return {
        id: content.id?.toString() || `story-${index}`,
        uri: uri,
        mediaType: content.type?.includes('video') ? 'video' as const : 'photo' as const,
        width: content.width || 0,
        height: height,
        fileName: content.fileName || '',
        fileSize: content.fileSize || 0,
        duration: duration,
        type: content.type || 'image/jpeg',
      };
    });

    setGallerySelectedItems(mediaItems);
    setCurrentMediaIndex(currentStoryIndex);
    setSelectedMediaItem(mediaItems[currentStoryIndex]);
    setIsMediaEditorVisible(true);

    if (activeStory?.content?.id) {
      setStoryId(activeStory.content.id);
    }
  }, [stories, currentStoryIndex, activeStory, setGallerySelectedItems, setCurrentMediaIndex, setSelectedMediaItem, setIsMediaEditorVisible, setStoryId]);

  const handleResetStory = useCallback(() => {
    if (!originalStoriesRef?.current || !stories?.content) {
      console.warn('No original state saved to reset');
      return;
    }

    const originalStory = originalStoriesRef.current.content[currentStoryIndex];
    if (!originalStory) {
      console.warn('No original story found at current index');
      return;
    }

    const updatedContent = stories.content.map((story, index) => {
      if (index === currentStoryIndex) {
        try {
          return JSON.parse(JSON.stringify(originalStory));
        } catch (error) {
          console.error('Error parsing original story:', error);
          return story;
        }
      }
      return story;
    });

    const resetStories = {
      ...stories,
      content: updatedContent,
      story_music: originalStoriesRef.current.story_music,
      location: originalStoriesRef.current.location,
    };

    setStories(resetStories);

    if (setMusic && originalMusicRef?.current) {
      setMusic(JSON.parse(JSON.stringify(originalMusicRef.current)));
    }
  }, [stories, currentStoryIndex, setStories, setMusic, originalStoriesRef, originalMusicRef]);

  const handleNextMedia = useCallback(() => {
    // Move to next media item in the editor
    if (!gallerySelectedItems || gallerySelectedItems.length === 0) {
      console.warn('⚠️ No gallery items available for navigation');
      return;
    }

    // Use currentMediaIndex if available, otherwise fallback to currentStoryIndex
    const currentIndex = currentMediaIndex !== undefined ? currentMediaIndex : currentStoryIndex;
    if (currentIndex < gallerySelectedItems.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentMediaIndex(nextIndex);
      setSelectedMediaItem(gallerySelectedItems[nextIndex]);
      console.log('✅ Moved to next media item:', { from: currentIndex, to: nextIndex, total: gallerySelectedItems.length });
    } else {
      console.log('⚠️ Already at last item, cannot go next');
    }
  }, [gallerySelectedItems, currentMediaIndex, currentStoryIndex, setCurrentMediaIndex, setSelectedMediaItem]);

  const handlePreviousMedia = useCallback(() => {
    // Move to previous media item in the editor
    if (!gallerySelectedItems || gallerySelectedItems.length === 0) {
      console.warn('⚠️ No gallery items available for navigation');
      return;
    }

    // Use currentMediaIndex if available, otherwise fallback to currentStoryIndex
    const currentIndex = currentMediaIndex !== undefined ? currentMediaIndex : currentStoryIndex;
    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      setCurrentMediaIndex(prevIndex);
      setSelectedMediaItem(gallerySelectedItems[prevIndex]);
      console.log('✅ Moved to previous media item:', { from: currentIndex, to: prevIndex, total: gallerySelectedItems.length });
    } else {
      console.log('⚠️ Already at first item, cannot go previous');
    }
  }, [gallerySelectedItems, currentMediaIndex, currentStoryIndex, setCurrentMediaIndex, setSelectedMediaItem]);

  const handleSaveEditedMedia = useCallback((editedMedia: MediaItem | MediaItem[]) => {
    const editedItems = Array.isArray(editedMedia) ? editedMedia : [editedMedia];

    setStories((prev: any) => {
      if (!prev || !prev.content) return prev;

      const updatedContent = [...prev.content];

      editedItems.forEach(editedItem => {
        // Find story by ID - this is the most reliable way to match
        // Don't match by URI because edited URI is different from original
        const itemIndex = updatedContent.findIndex((story: any, index: number) => {
          // Try matching by ID first
          const storyId = story.content.id?.toString();
          const editedId = editedItem.id;

          if (storyId === editedId) {
            console.log('✅ Matched story by ID:', { storyId, editedId, index });
            return true;
          }

          // Fallback: match by index if ID doesn't match
          // Use currentMediaIndex as fallback since we know which story is being edited
          if (index === currentStoryIndex && editedId.includes(`story-${index}`)) {
            console.log('✅ Matched story by index fallback:', { index, editedId });
            return true;
          }

          return false;
        });

        console.log('🔍 Finding story for edited item:', {
          editedItemId: editedItem.id,
          editedUri: editedItem.uri,
          itemIndex,
          currentStoryIndex,
          totalStories: updatedContent.length,
          storyIds: updatedContent.map((s: any, i: number) => ({ index: i, id: s.content.id?.toString() }))
        });

        if (itemIndex !== -1) {
          const currentContent = updatedContent[itemIndex].content;
          const isVideo = editedItem.mediaType === 'video' || editedItem.type?.includes('video');

          const oldUri = currentContent.uri || currentContent.videoUrl || currentContent.path;
          const newUri = editedItem.uri;

          console.log('🔄 Updating story content:', {
            itemIndex,
            storyId: currentContent.id,
            oldUri,
            newUri,
            isVideo,
            editedItemId: editedItem.id
          });

          // IMPORTANT: Update ALL URI fields with the edited file URI
          // This ensures download and publish use the edited file, not the original
          updatedContent[itemIndex] = {
            ...updatedContent[itemIndex],
            content: {
              ...currentContent,
              uri: newUri, // ✅ Updated edited URI - used for download/publish
              path: newUri, // ✅ Updated edited path
              videoUrl: isVideo ? newUri : (currentContent.videoUrl || undefined), // ✅ Update videoUrl for videos
              width: editedItem.width || currentContent.width,
              height: editedItem.height || currentContent.height,
              orientation: (editedItem.height || 0) >= (editedItem.width || 0)
                ? "portrait"
                : "landscape",
              fileName: editedItem.fileName || currentContent.fileName,
              fileSize: editedItem.fileSize || currentContent.fileSize,
              type: editedItem.type || currentContent.type,
            },
          };

          console.log('✅ Story content updated successfully:', {
            id: editedItem.id,
            oldUri,
            newUri,
            isVideo,
            finalUri: updatedContent[itemIndex].content.uri,
            finalVideoUrl: updatedContent[itemIndex].content.videoUrl
          });
        } else {
          console.error('❌ Could not find story to update:', {
            editedItemId: editedItem.id,
            editedUri: editedItem.uri,
            currentStoryIndex,
            availableStoryIds: updatedContent.map((s: any, i: number) => ({
              index: i,
              id: s.content.id?.toString(),
              uri: s.content.uri
            }))
          });
        }
      });

      return {
        ...prev,
        content: updatedContent,
      };
    });

    setIsMediaEditorVisible(false);
    setSelectedMediaItem(null);
    setCurrentMediaIndex(0);
    setGallerySelectedItems([]);
  }, [setStories, setIsMediaEditorVisible, setSelectedMediaItem, setCurrentMediaIndex, setGallerySelectedItems]);

  const handleRemoveStory = useCallback((uri: string) => {
    setStories((prev: StoriesData | undefined) => {
      if (prev) {
        const updatedStories = prev.content.filter(
          (story: any) => story.content.uri !== uri
        );
        return {
          ...prev,
          content: updatedStories,
          id: prev.id || generateUniqueId()
        } as StoriesData;
      } else {
        return {
          content: [],
          id: generateUniqueId(),
          date: new Date(),
          file: null
        } as StoriesData;
      }
    });
  }, [setStories]);

  return {
    handleDone,
    handleResetStory,
    handleNextMedia,
    handlePreviousMedia,
    handleSaveEditedMedia,
    handleRemoveStory
  };
}


