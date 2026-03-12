import client from 'lib/utils/client';
import { PostConfig } from './config';
import { useMutation } from '@tanstack/react-query';

export async function unarchivePost(post_id: string) {
  const res = await client.delete(`${PostConfig.archivePost}?post_id=${post_id}`);
  return res.data;
}

function useUnarchivePost() {
  return useMutation({
    mutationFn: (postId: string) => unarchivePost(postId),
    onError: (error) => {
      console.error('Failed to unarchive post:', error);
    }
  });
}

export default useUnarchivePost;
