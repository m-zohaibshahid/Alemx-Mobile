import React, { useCallback, useMemo, memo } from 'react';
import { Text, TouchableOpacity, View, Pressable, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { CommentsItemData } from 'components/comments';

interface CommentTagTextProps {
  item: CommentsItemData;
  handleRedirectToProfileUser: (value: string) => void;
  isReels?: boolean;
  isStory?: boolean;
  onCommentPress?: () => void;
  onLike?: () => void;
  onReply?: (id: number, name: string) => void;
  onDelete?: () => void;
  onDismissSheet?: () => void;
  commentSheetRef?: React.RefObject<any>;
  onShowCopiedModal?: () => void;
  onOpenReportSheet?: () => void;
  onOpenComments?: () => void;
  contentId?: string | number;
}

// Static styles to avoid recreation
const styles = {
  pressed: { opacity: 0.7 },
  normal: { opacity: 1 }
};

const CommentTagText = memo(function CommentTagText({
  item,
  handleRedirectToProfileUser,
  isReels = false,
  isStory = false,
  onCommentPress,
  onLike,
  onReply,
  onDelete,
  onDismissSheet,
  commentSheetRef,
  onShowCopiedModal,
  onOpenReportSheet,
  onOpenComments,
  contentId
}: CommentTagTextProps) {
  const navigation = useNavigation();

  // Memoize handleCommentPress to prevent recreation on every render
  // Use item.comment_id as dependency instead of entire item object to prevent unnecessary recreations
  const handleCommentPress = useCallback((e?: any) => {
    if (e && typeof e.stopPropagation === 'function') {
      e.stopPropagation();
    }
    const handleReplyForActions = onReply ? () => {
      onReply(item.id || item.comment_id, item.nickname);
    } : undefined;

    const navParams = {
      comment: item,
      onLike,
      onReply: handleReplyForActions,
      onDelete,
      handleRedirectToProfileUser,
      commentSheetRef,
      onShowCopiedModal,
      onOpenReportSheet,
      onOpenComments,
      isReels,
      isStory,
      contentId
    };

    if (Platform.OS === 'android' && onDismissSheet) {
      onDismissSheet();
    }

    setTimeout(() => {
      if (isReels) {
        try {
          navigation.navigate('CommentActions' as any, navParams);
        } catch (error) {
          console.error('Failed to navigate to CommentActions from reels:', error);
        }
      } else if (isStory) {
        try {
          navigation.navigate('CommentActions' as any, navParams);
        } catch (error) {
          console.error('Failed to navigate to CommentActions from story:', error);
        }
      } else {
        try {
          navigation.navigate('CommentActions' as any, navParams);
        } catch (error) {
          console.error('Failed to navigate to CommentActions from posts:', error);
        }
      }

      if (onCommentPress) {
        onCommentPress();
      }
    }, 100); // 100ms delay to ensure sheet is dismissed
  }, [
    navigation,
    item,
    isReels,
    isStory,
    onLike,
    onReply,
    onDelete,
    handleRedirectToProfileUser,
    commentSheetRef,
    onShowCopiedModal,
    onDismissSheet,
    onCommentPress,
    onOpenReportSheet
  ]);

  const handlePressIn = useCallback((e: any) => {
    if (e && typeof e.stopPropagation === 'function') {
      e.stopPropagation();
    }
  }, []);

  const textParts = useMemo(() => {
    if (!item.comment_text) return [];
    return item.comment_text.split(/(\@\w+)/g);
  }, [item.comment_text]);

  const textContent = useMemo(() => {
    const text = item.comment_text;
    const mentions = item.mentions;

    if (!mentions) {
      return (
        <Text className='font-inter text-[14px] font-normal leading-[20.3px] text-gray-400'>
          {text}
        </Text>
      );
    }

    const textClassName = `font-inter text-[14px] font-normal leading-[20.3px] ${isReels || isStory ? 'text-lm-primary' : 'text-white'
      } whitespace-normal mt-[2px]`;

    return (
      <Text className={textClassName}>
        {textParts.map((part, index) => {
          if (part.startsWith('@') && mentions[part]) {
            const mention = mentions[part];
            const profileId = mention.profile_id;

            return (
              <TouchableOpacity
                key={`mention-${index}-${part}-${profileId}`}
                onPress={() => handleRedirectToProfileUser(profileId)}
                className='mt-1'>
                <Text className={`${isReels || isStory ? 'text-red-9' : 'text-blue-4'}`}>
                  {part}
                </Text>
              </TouchableOpacity>
            );
          }
          return <Text key={`text-${index}-${part}`}>{part}</Text>;
        })}
      </Text>
    );
  }, [textParts, item.mentions, isReels, handleRedirectToProfileUser]);

  return (
    <Pressable
      onPress={handleCommentPress}
      onPressIn={handlePressIn}>
      {({ pressed }) => (
        <View style={pressed ? styles.pressed : styles.normal}>
          {textContent}
        </View>
      )}
    </Pressable>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.item.comment_text === nextProps.item.comment_text &&
    prevProps.item.comment_id === nextProps.item.comment_id &&
    prevProps.item.mentions === nextProps.item.mentions &&
    prevProps.isReels === nextProps.isReels &&
    prevProps.isStory === nextProps.isStory &&
    prevProps.handleRedirectToProfileUser === nextProps.handleRedirectToProfileUser &&
    prevProps.onCommentPress === nextProps.onCommentPress &&
    prevProps.onLike === nextProps.onLike &&
    prevProps.onReply === nextProps.onReply &&
    prevProps.onDismissSheet === nextProps.onDismissSheet &&
    prevProps.commentSheetRef === nextProps.commentSheetRef &&
    prevProps.onShowCopiedModal === nextProps.onShowCopiedModal &&
    prevProps.onOpenComments === nextProps.onOpenComments &&
    prevProps.contentId === nextProps.contentId
  );
});

export default CommentTagText;
