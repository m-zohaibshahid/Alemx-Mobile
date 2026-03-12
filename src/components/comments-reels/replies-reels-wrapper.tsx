import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';

import type { CommentsItemData, ReplyCommentsData } from 'components/comments';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';
import ReplyReelsItem from './reply-item';

interface AnimatedReelsRepliesProps {
  item: any;
  visibleRepliesCount: any;
  expandedComments: any;
  replyComments: ReplyCommentsData[];
  setReplyComments: (value: ReplyCommentsData[]) => void;
  handleLikeReplyCommentsToggle: (replyId: number, is_liked: boolean, commentId?: number) => void;
  handleRedirectToProfileUser: (value: string) => void;
  handleOnLongPress: (value: CommentsItemData, commentId?: number) => void;
  handleOnPress: () => void;
  activeCommentMenu: CommentsItemData | null;
  myCommentsBtns: MenuSheetButtonProps[];
  otherCommentsBtns: MenuSheetButtonProps[];
}

const AnimatedReelsReplies = ({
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
}: AnimatedReelsRepliesProps) => {
  const heightAnim = useRef(new Animated.Value(0)).current;
  const [contentHeight, setContentHeight] = useState(0);
  const [isMeasured, setIsMeasured] = useState(false);

  const isVisible = expandedComments.includes(item.id);
  const visibleCount = visibleRepliesCount[item.id] || 5;

  const replies =
    item?.reply_count > 0
      ? replyComments.find(rc => rc.comment_id === item.id)?.replies || []
      : [];

  useEffect(() => {
    if (isMeasured) {
      Animated.timing(heightAnim, {
        toValue: isVisible ? contentHeight : 0,
        duration: 200,
        easing: Easing.ease,
        useNativeDriver: false
      }).start();
    }
  }, [isVisible, contentHeight, isMeasured, heightAnim]);

  return (
    <Animated.View
      style={{
        height: isMeasured ? heightAnim : 'auto',
        overflow: activeCommentMenu ? 'visible' : 'hidden'
      }}
      className={`${isVisible && 'mt-3'} z-20`}
      onLayout={event => {
        if (!isMeasured && isVisible) {
          const height = event.nativeEvent.layout.height;
          setContentHeight(height);
          heightAnim.setValue(height);
          setIsMeasured(true);
        }
      }}>
      {replies.slice(0, visibleCount).map((reply, index) => (
        <ReplyReelsItem
          key={reply.comment_id || index}
          toUserReply={item.nickname}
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
        />
      ))}
    </Animated.View>
  );
};

export default React.memo(AnimatedReelsReplies);
