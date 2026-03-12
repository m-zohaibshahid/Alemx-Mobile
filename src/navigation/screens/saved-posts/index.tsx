import React, { useMemo, useState, useCallback } from 'react';
import { View, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import SearchBar from 'components/ui/search-bar';
import { CompositeScreenProps } from '@react-navigation/native';
import {
  MyProfileStackScreenProps,
  RootStackScreenProps
} from 'types/navigation';
import ScreenHeader from 'components/screen-header';
import ProfilePosts from 'components/profile-posts';
import useUser from 'store/user';
import useSavePosts from 'services/posts/save-posts';
import LoadingModal from 'components/modals/loading';
import TextSecondary from 'components/typography/text-secondary';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function SavedPostsScreen({ navigation }: ScreenProps) {
  const [searchText, setSearchText] = useState('');
  const user = useUser(state => state.user);
  const {
    data: userPostData,
    isLoading: isLoadingUserPost,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useSavePosts();
  const posts = useMemo(() => {
    const allPosts = userPostData?.pages.flatMap(page => page.data.posts) || [];

    if (!searchText.trim()) return allPosts;

    return allPosts.filter(post =>
      post.post.caption?.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [userPostData, searchText]);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const loadMoreUsers = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader
        title='Saved posts'
        customHandle={() => navigation.goBack()}
      />
      <View className='mt-4'>
        <View className='mx-4'>
          <SearchBar
            value={searchText}
            handleValueChange={handleSearchValueChange}
          />
        </View>
        {posts.length > 0 ? (
          <View className='mt-2 pb-[220px]'>
            <FlatList
              data={posts.map(item => item.post)}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <ProfilePosts item={item} isSave />
              )}
              ListFooterComponent={isLoadingUserPost ? <LoadingModal /> : null}
              onEndReached={loadMoreUsers}
              onEndReachedThreshold={0.1}
              contentContainerStyle={{ paddingHorizontal: 16 }}
              getItemLayout={(_, index) => ({
                length: 400,
                offset: 400 * index,
                index,
              })}
              showsVerticalScrollIndicator={false}
            />
          </View>
        ) : (
          <TextSecondary className='text-center mt-5'>
            No results found
          </TextSecondary>
        )}
      </View>
    </SafeAreaView>
  );
}

export default SavedPostsScreen;
