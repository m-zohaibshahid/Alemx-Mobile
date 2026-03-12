import { FlashList } from '@shopify/flash-list';
import FilteredImageWrapper from 'components/filtered-image-wrapper';
import ScreenHeader from 'components/screen-header';
import TextSecondary from 'components/typography/text-secondary';
import { formatDraftDate } from 'lib/utils/date';
import { useCallback, useMemo, useRef } from 'react';
import { Dimensions, Text, TouchableOpacity, View } from 'react-native';
import useRefetchSelectDraft from 'services/reels/get-select-draft';
import { RootStackScreenProps } from 'types/navigation';
import { ReelsData } from 'types/services/reels';
import ReelsIcon from 'assets/svgs/reels.svg';
import LoadingModal from 'components/modals/loading';
import { useFocusEffect } from '@react-navigation/native';
import StyledVideo from 'components/styled/video';

function SelectDraftScreen({
  navigation
}: RootStackScreenProps<'SelectDraft'>) {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetchSelectDraft,
    isLoading
  } = useRefetchSelectDraft();

  useFocusEffect(
    useCallback(() => {
      refetchSelectDraft();
    }, [refetchSelectDraft])
  );

  const selectDraftData = useMemo(() => {
    if (data) {
      const result = data.pages.flatMap(page => page.data).filter(Boolean);
      return result;
    }
    return [];
  }, [data]);

  const CARD_MARGIN = 10;
  const NUM_COLUMNS = 3;
  const screenWidth = Dimensions.get('window').width;
  const cardWidth = (screenWidth - CARD_MARGIN * 2 * NUM_COLUMNS) / NUM_COLUMNS;
  const cardHeight = 170;

  const keyExtractor = useCallback((item: ReelsData, index: number) => {
    if (!item || !item.id) {
      console.warn('Item or item.id is undefined in keyExtractor', item, index);
      return `unknown-${index}`;
    }
    return item.id.toString();
  }, []);

  const videoRefs = useRef(new Map());

  const handlePublishDraft = useCallback(
    async (reel: ReelsData) => {
      try {
        navigation.navigate('AddReel' as any, {
          reel: reel,
          step: 2
        });
      } catch (e) {
        console.log('Error publish reel: ' + e);
      }
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item, index }: { item: ReelsData; index: number }) => {
      const isVideo =
        item.reel_images[0]?.images.image_url.endsWith('.mp4') ||
        item.reel_images[0]?.images.image_url.endsWith('.mov') ||
        item.reel_images[0]?.images.image_url.endsWith('.avi');

      const uri = item.reel_images[0]?.images.image_url.startsWith('/')
        ? `file://${item.reel_images[0]?.images.image_url}`
        : item.reel_images[0]?.images.image_url;

      const rawFilters = item.reel_images[0]?.images.filters;
      const parsedFilters = (() => {
        if (!rawFilters) return null;
        if (typeof rawFilters === 'object') return rawFilters;
        if (typeof rawFilters === 'string') {
          try {
            if (
              rawFilters.toLowerCase() === 'null' ||
              rawFilters.toLowerCase() === 'undefined' ||
              rawFilters.toLowerCase() === 'none'
            ) {
              return null;
            }
            const cleanedFilters = rawFilters.replace(/'/g, '"');
            return JSON.parse(cleanedFilters);
          } catch (e) {
            console.warn(
              `Failed to parse filters for item ${item.id}:`,
              rawFilters
            );
            return null;
          }
        }
        return null;
      })();

      const row = Math.floor(index / NUM_COLUMNS);
      const col = index % NUM_COLUMNS;
      const isLastRow =
        row === Math.floor((selectDraftData.length - 1) / NUM_COLUMNS);
      const isFirstRow = row === 0;
      const isFirstCol = col === 0;
      const isLastCol = col === NUM_COLUMNS - 1;

      const borderRadiusClasses = [
        isFirstRow && isFirstCol && 'rounded-tl-2xl',
        isFirstRow && isLastCol && 'rounded-tr-2xl',
        isLastRow && isFirstCol && 'rounded-bl-2xl',
        isLastRow && isLastCol && 'rounded-br-2xl'
      ]
        .filter(Boolean)
        .join(' ');

      return (
        <View style={{ width: cardWidth, margin: CARD_MARGIN }}>
          <TouchableOpacity
            className="relative"
            style={{ height: cardHeight }}
            onPress={() => handlePublishDraft(item)}
          >
            <View
              className={`w-full h-full overflow-hidden ${borderRadiusClasses} relative`}
            >
              {isVideo ? (
                <StyledVideo
                  ref={ref => {
                    if (ref) videoRefs.current.set(item.id, ref);
                  }}
                  source={{ uri }}
                  resizeMode="cover"
                  repeat
                  paused
                  style={{
                    width: cardWidth,
                    height: cardHeight,
                    borderRadius: 12,
                    overflow: 'hidden'
                  }}
                  volume={1}
                />
              ) : (
                <FilteredImageWrapper
                  uri={uri as string}
                  filter={parsedFilters?.filter}
                  intensity={parsedFilters?.intensity}
                  style={{
                    width: cardWidth,
                    height: cardHeight,
                    borderRadius: 12,
                    overflow: 'hidden'
                  }}
                />
              )}
              <TextSecondary className="absolute bottom-[10px] left-0 right-0 text-white text-center text-[13px]">
                {formatDraftDate(item.created)}
              </TextSecondary>
            </View>
          </TouchableOpacity>
        </View>
      );
    },
    [cardWidth, cardHeight, selectDraftData.length, handlePublishDraft]
  );

  const loadMoreSelectDraft = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <>
      {isLoading && <LoadingModal />}
      <View className="flex-1">
        <ScreenHeader
          title="Draft"
          customHandle={() => navigation.goBack()}
          rightElement={<View className="w-[45px]" />}
          st="flex-row justify-between"
          textStyles="text-center"
        />
        {selectDraftData.length > 0 ? (
          <FlashList
            data={selectDraftData}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            estimatedItemSize={200}
            numColumns={NUM_COLUMNS}
            contentContainerStyle={{ padding: 8 }}
            onEndReached={loadMoreSelectDraft}
            ListEmptyComponent={
              <View className="w-full h-full items-center mt-[20px]">
                <ReelsIcon
                  color="rgba(255, 255, 255, 0.2)"
                  width={60}
                  height={60}
                />
                <Text className="font-inter font-normal text-[18px] text-gray-20 mt-4">
                  No reels yet
                </Text>
                <Text className="font-inter font-normal text-[15px] text-gray-20 mt-4 text-center mx-[45px]">
                  Looks like you haven’t posted any reels. Ready to share
                  something fun?
                </Text>
                <TouchableOpacity
                  className="bg-gray-2 mt-4 py-[10px] px-[51px] rounded-xl"
                  onPress={() => navigation.goBack()}
                >
                  <Text className="font-inter font-normal text-[13px] text-lm-primary">
                    Add reel
                  </Text>
                </TouchableOpacity>
              </View>
            }
          />
        ) : (
          <View className="w-full h-full items-center mt-[20px]">
            <ReelsIcon
              color="rgba(255, 255, 255, 0.2)"
              width={60}
              height={60}
            />
            <Text className="font-inter font-normal text-[18px] text-gray-20 mt-4">
              No reels yet
            </Text>
            <Text className="font-inter font-normal text-[15px] text-gray-20 mt-4 text-center mx-[45px]">
              Looks like you haven’t posted any reels. Ready to share something
              fun?
            </Text>
            <TouchableOpacity
              className="bg-gray-2 mt-4 py-[10px] px-[51px] rounded-xl"
              onPress={() => navigation.goBack()}
            >
              <Text className="font-inter font-normal text-[13px] text-lm-primary">
                Add reel
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </>
  );
}

export default SelectDraftScreen;
