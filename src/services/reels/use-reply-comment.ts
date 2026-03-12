import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createReplyReelsComment } from './create-reels-reply-comment';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';

interface CreateReplyCommentParams {
  reel_id: string;
  comment_id: number;
  content?: string;
  image_id?: number;
}

export function useCreateReplyComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateReplyCommentParams) =>
      createReplyReelsComment(data),
    onSuccess: () => {
      showSuccessToast('Reply added successfully');

      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.getReelsComments]
      });
    },
    onError: error => {
      console.error('Error creating reply comment:', error);
      showErrorToast('Failed to add reply');
    }
  });
}
