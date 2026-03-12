import { useCallback, useRef, useState, useEffect, useMemo } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import useToggle from 'hooks/useToggle';
import useUser from 'store/user';
import useMyStories from 'services/stories/get-my-stories';
import { deleteStory } from 'services/stories/delete-story';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { showSuccessToast } from 'lib/utils/toast';
import SearchBar from 'components/ui/search-bar';
import DateInput from 'components/form/date-input';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import NoticeModal from 'components/NoticeModal';
import ScreenHeader from 'components/screen-header';
import StoryCard from 'components/story-card';
import PreviewStory from 'components/preview-story';
import TextSecondary from 'components/typography/text-secondary';
import type { StoriesData, StoryMusic } from '../add-story';
import CalendarIcon from 'assets/svgs/calendar.svg';
import useFeedStories from 'services/stories/get-feed-stories';
import LoadingModal from 'components/modals/loading';
import { useTransformMyStories, type MyStoriesData } from 'hooks/use-transform-my-stories';

function MyStoriesScreen() {
  const sheetRef = useRef<BottomSheetModal>(null);
  const [dateOpen, toggleDateOpen] = useToggle(false);
  const [searchText, setSearchText] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [previewStory, setPreviewStory] = useState<StoriesData | null>(null);
  const [activeStoryMenu, setActiveStoryMenu] = useState('');
  
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error
  } = useMyStories();

  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState<string | null>(null);
  const [isLoadingDelete, setIsLoadingDelete] = useState(false);
  const user = useUser(state => state.user);
  const [music, setMusic] = useState<StoryMusic | null>(null);
  const { refetch } = useFeedStories();
  const queryClient = useQueryClient();

  const CARD_MARGIN = 8;
  const NUM_COLUMNS = 3;
  const screenWidth = Dimensions.get('window').width;
  const cardWidth = useMemo(
    () => (screenWidth - CARD_MARGIN * 2 * NUM_COLUMNS) / NUM_COLUMNS,
    [screenWidth]
  );

  // Transform stories data using custom hook
  const stories = useTransformMyStories({
    pages: data?.pages,
    error
  });

  useEffect(() => {
    if (user?.user_id) {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getStories] });
    }
  }, [user?.user_id, queryClient]);

  const handleCloseSheet = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);


  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const handleClickStory = useCallback((item: MyStoriesData) => {
    if (item) {
      if (item.music) {
        setMusic(item.music);
      }
      setPreviewStory(item.story);
      setIsPreview(true);
    }
  }, []);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage && !isLoading) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, isLoading, fetchNextPage]);

  function handleOpenStoryMenu(id: string) {
    if (!id) {
      return;
    }

    if (activeStoryMenu === id) {
      setActiveStoryMenu('');
    } else {
      setActiveStoryMenu(id);
    }
  }

  function handleClickDelete(id: string) {
    setIsVisibleNotice(true);
    setSelectedDeleteId(id);
  }

  async function handleDeleteStory() {
    setIsLoadingDelete(true);
    try {
      if (selectedDeleteId) {
        await deleteStory(selectedDeleteId);
        await refetch();
        
        // Invalidate queries to refetch data
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getStories] });

        setSelectedDeleteId('');
        setIsVisibleNotice(false);
        showSuccessToast('Story successfully deleted');
      }
    } catch (e) {
      console.error('Error delete story: ' + JSON.stringify(e, null, 2));
    } finally {
      setIsLoadingDelete(false);
    }
  }

  const handleDeleteFromPreview = useCallback(async (storyIndex: number) => {
    if (!previewStory) return;

    const storyId = previewStory.id;
    if (!storyId) return;

    setIsLoadingDelete(true);
    try {
      await deleteStory(storyId.toString());

      // Immediately remove from UI (with a slight delay for smoothness)
      setTimeout(() => {
        handleClose();
      }, 500);

      // Invalidate queries to refetch data
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getStories] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedStories] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getCurrentStories] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.archiveStories] });
      refetch();

      showSuccessToast('Story successfully deleted');
    } catch (e) {
      console.error('Error delete story from preview:', e);
    } finally {
      setIsLoadingDelete(false);
    }
  }, [previewStory, handleClose, queryClient, refetch]);

  function handleClose() {
    setPreviewStory(null);
    setMusic(null);
    setIsPreview(false);
  }

  const renderItem = useCallback(
    ({ item }: { item: MyStoriesData }) => {
      if (!item || !item.story || !item.story.content || item.story.content.length === 0) {
        return null;
      }

      return (
        <View style={{ width: cardWidth, margin: CARD_MARGIN }}>
          <StoryCard
            item={item}
            handleClickStory={handleClickStory}
            handleOpenMenu={handleOpenStoryMenu}
            handleClickDelete={handleClickDelete}
            activeStoryMenu={activeStoryMenu}
          />
        </View>
      );
    },
    [
      handleClickStory,
      handleOpenStoryMenu,
      handleClickDelete,
      activeStoryMenu,
      cardWidth,
      CARD_MARGIN
    ]
  );

  const keyExtractor = useCallback((item: MyStoriesData) => item.story.id, []);

  const ListFooterComponent = useCallback(() => {
    if (!isFetchingNextPage) return null;
    return (
      <View className='py-4'>
        <ActivityIndicator size='small' color='#FFFFFF' />
      </View>
    );
  }, [isFetchingNextPage]);

  return !isPreview ? (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <ScreenHeader title='Stories' />
      {isLoading ? (
        <View className='flex-1 justify-center items-center'>
          <LoadingModal />
        </View>
      ) : error ? (
        <View className='flex-1 justify-center items-center'>
          <TextSecondary className='text-center mt-5'>
            Error loading stories. Please try again.
          </TextSecondary>
        </View>
      ) : stories.length > 0 ? (
        <FlashList
          data={stories}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          numColumns={NUM_COLUMNS}
          contentContainerStyle={{ padding: CARD_MARGIN }}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.2}
          ListFooterComponent={ListFooterComponent}
          removeClippedSubviews={true}
          drawDistance={200}
          ListEmptyComponent={
            <View className='flex-1 justify-center items-center py-20'>
              <TextSecondary className='text-center'>
                No results found
              </TextSecondary>
            </View>
          }
          extraData={activeStoryMenu}
        />
      ) : (
        <View className='flex-1 justify-center items-center'>
          <TextSecondary className='text-center mt-5'>
            No stories found
          </TextSecondary>
        </View>
      )}
      <ActionSheet ref={sheetRef} height={420} isLine bg='rgba(36, 36, 57, 1)'>
        <Text className='font-inter text-lg font-normal text-lm-primary ml-4 mt-5'>
          Filter
        </Text>
        <View className='flex-1 mx-4 mt-8'>
          <Text className='font-inter text-sm font-normal text-gray-5 mb-2'>
            Date
          </Text>
          <DateInput
            open={dateOpen}
            date={new Date()}
            selectedDate={new Date()}
            onCancel={toggleDateOpen}
            onConfirm={() => {}}
            togglePicker={toggleDateOpen}
            error={false as any}
            endIcon={<CalendarIcon color='red' />}
            wrapperClassname='pr-4 border-primary-bg rounded-lg max-h-[48px] bg-primary-bg'
          />
        </View>
        <View className='px-4 mt-[66px] mb-[30px]'>
          <Text className='font-inter text-sm font-normal text-gray-5 mb-2'>
            User
          </Text>
          <SearchBar
            value={searchText}
            handleValueChange={handleSearchValueChange}
            className='border-primary-bg'
          />
          <TouchableOpacity className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-12'>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              APPLY
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className='rounded-lg justify-center items-center h-[49px] mx-4 mt-2'
            onPress={handleCloseSheet}>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </ActionSheet>
      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title='You are going to delete your story. Are you sure?'
        btnText='DELETE'
        handleBtnClick={handleDeleteStory}
        type='bad'
        isDisabled={isLoadingDelete}
      />
    </SafeAreaView>
  ) : (
    <PreviewStory
      stories={previewStory as StoriesData}
      setStories={(value: StoriesData | ((prev: StoriesData) => StoriesData)) => {
        if (typeof value === 'function') {
          const current = previewStory;
          if (current) {
            setPreviewStory(value(current));
          }
        } else {
          setPreviewStory(value);
        }
      }}
      onLikePress={() => {}}
      onDeletePress={handleDeleteFromPreview}
      handleClose={handleClose}
      release
      user={user}
      music={music}
      setMusic={setMusic}
      customTapRight={() => setIsPreview(false)}
      archive={true}
    />
  );
}

export default MyStoriesScreen;
