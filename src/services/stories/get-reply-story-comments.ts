import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';
import client from 'lib/utils/client';
import { StoryConfig } from './config';

export const fetchReplyStoryComments = async (
  comment_id: number,
  page: number = 1
): Promise<any[]> => {
  try {
    const res = await client.get(
      `${StoryConfig.getStoryReplyComments}${comment_id}?page=${page}&limit=${REPLY_COMMENTS_LIMIT}`
    );

    if (res.data === undefined || res.data === null) {
      return [];
    }

    return res.data;
  } catch (error) {
    console.error('Error fetching comments:', error);
    return [];
  }
};

export const refetchStoryComments = async (
  comment_id: number
): Promise<any[]> => {
  return await fetchReplyStoryComments(comment_id, 1);
};

export const loadMoreStoryComments = async (
  comment_id: number,
  currentPage: number
): Promise<any[]> => {
  return await fetchReplyStoryComments(comment_id, currentPage);
};
