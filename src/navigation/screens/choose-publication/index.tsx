import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import ScreenHeader from 'components/screen-header';
import useUserPosts from 'services/posts/get-user-posts';
import { View } from 'react-native';
import { useCallback } from 'react';
import LoadingModal from 'components/modals/loading';
import BasePost from 'components/base-post';

function ChoosePublicationScreen() {
  const {
    data: userPostData,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useUserPosts();
  const posts = userPostData?.pages.flatMap(page => page.data.posts) || [];

  const loadMoreUsers = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <ScreenHeader title='Choose publication' />
      {isLoading && <LoadingModal />}
      <FlashList
        data={posts}
        estimatedItemSize={200}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item }) => (
          <View className='px-4'>
            <BasePost item={item} />
          </View>
        )}
        ListFooterComponent={<View />}
        onEndReached={loadMoreUsers}
        onEndReachedThreshold={0.5}
      />
    </SafeAreaView>
  );
}

export default ChoosePublicationScreen;
