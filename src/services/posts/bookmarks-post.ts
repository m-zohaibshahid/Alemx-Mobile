import client from 'lib/utils/client';
import { PostConfig } from './config';
import { useMutation } from '@tanstack/react-query';


export async function bookmarksPost(post_id: string) {
  const res = await client.post(
    `${PostConfig.bookmarksPost}/${post_id}`,
    null
  );
  return res.data;
}

export function useBookmarksPost() {
  return useMutation({
    mutationFn: (postId: string) => bookmarksPost(postId),
    onError: (error: any) => {
      console.error('Failed to bookmark post:', error);
      return { success: false, message: 'Post already bookmarked' };
    }
  });
}

export async function removebookmarksPost(post_id: string) {
  const res = await client.delete(
    `${PostConfig.bookmarksPost}/${post_id}`
  );
  return res.data;
}

export function useRemoveBookmarksPost() {
  return useMutation({
    mutationFn: (postId: string) => removebookmarksPost(postId),
    onError: (error: any) => {
      console.error('Failed to remove bookmark post:', error);
      return { success: false, message: 'FAILED TO REMOVE BOOKMARKS POST' };
    }
  });
}
export async function notInterestPost(post_id: string) {
  const res = await client.post(`${PostConfig.notInterestPost}/${post_id}`, null);
  return res.data;
}

export function usenotInterestedPost() {
  return useMutation({
    mutationFn: (postId: string) => notInterestPost(postId),
    onError: (error: any) => {
      console.error('Failed to mark not interested:', error);
      return { success: false, message: 'Action failed' };
    }
  });
}
export async function hideAuthorPost(hidden_user_id: string | number) {
  const res = await client.post(PostConfig.hideAuthorPost, {
    hidden_user_id,
    content_type: "post",
  });
  return res.data;
}

export function useHideAuthorPost() {
  return useMutation({
    mutationFn: (hiddenUserId: string | number) => hideAuthorPost(hiddenUserId),
    onError: (error: any) => {
      console.error('Failed to hide author:', error?.response?.data);
    }
  });
}

export interface HiddenUser {
  id: number;
  user_id: string;
  username: string;
  nickname: string;
  profile_photo: string | null;
  level: string | null;
}

export interface HiddenAuthor {
  id: number;
  hidden_user_id: number;
  content_type: string;
  created_at: number;
  hidden_user: HiddenUser; 
}

export interface GetHiddenAuthorsResponse {
  success: boolean;
  data: HiddenAuthor[];
  total: number;
  page: number;
  limit: number;
}


export async function getHiddenAuthors(): Promise<GetHiddenAuthorsResponse> {
  const res = await client.get(`${PostConfig.getHiddenAuthors}?content_type=post`);
  return res.data;
}

export function useGetHiddenAuthors() {
  return useMutation({
    mutationFn: () => getHiddenAuthors(),
    onError: (error: any) => {
      console.error('Failed to get hidden authors:', error);
    }
  });
}

export async function unhideAuthor(hidden_user_id: number) {
  // DELETE request with body (Swagger ke mutabik)
  const res = await client.delete(PostConfig.unhideAuthor, {
    data: {
      hidden_user_id: hidden_user_id,
      content_type: "post"
    }
  });
  return res.data;
}

export function useUnhideAuthor() {
  return useMutation({
    mutationFn: (hiddenUserId: number) => unhideAuthor(hiddenUserId),
    onError: (error: any) => {
      console.error('Failed to unhide author:', error);
    }
  });
}

export async function updatePostComments(
  post_id: string, 
  allow_comments: boolean,
  postData: any
) {
  const payload = {
    caption: postData.caption || "",
    allow_comments: allow_comments,
    post_images: postData.post_images || [],
    location: postData.location || null,
    hashtags: postData.hashtags || [],
    display_mode: postData.display_mode || "carousel",
    people: postData.people || [],
    schedule_publish: postData.schedule_publish || null
  };
  const res = await client.patch(`${PostConfig.updatePostPrivacySettings}/${post_id}`, payload);
  return res.data;
}

export function useUpdatePostComments() {
  return useMutation({
    mutationFn: ({ 
      postId, 
      allowComments, 
      postData 
    }: { 
      postId: string; 
      allowComments: boolean;
      postData: any;
    }) => 
      updatePostComments(postId, allowComments, postData),
    onError: (error: any) => {
      console.error('Failed to update post comments:', error);
    }
  });
}
// --- API functions ---

export async function turnOnPostNotifications(user_id: string) {
  const payload = {
    user_id,
    notification_type: "posts",
    enabled: true,
  };

  const res = await client.post(`${PostConfig.turnOnPostNotifications}`, payload);
  return res.data;
}

export function useTurnOnPostNotifications() {
  return useMutation({
    mutationFn: (userId: string) => turnOnPostNotifications(userId),
    onError: (error: any) => {
      console.error("Failed to turn on post notifications:", error);
    },
  });
}

export async function turnOffPostNotifications(user_id: string) {
  const payload = {
    user_id,
    notification_type: "posts",
    enabled: false,
  };

  const res = await client.post(`${PostConfig.turnOnPostNotifications}`, payload);
  return res.data;
}

export function useTurnOffPostNotifications() {
  return useMutation({
    mutationFn: (userId: string) => turnOffPostNotifications(userId),
    onError: (error: any) => {
      console.error("Failed to turn off post notifications:", error);
    },
  });
}

export async function ReportPost(
      post_id: string, 
    ) {
      
      const res = await client.patch(`${PostConfig.reportPost}/${post_id}`);
      return res.data;
    }

export function useReportPost() {
      return useMutation({
        mutationFn: ({ 
          postId, 
        }: { 
          postId: string; 
          allowComments: boolean;
          postData: any;
        }) => 
          ReportPost(postId),
        onError: (error: any) => {
          console.error('Failed to update post comments:', error);
        }
      });
    }
