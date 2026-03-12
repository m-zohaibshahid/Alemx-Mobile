import React, { memo, useCallback, useMemo } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import TextSecondary from 'components/typography/text-secondary';
import CommentRow from 'components/comments/comment-row';
import type { CommentsItemData, ReplyCommentsData } from '../types';

interface CommentsListProps {
  comments: CommentsItemData[];
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  expandedComments: number[];
  visibleRepliesCount: Record<number, number>;
  activeCommentMenu: CommentsItemData | null;
  replyVersion: number;
  repliesByComment: Map<number, any[]>;
  onLoadMore: () => void;
  onPress: () => void;
  renderComment: ({ item }: { item: CommentsItemData }) => React.ReactElement;
  keyExtractor: (item: CommentsItemData) => string;
  extraData: any[];
}

const CommentsList = memo<CommentsListProps>(({
  comments,
  isLoading,
  isFetchingNextPage,
  hasNextPage,
  expandedComments,
  visibleRepliesCount,
  activeCommentMenu,
  replyVersion,
  repliesByComment,
  onLoadMore,
  onPress,
  renderComment,
  keyExtractor,
  extraData
}) => {
  const memoizedComments = useMemo(
    () => comments || [],
    [comments]
  );

  const memoizedExtraData = useMemo(
    () => [expandedComments, visibleRepliesCount, activeCommentMenu?.id, replyVersion],
    [expandedComments, visibleRepliesCount, activeCommentMenu?.id, replyVersion]
  );

  if (isLoading) {
    return null; // Loading handled by parent
  }

  if (memoizedComments.length === 0) {
    return (
      <TextSecondary className='text-center flex-1 mt-3'>
        No results found
      </TextSecondary>
    );
  }

  return (
    <BottomSheetFlatList
      data={memoizedComments}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps='handled'
      nestedScrollEnabled={true}
      scrollEnabled={true}
      onEndReached={onLoadMore}
      onEndReachedThreshold={0.5}
      contentContainerStyle={{ paddingBottom: 60, paddingTop: 16 }}
      style={{ flex: 1 }}
      keyExtractor={keyExtractor}
      renderItem={renderComment}
      ListFooterComponent={
        isFetchingNextPage ? (
          <View className='py-4 items-center justify-center'>
            <ActivityIndicator color='#ffffff' />
          </View>
        ) : null
      }
      ListHeaderComponent={<View />}
      extraData={memoizedExtraData}
      onTouchStart={onPress}
    />
  );
});

CommentsList.displayName = 'CommentsList';

export default CommentsList;

