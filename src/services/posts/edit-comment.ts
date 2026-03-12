import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function editPosComment(data: {
  comment_id: number;
  content: string;
  image_id: number | null;
}) {
  const res = await client.patch(PostConfig.editComment, data);
  return res.data;
}
