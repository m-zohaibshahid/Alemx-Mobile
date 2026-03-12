import React, {
  useMemo,
  useState,
  useCallback,
  useRef,
  memo
} from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  ScrollView,
  Dimensions,
  Keyboard
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SearchBar from 'components/ui/search-bar';
import ScreenHeader from 'components/screen-header';
import type { RootStackScreenProps } from 'types/navigation';
import type { SortBy, DatePosted, LocationType, AccountType, ContentType } from 'types/services/search';
import PostsIcon from 'assets/svgs/search-feed/posts.svg';
import UsersIcon from 'assets/svgs/search-feed/people.svg';
import ReelsIcon from 'assets/svgs/search-feed/reels-play.svg';
import VideosIcon from 'assets/svgs/search-feed/video.svg';
import Filters from './filters';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import SortBottomSheet from './bottomSheetFilter/sort-bottom-sheet';
import LocationBottomSheet from './bottomSheetFilter/location-bottom-sheet';
import TypeBottomSheet from './bottomSheetFilter/type-bottom.sheet';
import DateBottomSheet from './bottomSheetFilter/date-bottom-sheet';
import SearchHistory from './search-history';
import PeopleTab from './tabs/PeopleTab';
import ReelsTab from './tabs/ReelsTab';
import FeedTab from './tabs/FeedTab';
import AllTab from './tabs/AllTab';

// Helper maps
const sortMap: Record<string, SortBy> = {
  'Relevance': 'relevance',
  'Most recent': 'recent',
  'Most popular': 'popular',
  'Trending now': 'trending'
};

const dateMap: Record<string, DatePosted> = {
  'All time': 'anytime',
  'Anytime': 'anytime',
  'Last 24 hours': '24h',
  'This week': 'week',
  'This month': 'month',
  'This year': 'year',
  'Last year': 'last_year'
};

const locationMap: Record<string, LocationType> = {
  'Global': 'global',
  'Nearby': 'nearby'
};

const accountTypeMap: Record<string, AccountType> = {
  'Everyone': 'everyone',
  'Influencers': 'influencers',
  'Followers / Following': 'followers',
  'Brands & Media': 'brands'
};

interface TabItem {
  title: string;
  value: 'all' | 'reels' | 'posts' | 'people' | 'videos';
  icon: React.ReactElement | null;
}

