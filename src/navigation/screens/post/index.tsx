import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useNavigation } from '@react-navigation/native';

import LoadingModal from 'components/modals/loading';
import ProfilePosts from 'components/profile-posts';
import ScreenHeader from 'components/screen-header';

import { getOnePost } from 'services/posts/get-view-post';

import type { OnePostData, PostData } from 'types/services/posts';
import type { RootStackScreenProps } from 'types/navigation';
import { useCallback, useEffect, useState, useMemo } from 'react';

function PostScreen({ route }: RootStackScreenProps<'Post'>) {
  const navigation = useNavigation();
  const { postId, openComments: openCommentsOnMount, commentId: highlightCommentId, fromDeeplink } = route.params as any;
  const [post, setPost] = useState<OnePostData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const togglePostLike = useCallback(() => {
    setPost(prevPost => {
      if (!prevPost?.data?.post) return prevPost;

      return {
        ...prevPost,
        data: {
          ...prevPost.data,
          post: {
            ...prevPost.data.post,
            is_liked: !prevPost.data.post.is_liked,
            total_likes: prevPost.data.post.is_liked
              ? prevPost.data.post.total_likes - 1
              : prevPost.data.post.total_likes + 1
          }
        }
      };
    });
  }, []);

  const togglePostRepost = useCallback(() => {
    setPost(prevPost => {
      if (!prevPost?.data?.post) return prevPost;

      return {
        ...prevPost,
        data: {
          ...prevPost.data,
          post: {
            ...prevPost.data.post,
            total_reposts: prevPost.data.post.total_reposts + 1
          }
        }
      };
    });
  }, []);

  const togglePostFollow = useCallback(() => {
    setPost(prevPost => {
      if (!prevPost?.data?.post) return prevPost;

      return {
        ...prevPost,
        data: {
          ...prevPost.data,
          post: {
            ...prevPost.data.post,
            profile_data: {
              ...prevPost.data.post.profile_data,
              is_followed: !prevPost.data.post.profile_data.is_followed
            }
          }
        }
      };
    });
  }, []);

  const togglePostSave = useCallback(() => {
    setPost(prevPost => {
      if (!prevPost?.data?.post) return prevPost;

      return {
        ...prevPost,
        data: {
          ...prevPost.data,
          post: {
            ...prevPost.data.post,
            is_saved: !prevPost.data.post.is_saved
          }
        }
      };
    });
  }, []);

  const togglePostComment = useCallback((postId: number, delta: number = 1) => {
    setPost(prevPost => {
      if (!prevPost?.data?.post) return prevPost;

      return {
        ...prevPost,
        data: {
          ...prevPost.data,
          post: {
            ...prevPost.data.post,
            total_comments: Math.max(0, (prevPost.data.post.total_comments || 0) + delta)
          }
        }
      };
    });
  }, []);

  useEffect(() => {
    async function fetchPostData() {
      try {
        setIsLoading(true);
        const res = await getOnePost(postId);

        if (res.success && res.data) {
          setPost(res);
        }
      } catch (e) {
        console.log('Error fetch post: ' + e);
      } finally {
        setIsLoading(false);
      }
    }

    fetchPostData();
  }, [postId]);

  const handleScreenHeaderBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      (navigation as any).navigate('BottomTabs');
    }
  }, [navigation]);

  const refetchEmpty = useCallback(() => {}, []);

  const postData = useMemo(() => post?.data.post as PostData, [post?.data.post]);

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader
        title='View post'
        customHandle={handleScreenHeaderBack}
      />
      {isLoading && !fromDeeplink ? (
        <LoadingModal />
      ) : (
        postData && (
          <ScrollView className='mx-4' showsVerticalScrollIndicator={false}>
            <ProfilePosts
              item={postData}
              refetchPosts={refetchEmpty}
              isFeed
              isFull
              toggleFeedLike={togglePostLike}
              toggleFeedSavePost={togglePostSave}
              toggleFeedFollow={togglePostFollow}
              toggleFeedRepost={togglePostRepost}
              toggleFeedComents={togglePostComment}
              openCommentsOnMount={openCommentsOnMount}
              highlightCommentId={highlightCommentId}
            />
          </ScrollView>
        )
      )}
    </SafeAreaView>
  );
}

export default PostScreen;
