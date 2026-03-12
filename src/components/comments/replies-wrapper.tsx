import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';

import ReplyItem from './reply-item';

import type { CommentsItemData, ReplyCommentsData } from 'components/comments';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';

interface AnimatedRepliesProps {
  item: any;
  visibleRepliesCount: any;
  expandedComments: any;
  replyComments: ReplyCommentsData[];
  setReplyComments: (value: ReplyCommentsData[]) => void;
  handleLikeReplyCommentsToggle: (value: number, is_liked: boolean) => void;
  handleRedirectToProfileUser: (value: string) => void;
  handleOnLongPress: (value: CommentsItemData, commentId?: number) => void;
  handleOnPress: () => void;
  activeCommentMenu: CommentsItemData | null;
  myCommentsBtns: MenuSheetButtonProps[];
  otherCommentsBtns: MenuSheetButtonProps[];
}

function AnimatedReplies({
  item,
  expandedComments,
  visibleRepliesCount,
  replyComments,
  setReplyComments,
  handleLikeReplyCommentsToggle,
  handleRedirectToProfileUser,
  handleOnLongPress,
  handleOnPress,
  activeCommentMenu,
  myCommentsBtns,
  otherCommentsBtns
}: AnimatedRepliesProps) {
  const heightAnim = useRef(new Animated.Value(0)).current;
  const [contentHeight, setContentHeight] = useState(0);

  const isVisible = expandedComments.includes(item.id);
  const visibleCount = visibleRepliesCount[item.id] || 5;

  const replies =
    item?.reply_count > 0
      ? replyComments.find(rc => rc.comment_id === item.id)?.replies || []
      : [];

  useEffect(() => {
    Animated.timing(heightAnim, {
      toValue: isVisible ? contentHeight : 0,
      duration: 0,
      easing: Easing.ease,
      useNativeDriver: false
    }).start();
  }, [isVisible, contentHeight]);

  return (
    <View className={`${isVisible && 'mt-3'} z-20`}>
      {/* Render replies only once - removed duplicate rendering! */}
      {replies.slice(0, visibleCount).map((reply, index) => (
        <ReplyItem
          key={reply.comment_id || index}
          reply={reply}
          handleLikeReplyCommentsToggle={handleLikeReplyCommentsToggle}
          handleRedirectToProfileUser={handleRedirectToProfileUser}
          handleOnLongPress={handleOnLongPress}
          handleOnPress={handleOnPress}
          activeCommentMenu={activeCommentMenu}
          setReplyComments={setReplyComments}
          commentId={item.id}
          myCommentsBtns={myCommentsBtns}
          otherCommentsBtns={otherCommentsBtns}
          handleReply={handleReply}
        />
      ))}
    </View>
  );
}

export default AnimatedReplies;
