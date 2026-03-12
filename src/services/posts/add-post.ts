import { useMutation, useQueryClient } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { AddPostSendData, AddPostResponse } from 'types/services/post';
import { PostConfig } from './config';
import useUser from 'store/user';
import { getOnePost } from './get-one-post';

async function addPost(data: AddPostSendData): Promise<AddPostResponse> {
  const res = await client.post(PostConfig.createPost, JSON.stringify(data));
  return res.data as AddPostResponse;
}

function useAddPost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addPost,
    onSuccess: (data: AddPostResponse) => {
      // Invalidate feed posts to show the new post
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.feedPosts],
      });
      
      // Invalidate user posts
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.userPosts],
      });
      
      // Invalidate posts by location if location was provided
      if (data.data.id) {
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.postsByLocation],
        });
      }
    },
  });
}

// Helper to get posts array from page (matches mutations.ts)
const getPostsArray = (page: any): any[] | null => {
  if (Array.isArray(page?.data?.posts?.data)) {
    return page.data.posts.data;
  }
  if (Array.isArray(page?.posts?.data)) {
    return page.posts.data;
  }
  if (Array.isArray(page?.data?.posts)) {
    return page.data.posts;
  }
  if (Array.isArray(page?.posts)) {
    return page.posts;
  }
  return null;
};

// Helper to clone posts container (matches mutations.ts)
const clonePostsContainer = (page: any, newPosts: any[]): any => {
  if (page?.data?.posts?.data) {
    return { ...page, data: { ...page.data, posts: { ...page.data.posts, data: newPosts } } };
  }
  if (page?.posts?.data) {
    return { ...page, posts: { ...page.posts, data: newPosts } };
  }
  if (page?.data?.posts) {
    return { ...page, data: { ...page.data, posts: newPosts } };
  }
  if (page?.posts) {
    return { ...page, posts: newPosts };
  }
  return page;
};

// Helper to create optimistic post object
const createOptimisticPost = (newPost: AddPostSendData, user: any) => {
  // ✅ Get image URLs from upload response (for immediate display)
  const imageUrls = (newPost as any)?._imageUrls || [];
  
  // Create optimistic post_images from uploaded image IDs
  const optimisticPostImages = (newPost.images || []).map((imageId: number, index: number) => {
    // ✅ Use uploaded image URL immediately, or fallback to empty string
    const imageUrl = imageUrls[index] || '';
    
    return {
      id: `temp-img-${Date.now()}-${index}`,
      image_id: imageId,
      post_id: `temp-${Date.now()}`,
      images: {
        id: imageId,
        is_paid: newPost.is_paid ?? false,
        filters: null,
        image_url: imageUrl, // ✅ Use uploaded URL immediately for instant display
        payment_data: {
          price: newPost.is_paid ? newPost.price ?? null : null,
          asset: newPost.is_paid ? newPost.asset ?? null : null
        }
      }
    };
  });

  // Create optimistic post object matching PostData structure
  const tempId = Date.now();
  return {
    id: tempId,
    post_id: `temp-${tempId}`,
    caption: newPost.caption || '',
    paid_caption: newPost.is_paid ? newPost.paid_caption || null : null,
    hashtags: newPost.hashtags || [],
    allow_comments: newPost.allow_comments ?? true,
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
    status: 'active',
    user_id: Number(user?.user_id) || 0,
    view_count: 0,
    total_likes: 0,
    total_comments: 0,
    total_reposts: 0,
    is_liked: false,
    is_saved: false,
    is_archive: false,
    is_ads: false,
    is_rec: false,
    is_pin: false,
    profile_data: {
      user_id: String(user?.user_id || ''),
      username: user?.username || '',
      nickname: user?.nickname || '',
      profile_photo: user?.profile_photo || null,
      is_stared: false,
      is_followed: false
    },
    post_images: optimisticPostImages,
    location: newPost.location ? {
      name: newPost.location.name || '',
      city: newPost.location.city || '',
      state: newPost.location.state || '',
      country: newPost.location.country || '',
      latitude: newPost.location.latitude || 0,
      longitude: newPost.location.longitude || 0
    } : null,
    poll: newPost.poll ? {
      id: 0,
      question: newPost.poll.question,
      options: newPost.poll.options.map((opt, idx) => ({
        id: idx,
        option_text: opt.option_text,
        vote_count: 0,
        percentage: 0
      })),
      anonymous: newPost.poll.anonymous ?? false,
      multiple_choice: newPost.poll.multiple_choice ?? false,
      vote_change: newPost.poll.vote_change ?? false,
      end_time: newPost.poll.end_time || null,
      status: 'active',
      total_votes: 0
    } : null,
    _optimistic: true // Mark for replacement on success
  };
};

/**
 * ✅ Optimistic Post Creation Hook
 * Creates post with instant UI feedback using React Query optimistic updates
 */
