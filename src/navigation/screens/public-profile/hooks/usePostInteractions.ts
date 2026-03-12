import { useCallback } from 'react';

interface UsePostInteractionsProps {
  posts: any[];
  photosPosts: any[];
  photosVideos: any[];
  selectedTabId: number;
  setPosts: React.Dispatch<React.SetStateAction<any[]>>;
  setPhotosPosts: React.Dispatch<React.SetStateAction<any[]>>;
  setPhotosVideos: React.Dispatch<React.SetStateAction<any[]>>;
}

export const usePostInteractions = ({
  posts,
  photosPosts,
  photosVideos,
  selectedTabId,
  setPosts,
  setPhotosPosts,
  setPhotosVideos
}: UsePostInteractionsProps) => {
  const handleLike = useCallback(
    (postId: number) => {
      if (selectedTabId === 0) {
        const updatedPosts = posts.map(post =>
          post.id === postId
            ? {
                ...post,
                is_liked: !post.is_liked,
                total_likes: post.is_liked
                  ? post.total_likes - 1
                  : post.total_likes + 1
              }
            : post
        );
        setPosts(updatedPosts);
      }
      if (selectedTabId === 2) {
        const updatedPosts = photosPosts.map(post =>
          post.id === postId
            ? {
                ...post,
                is_liked: !post.is_liked,
                total_likes: post.is_liked
                  ? post.total_likes - 1
                  : post.total_likes + 1
              }
            : post
        );
        setPhotosPosts(updatedPosts);
      }
      if (selectedTabId === 3) {
        const updatedPosts = photosVideos.map(post =>
          post.id === postId
            ? {
                ...post,
                is_liked: !post.is_liked,
                total_likes: post.is_liked
                  ? post.total_likes - 1
                  : post.total_likes + 1
              }
            : post
        );
        setPhotosVideos(updatedPosts);
      }
    },
    [posts, photosPosts, photosVideos, selectedTabId, setPosts, setPhotosPosts, setPhotosVideos]
  );

  const handleComents = useCallback(
    (postId: number, delta: number = 1) => {
      if (selectedTabId === 0) {
        setPosts(prevPosts => prevPosts.map(post =>
          post.id === postId
            ? {
                ...post,
                total_comments: Math.max(0, (post.total_comments || 0) + delta)
              }
            : post
        ));
      }
      if (selectedTabId === 2) {
        setPhotosPosts(prevPosts => prevPosts.map(post =>
          post.id === postId
            ? {
                ...post,
                total_comments: Math.max(0, (post.total_comments || 0) + delta)
              }
            : post
        ));
      }
      if (selectedTabId === 3) {
        setPhotosVideos(prevPosts => prevPosts.map(post =>
          post.id === postId
            ? {
                ...post,
                total_comments: Math.max(0, (post.total_comments || 0) + delta)
              }
            : post
        ));
      }
    },
    [selectedTabId, setPosts, setPhotosPosts, setPhotosVideos]
  );

  const handleRepost = useCallback(
    (postId: number) => {
      if (selectedTabId === 0) {
        const updatedPosts = posts.map(post =>
          post.id === postId
            ? {
                ...post,
                total_reposts: post.total_reposts + 1
              }
            : post
        );
        setPosts(updatedPosts);
      }
      if (selectedTabId === 2) {
        const updatedPosts = photosPosts.map(post =>
          post.id === postId
            ? {
                ...post,
                total_reposts: post.total_reposts + 1
              }
            : post
        );
        setPhotosPosts(updatedPosts);
      }
      if (selectedTabId === 3) {
        const updatedPosts = photosVideos.map(post =>
          post.id === postId
            ? {
                ...post,
                total_reposts: post.total_reposts + 1
              }
            : post
        );
        setPhotosVideos(updatedPosts);
      }
    },
    [posts, photosPosts, photosVideos, selectedTabId, setPosts, setPhotosPosts, setPhotosVideos]
  );

  return {
    handleLike,
    handleComents,
    handleRepost
  };
};

