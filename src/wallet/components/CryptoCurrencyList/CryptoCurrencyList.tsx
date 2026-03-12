import { AppText, AppView } from '@app/wallet/common/components';
import { ListRenderItem, SectionList } from 'react-native';
import { FC, useCallback } from 'react';
// Wallet Redux types removed
type AssetsData = any;
import { useAppTheme } from '@app/wallet/common/theme';
import { CryptoCurrencyItem } from '@app/wallet/components/CryptoCurrencyList/components/CryptoCurrencyItem/CryptoCurrencyItem';
import { useSelector } from 'react-redux';
// Wallet Redux selectors and thunks removed
import { paginationLimit } from '@app/wallet/screens/Wallet/constants';
import { EmptyListPlaceholder } from '@app/wallet/components/EmptyListPlaceholder/EmptyListPlaceholder';

export const CryptoCurrencyList: FC<{
  onPress?: (item: AssetsData) => void;
  search?: string;
}> = ({ onPress, search }) => {
  const {
    colors,
    cryptoCurrencyList: { contentContainerStyle },
  } = useAppTheme();
  // Wallet Redux removed
  const assets = { data: [] };
  const nextCursor = undefined;

  const groupByFirstLetter = useCallback(
    (items: AssetsData[]): { title: string; data: AssetsData[] }[] => {
      const grouped: Record<string, AssetsData[]> = items.reduce(
        (acc, item) => {
          const firstLetter = item.symbol[0].toUpperCase();
          if (!acc[firstLetter]) {
            acc[firstLetter] = [];
          }
          acc[firstLetter].push(item);
          return acc;
        },
        {} as Record<string, AssetsData[]>,
      );

      return Object.keys(grouped)
        .sort()
        .map(letter => ({
          title: letter,
          data: grouped[letter],
        }));
    },
    [],
  );

  const sections = groupByFirstLetter(assets.data);

  const onLoadMore = useCallback(() => {
    // Wallet Redux thunk removed
  }, [search]);

  const renderItem = useCallback<ListRenderItem<AssetsData>>(
    ({ item }) => <CryptoCurrencyItem onPress={onPress} item={item} />,
    [onPress],
  );

  return (
    <AppView flex={1}>
      <SectionList
        sections={sections}
        keyExtractor={item =>
          `${item.id}/${item.name}/${item.symbol}/${item.networkId}`
        }
        ListEmptyComponent={<EmptyListPlaceholder title="No assets found." />}
        contentContainerStyle={contentContainerStyle}
        showsVerticalScrollIndicator={false}
        renderItem={renderItem}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section: { title } }) => (
          <AppText
            marginVertical={10}
            color={colors.inputLabelColor}
            textStyle="regular_12_18">
            {title}
          </AppText>
        )}
        onEndReached={onLoadMore}
        onEndReachedThreshold={0.5}
      />
    </AppView>
  );
};