const UsersSearchScreen = ({ route }: RootStackScreenProps<'UsersSearch'>) => {
  const hashtag = route?.params?.hashtag;
  const [searchText, setSearchText] = useState(hashtag || '');
  const [committedSearchText, setCommittedSearchText] = useState(hashtag || '');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [showResults, setShowResults] = useState(!!hashtag);

  const [activeTab, setActiveTab] = useState<
    'all' | 'reels' | 'posts' | 'people' | 'videos'
  >(hashtag ? 'posts' : 'all');

  const [searchError, setSearchError] = useState<string | null>(null);
  const sheetRef = useRef<BottomSheetModal>(null);

  const [filterActive, setFilterActive] = useState({
    sortBy: 'Relevance',
    sortByDate: 'Anytime',
    sortByLocations: 'Global',
    filterByType: 'Everyone'
  });

  const searchParams = useMemo(() => {
    let contentType: ContentType = 'all';
    if (activeTab === 'videos') contentType = 'video';
    else if (activeTab === 'posts') contentType = 'image';

    const sortBy = sortMap[filterActive.sortBy] || 'relevance';
    const datePosted = dateMap[filterActive.sortByDate] || 'anytime';

    let locationType: LocationType = locationMap[filterActive.sortByLocations];
    if (!locationType) locationType = 'specific';

    const accountType = accountTypeMap[filterActive.filterByType] || 'everyone';

    return {
      searchText: committedSearchText,
      sortBy,
      datePosted,
      locationType,
      accountType,
      contentType,
      limit: 10
    };
  }, [committedSearchText, filterActive, activeTab]);

  const tabs = useMemo(() => [
    { title: 'All', value: 'all', icon: null },
    { title: 'Reels', value: 'reels', icon: ReelsIcon },
    { title: 'Posts', value: 'posts', icon: PostsIcon },
    { title: 'People', value: 'people', icon: UsersIcon },
    { title: 'Videos', value: 'videos', icon: VideosIcon }
  ], []);

  const handleSearchSubmit = useCallback(() => {
    if (searchText.trim()) {
      setCommittedSearchText(searchText);
      setShowResults(true);
      setIsInputFocused(false);
      Keyboard.dismiss();
    }
  }, [searchText]);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
    if (!newValue) {
      setShowResults(false);
      setCommittedSearchText('');
    }
  }, []);

  const handleSelectHistoryQuery = useCallback((query: string) => {
    setSearchText(query);
    setCommittedSearchText(query);
    setShowResults(true);
    setIsInputFocused(false);
    Keyboard.dismiss();
  }, []);

  const handleFocus = useCallback(() => {
    setIsInputFocused(true);
    setShowResults(false);
  }, []);

  const handleCancel = useCallback(() => {
    setIsInputFocused(false);
    setShowResults(false);
    setCommittedSearchText('');
  }, []);

  const handleRetry = useCallback(() => {
    setCommittedSearchText(searchText);
  }, [searchText]);

  const handleOpenFilters = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  const sortBottomSheetRef = useRef<BottomSheetModal>(null);
  const dateBottomSheetRef = useRef<BottomSheetModal>(null);
  const locationBottomSheetRef = useRef<BottomSheetModal>(null);
  const typeBottomSheetRef = useRef<BottomSheetModal>(null);

  const handleShowBottomSheet = useCallback(
    (type: 'sort' | 'date' | 'location' | 'type') => {
      sheetRef.current?.dismiss();
      setTimeout(() => {
        switch (type) {
          case 'sort': sortBottomSheetRef.current?.present(); break;
          case 'date': dateBottomSheetRef.current?.present(); break;
          case 'location': locationBottomSheetRef.current?.present(); break;
          case 'type': typeBottomSheetRef.current?.present(); break;
        }
      }, 100);
    },
    []
  );

  const handleShowAll = useCallback((tab: 'all' | 'reels' | 'posts' | 'people' | 'videos') => {
    setActiveTab(tab);
  }, []);

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader title='Search' />
      <View className='flex-1'>
        <View className='mx-3 mb-2'>
          <SearchBar
            value={searchText}
            handleValueChange={handleSearchValueChange}
            onFocus={handleFocus}
            onCancel={handleCancel}
            onSubmitEditing={handleSearchSubmit}
            onPressFilter={handleOpenFilters}
          />
        </View>
        <View className='px-4 mt-1 mb-3'>
          <ScrollView
            horizontal
            contentContainerStyle={{ gap: 10, alignItems: 'center' }}
            showsHorizontalScrollIndicator={false}
            removeClippedSubviews={true}
          >
            {tabs.map(tab => {
              const isActive = activeTab === tab.value;
              const textColor = isActive ? 'text-white' : 'text-gray-5';
              const bgColor = isActive ? 'bg-gray-4' : 'bg-transparent';
              const iconColor = isActive ? '#fff' : '#6366f1';
              const Icon = tab.icon;

              return (
                <TouchableOpacity
                  key={tab.value}
                  className={`${bgColor} rounded-xl`}
                  onPress={() => setActiveTab(tab.value as any)}
                  activeOpacity={0.7}
                  style={{ minHeight: 40, justifyContent: 'center' }}>
                  <View className='flex-row items-center justify-center' style={{
                    gap: Icon ? 8 : 0,
                    paddingVertical: 10,
                    paddingHorizontal: 12
                  }}>
                    {Icon && <Icon
                      color={iconColor}
                      width={18}
                      height={18}
                    />}
                    <Text className={`font-inter text-[15px] font-medium ${textColor}`}>
                      {tab.title}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <View className='mt-3 h-[1px] bg-gray-4' />
        </View>

        {isInputFocused && !showResults ? (
          <SearchHistory
            searchType={
              activeTab === 'people' ? 'users' :
                activeTab === 'videos' ? 'posts_videos' :
                  activeTab
            }
            onSelectQuery={handleSelectHistoryQuery}
          />
        ) : (
          <View className='flex-1'>
            {activeTab === 'all' && (
              <AllTab searchParams={searchParams} onRetry={handleRetry} error={searchError} onShowAll={handleShowAll} />
            )}
            {activeTab === 'people' && (
              <PeopleTab searchParams={searchParams} onRetry={handleRetry} error={searchError} />
            )}
            {activeTab === 'reels' && (
              <ReelsTab searchParams={searchParams} onRetry={handleRetry} error={searchError} />
            )}
            {(activeTab === 'posts' || activeTab === 'videos') && (
              <FeedTab searchParams={searchParams} activeTab={activeTab} onRetry={handleRetry} error={searchError} />
            )}
          </View>
        )}
      </View>

      <Filters
        sheetRef={sheetRef}
        filterActive={filterActive}
        handleShowBottomSheet={handleShowBottomSheet}
        setFilterActive={setFilterActive}
      />
      <SortBottomSheet
        sheetRef={sortBottomSheetRef}
        filterRef={sheetRef}
        setFilterActive={setFilterActive}
        filterActive={filterActive}
      />
      <DateBottomSheet
        sheetRef={dateBottomSheetRef}
        filterRef={sheetRef}
        setFilterActive={setFilterActive}
        filterActive={filterActive}
      />
      <LocationBottomSheet
        sheetRef={locationBottomSheetRef}
        filterRef={sheetRef}
        setFilterActive={setFilterActive}
        filterActive={filterActive}
      />
      <TypeBottomSheet
        sheetRef={typeBottomSheetRef}
        setFilterActive={setFilterActive}
        filterActive={filterActive}
        filterRef={sheetRef}
      />
    </SafeAreaView>
  );
};

export default UsersSearchScreen;
