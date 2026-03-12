import { AppText, AppView } from '@app/wallet/common/components';
import { ActivityIndicator, FlatList, ListRenderItem } from 'react-native';
import { FC, useCallback, useMemo } from 'react';

type UserData = any;
import { useAppTheme } from '@app/wallet/common/theme';
import { EmptyListPlaceholder } from '@app/wallet/components/EmptyListPlaceholder/EmptyListPlaceholder';
import { UserItem } from '@app/wallet/components/UsersList/components/UserItem/UserItem';
import useSearchUsers from 'services/user/use-search-users';



export const UsersList: FC<{
  onPress?: (item: UserData) => void;
  search?: string;
  title?: string;
}> = ({ onPress, search, title }) => {
  const trimmedSearch = (search ?? '').trim();

  // Remote search hook (hits backend when search is not empty)
  const {
    data: searchedUsersData,
    isLoading: usersLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useSearchUsers({ searchText: trimmedSearch }, true);

  const {
    colors,
    cryptoCurrencyList: { contentContainerStyle }
  } = useAppTheme();

  // Flatten ALL paginated users from API
  const allUsers: UserData[] = useMemo(() => {
    if (!searchedUsersData?.pages?.length) return [];

    return searchedUsersData.pages.flatMap(page => {
      // Each page is SearchUsersResponse: { success, data: { users: [...] } }
      return (page as any)?.data?.users ?? [];
    });
  }, [searchedUsersData?.pages]);

  // Locally filter users by search text (username / nickname / email if present)
  const listData: UserData[] = useMemo(() => {
    if (!trimmedSearch) return allUsers;

    const term = trimmedSearch.toLowerCase();
    return allUsers.filter(user => {
      const username = String(user?.username ?? '').toLowerCase();
      const nickname = String(user?.nickname ?? '').toLowerCase();
      const email = String(user?.email ?? '').toLowerCase();
      return (
        username.includes(term) ||
        nickname.includes(term) ||
        email.includes(term)
      );
    });
  }, [allUsers, trimmedSearch]);

  const renderItem = useCallback<ListRenderItem<UserData>>(
    ({ item }) => <UserItem onPress={onPress} item={item} />,
    [onPress]
  );

  return (
    <AppView justifyContent='center' flex={1}>
      <FlatList
        data={listData}
        keyExtractor={(item, index) =>
          (item?.id ?? item?.user_id ?? `user-${index}`).toString()
        }
        renderItem={renderItem}
        ListHeaderComponent={
          title && listData?.length ? (
            <AppText
              marginTop={20}
              marginBottom={10}
              color={colors.inputLabelColor}
              textStyle="regular_12_18"
            >
              {title}
            </AppText>
          ) : null
        }
        ListEmptyComponent={
          usersLoading ? (
            <ActivityIndicator size={30} color={colors.errorToastIcon} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }} />
          ) : (
            <EmptyListPlaceholder
              title={
                trimmedSearch.length
                  ? 'No users found for this search.'
                  : 'No users to display.'
              }
            />
          )
        }
        showsVerticalScrollIndicator={false}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage && !usersLoading) {
            void fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
        windowSize={10}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        removeClippedSubviews
        contentContainerStyle={[
          { paddingBottom: 20 },
          contentContainerStyle,
        ]}
      />
    </AppView>
  );
};