function useAddPostOptimistic() {
  const queryClient = useQueryClient();
  const user = useUser(state => state.user);

  return useMutation({
    mutationFn: addPost,
    
    // ✅ Before API call - add optimistic post to feed
    onMutate: async (newPost: AddPostSendData) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.feedPosts] });

      // Snapshot previous value for rollback
      const previousFeedData = queryClient.getQueryData([QUERY_KEYS.feedPosts]);

      // ✅ Optimistically update feed with new post
      queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) => {
        // Handle case where feed cache might be empty or not initialized
        if (!old) {
          // Create initial cache structure
          const optimisticPost = createOptimisticPost(newPost, user);
          return {
            pages: [{
              posts: {
                data: [optimisticPost]
              },
              success: true,
              total_posts: 1
            }],
            pageParams: [1]
          };
        }

        if (!Array.isArray(old.pages) || old.pages.length === 0) {
          // If pages array is empty, create first page
          const optimisticPost = createOptimisticPost(newPost, user);
          return {
            ...old,
            pages: [{
              posts: {
                data: [optimisticPost]
              },
              success: true,
              total_posts: 1
            }]
          };
        }

        const firstPage = old.pages[0];
        const existingPosts = getPostsArray(firstPage);

        if (!Array.isArray(existingPosts)) {
          // If posts array is not found, create it
          const optimisticPost = createOptimisticPost(newPost, user);
          const updatedFirstPage = clonePostsContainer(firstPage, [optimisticPost]);
          return {
            ...old,
            pages: [updatedFirstPage, ...old.pages.slice(1)]
          };
        }

        // Create optimistic post
        const optimisticPost = createOptimisticPost(newPost, user);

        // Add to beginning of first page
        const updatedPosts = [optimisticPost, ...existingPosts];
        const updatedFirstPage = clonePostsContainer(firstPage, updatedPosts);

        return {
          ...old,
          pages: [updatedFirstPage, ...old.pages.slice(1)]
        };
      });

      // Return context for rollback
      return { previousFeedData };
    },

    // ✅ On error - rollback
    onError: (err, newPost, context) => {
      if (context?.previousFeedData) {
        queryClient.setQueryData([QUERY_KEYS.feedPosts], context.previousFeedData);
      }
    },

    // ✅ On success - replace optimistic post with real post from API
    onSuccess: async (data: AddPostResponse, newPost: AddPostSendData) => {
      const postId = data.data.id;
      if (!postId) return;

      try {
        // Fetch the full post details from API
        const postResponse = await getOnePost(Number(postId));
        const realPost = postResponse?.data?.post;

        if (realPost) {
          // ✅ Normalize post data to ensure correct initial like state
          // New posts should always have 0 likes and not be liked by creator
          const normalizedPost = {
            ...realPost,
            total_likes: 0,
            is_liked: false,
          };

          // Replace optimistic post with normalized real post in feed cache
          queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) => {
            if (!old || !Array.isArray(old.pages)) return old;

            const realPostId = realPost.id || realPost.post_id;
            let foundOptimistic = false;

            const updatedPages = old.pages.map((page: any) => {
              const posts = getPostsArray(page);
              if (!Array.isArray(posts)) return page;

              // Find and replace optimistic post with real post
              const updatedPosts = posts.map((post: any) => {
                // Match by optimistic marker or temp ID
                const isOptimistic = post._optimistic || 
                                    String(post.id).startsWith('temp-') || 
                                    String(post.post_id).startsWith('temp-');
                
                if (isOptimistic) {
                  foundOptimistic = true;
                  return normalizedPost; // Replace with normalized real post
                }
                
                // Also check for duplicates - if feed already has this post, keep the one from feed
                const postId = post.id || post.post_id;
                if (postId === realPostId && !post._optimistic) {
                  // Feed already has this post, keep the feed version
                  return post;
                }
                
                return post;
              });

              return clonePostsContainer(page, updatedPosts);
            });

            // If we didn't find the optimistic post, add the real post to the beginning
            if (!foundOptimistic) {
              const firstPage = updatedPages[0];
              const existingPosts = getPostsArray(firstPage) || [];
              
              // Check if post already exists in feed
              const postExists = existingPosts.some((p: any) => 
                (p.id === realPostId || p.post_id === realPostId) && !p._optimistic
              );
              
              if (!postExists) {
                // Add normalized real post to beginning of first page
                const updatedFirstPage = clonePostsContainer(firstPage, [normalizedPost, ...existingPosts]);
                return {
                  ...old,
                  pages: [updatedFirstPage, ...updatedPages.slice(1)]
                };
              }
            }

            return {
              ...old,
              pages: updatedPages
            };
          });
        }
      } catch (error) {
        // If fetching post fails, keep optimistic post in cache
        console.log('Failed to fetch created post:', error);
      }

      // Invalidate user posts (user's own posts should show immediately)
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.userPosts],
      });
      
      // Invalidate posts by location if location was provided
      if (newPost.location) {
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.postsByLocation],
        });
      }
      
      // ✅ DO NOT invalidate feedPosts - keep the post in cache locally
      // The backend will eventually include it in the feed API, and when that happens,
      // we'll handle duplicates by keeping the real one
    },
  });
}

export { useAddPostOptimistic };
export default useAddPost;
