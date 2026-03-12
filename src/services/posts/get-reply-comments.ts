import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';
import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { PostConfig } from './config';

export const fetchReplyComments = async (
  comment_id: number,
  page: number = 1
): Promise<any[]> => {
  try {
    const res = await client.get(
      `${PostConfig.replyComments}${comment_id}?page=${page}&limit=${REPLY_COMMENTS_LIMIT}`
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

export const refetchComments = async (comment_id: number): Promise<any[]> => {
  return await fetchReplyComments(comment_id, 1);
};

export const loadMoreComments = async (
  comment_id: number,
  currentPage: number
): Promise<any[]> => {
  return await fetchReplyComments(comment_id, currentPage);
};
