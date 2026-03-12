import { useQuery } from "@apollo/client/react";
import {
  GET_STORIES,
  GET_SINGLE_STORY,
  GET_CURRENT_USER_STORIES,
  GET_FOLLOWING_STORIES_BANNERS,
  GET_CURRENT_STORIES
} from "services/graphql/queries/stories";

/**
 * Fetch paginated stories for a given user.
 */
export function useGetStories(userId: string, limit = 20, offset = 0) {
  return useQuery(GET_STORIES, {
    variables: { user_id:userId, limit, offset },
    fetchPolicy: "cache-and-network",
  });
}

/**
 * Fetch a single story by its ID.
 */
export function useGetSingleStory(id: string) {
  return useQuery(GET_SINGLE_STORY, {
    variables: { id },
    fetchPolicy: "cache-and-network", // cached first, fetch if missing
  });
}

/**
 * Fetch current logged-in user's active stories.
 */
export function useGetCurrentUserStories() {
  return useQuery(GET_CURRENT_USER_STORIES, {
    fetchPolicy: "cache-and-network",
  });
}

export function useGetFollowingStoriesBanners(page = 1, limit = 100) {
    return useQuery(GET_FOLLOWING_STORIES_BANNERS, {
      variables: { page, limit },
      fetchPolicy: "cache-and-network", // for up-to-date banners but keep cache
    });
  }

  /**
 * Fetch stories for a specific user (or current user if `userId` is null)
 */
export function useGetCurrentStories(
    userId?: string,
    limit = 100,
    offset = 0
  ) {
    return useQuery(GET_CURRENT_STORIES, {
      variables: { userId, limit, offset },
      fetchPolicy: "cache-and-network", // Use cache first, then update from network
    });
  }
