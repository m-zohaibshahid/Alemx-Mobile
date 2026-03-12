import { useCallback, useMemo } from 'react';
import type { StoriesData } from 'navigation/screens/add-story';
import type { ActiveStoryData } from '../index';
import type { StoryMusic } from 'navigation/screens/add-story';
import { timeAgo } from 'lib/utils/date';

export function useStoryUtils(
  stories: StoriesData | null,
  activeStory: ActiveStoryData | null,
  music: StoryMusic | null,
  setStories: React.Dispatch<React.SetStateAction<StoriesData>>
) {
  const getTimeAgo = useCallback((timestamp: any) => {
    if (!timestamp) return '0min ago';
    const ts = typeof timestamp === 'string' ? timestamp : new Date(timestamp).toISOString();
    return timeAgo(ts);
  }, []);

  const capitalizeFirstLetter = useCallback((str: string) => {
    if (!str || typeof str !== 'string' || str.trim() === '') {
      return 'Everyone';
    }
    return str.trim().charAt(0).toUpperCase() + str.trim().slice(1);
  }, []);

  const getTouchAreaHeight = useCallback(() => {
    if (music) {
      return '40%';
    }
    return '80%';
  }, [music]);

  const toggleCommentStory = useCallback(() => {
    if (!stories?.content || !activeStory?.content) return;

    const currentStory = stories.content.find(
      story => Number(story.content.id) === activeStory?.content.id
    );

    if (currentStory && currentStory.totalComments !== undefined) {
      currentStory.totalComments += 1;

      setStories((prevStories: StoriesData) => {
        const updatedContent = prevStories.content.map(story =>
          story.content.id === currentStory.content.id ? currentStory : story
        );

        return {
          ...prevStories,
          content: updatedContent,
          id: prevStories.id,
          file: prevStories.file,
          date: prevStories.date,
          totalLikes: prevStories.totalLikes,
          totalComments: prevStories.totalComments,
          isLiked: prevStories.isLiked
        } as StoriesData;
      });
    }
  }, [stories, activeStory, setStories]);

  return {
    getTimeAgo,
    capitalizeFirstLetter,
    getTouchAreaHeight,
    toggleCommentStory
  };
}


