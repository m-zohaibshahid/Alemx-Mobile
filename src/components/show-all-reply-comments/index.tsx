import React, {
  useCallback,
  useEffect,
  useRef,
  useState
} from 'react';

import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  Keyboard,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Animated
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { FlashList } from '@shopify/flash-list';
import IconButton from 'components/icon-button';
import UserAvatar from 'components/avatar/user';
import TextSecondary from 'components/typography/text-secondary';
import DropdownTagUsers from 'components/dropdown-tag-users';
import CommentTagText from 'components/CommentTagText';
import Skeleton from 'components/skeleton';
import useUser from 'store/user';
import { likeReelsReply } from 'services/reels/like-reels-reply';
import { unlikeReelsReply } from 'services/reels/unlike-reels-reply';
import { createReplyReelsComment } from 'services/reels/create-reels-reply-comment';
import { formatDateReelsComments, timeAgo } from 'lib/utils/date';
import { IS_IOS } from 'lib/constants/platform';

// DropDownReelsType defined locally
type DropDownReelsType = {
  title: string;
  onPress: () => void;
};

import HeartFullIcon from 'assets/svgs/heartFull.svg';
import HeartIcon from 'assets/svgs/heart.svg';
import CloseIcon from 'assets/svgs/close-reels.svg';
import PlainReelsIcon from 'assets/svgs/plain-reels.svg';
import { CommentsItemData } from 'components/comments';
import useRefetchReelsReplyComments from 'services/reels/get-reply-reels-comments';
import ReplyCommentTagText from 'components/ReplyCommentTagText';
import SelectedComment from 'components/selected-comments';

interface ShowAllReplyCommentsProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  reelsId: string;
  isSheetOpen: boolean;
  allowComments: boolean;
  comment: CommentsItemData;
  handleOpenReportSheet: () => void;
  handleCommentsClose: () => void;
  handleOpenShare: () => void;
  toggleCommentsReel: (value: string) => void;
  setIsLoadingSend: (value: boolean) => void;
}

export interface ReplyCommentItemData {
  id: number;
  user_id: string;
  user_photo: string;
  reply_text: string;
  created_at: string;
  likes_count: number;
  user_name: string;
  nickname: string;
  is_liked: boolean;
  comment_id: number;
  username: string;
  reply_media: string;
  is_my_comment: boolean;
  mentions?: Record<
    string,
    {
      profile_id: string;
      nickname: string;
    }
  >;
}

export interface ReplyCommentsData {
  comment_id: number;
  currentPage: number;
  replies: ReplyCommentItemData[];
}

function ShowAllReplyComments({
  sheetRef,
  reelsId,
  isSheetOpen,
  allowComments = true,
  comment,
  handleOpenReportSheet,
  handleCommentsClose,
  handleOpenShare,
  toggleCommentsReel,
  setIsLoadingSend
}: ShowAllReplyCommentsProps) {
  const [valueComment, setValueComment] = useState('');
  const [activeCommentMenu, setActiveCommentMenu] =
    useState<ReplyCommentItemData | null>(null);
  const { data, fetchNextPage, hasNextPage, isLoading, isFetchingNextPage } =
    useRefetchReelsReplyComments(comment.comment_id, isSheetOpen);
  const [comments, setComments] = useState<ReplyCommentItemData[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [isEmojiPickerShowing, setIsEmojiPickerShowing] = useState(false);
  const targetRef = useRef<View>(null);
  const scrollViewRef = useRef(null);
  const navigation = useNavigation();
  const user = useUser(state => state.user);
  const [activeEditComment, setActiveEditComment] =
    useState<ReplyCommentItemData | null>(null);
  const [keyboardHeight] = useState(new Animated.Value(0));
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const ref = useRef<any>(null);

  const loadMoreComments = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage && comments.length > 0) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, comments.length]);

  function handleEdit() {
    setActiveEditComment(activeCommentMenu);
    setActiveCommentMenu(null);

    if (valueComment) {
      setValueComment('');
    }
  }

  const handleSheetDismiss = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, [sheetRef]);

  async function handleCreateReplyComment() {
    try {
      setIsLoadingSend(true);
      if (comment) {
        const data = {
          reel_id: String(reelsId),
          content: valueComment,
          comment_id: comment?.id
        };

        const newReply = await createReplyReelsComment(data);

        setComments(prevComments => {
          const replyId = newReply.id || newReply.reply_id || Date.now();
          const newReplyData: ReplyCommentItemData = {
            id: typeof replyId === 'number' ? replyId : Number(replyId),
            user_id: user?.user_id || '',
            user_photo: user?.profile_photo || '',
            reply_text: valueComment,
            created_at: new Date().toISOString(),
            likes_count: 0,
            user_name: user?.username || '',
            nickname: user?.nickname || '',
            is_liked: false,
            comment_id: comment?.id || 0,
            username: user?.username || '',
            reply_media: '',
            is_my_comment: true,
            mentions: {}
          };

          return [newReplyData, ...prevComments];
        });

        setValueComment('');
        toggleCommentsReel && toggleCommentsReel(reelsId);
      }
    } catch (e) {
      console.error('Error create reply comment: ' + e);
    } finally {
      setIsLoadingSend(false);
    }
  }

  // Separate handler for REPLY likes (not comment likes)
  async function handleLikeCommentsToggle(replyId: number, isLiked: boolean) {
    console.log('🔵 REPLY Like Toggle - replyId:', replyId, 'isLiked:', isLiked);

    // Optimistic update
    setComments((prevComments: any) => {
      if (!prevComments) return prevComments;

      return prevComments.map((reply: any) => {
        // We check against reply.comment_id since that's what is being passed
        if (reply.comment_id === replyId || reply.id === replyId) {
          return {
            ...reply,
            is_liked: !isLiked,
            likes_count: isLiked
              ? Math.max(reply.likes_count - 1, 0)
              : reply.likes_count + 1
          };
        }
        return reply;
      });
    });

    try {
      // Use REPLY like service (not comment like service)
      if (isLiked) {
        console.log('   Calling unlikeReelsReply with replyId:', replyId);
        await unlikeReelsReply(replyId);
      } else {
        console.log('   Calling likeReelsReply with replyId:', replyId);
        await likeReelsReply(replyId);
      }
      console.log('   ✅ Reply like API call successful');
    } catch (e) {
      console.error('❌ Error toggling REPLY like:', e);
      // Rollback on error
      setComments((prevComments: any) => {
        if (!prevComments) return prevComments;
        return prevComments.map((reply: any) => {
          if (reply.comment_id === replyId || reply.id === replyId) {
            return {
              ...reply,
              is_liked: isLiked,
              likes_count: isLiked
                ? reply.likes_count + 1
                : Math.max(reply.likes_count - 1, 0)
            };
          }
          return reply;
        });
      });
    }
  }

  // Separate handler for REPLY likes from active menu (not comment likes)
  async function handleLikeActiveCommentToggle() {
    try {
      if (!activeCommentMenu) return;

      const replyId = activeCommentMenu.id || activeCommentMenu.comment_id;
      const isCurrentlyLiked = activeCommentMenu.is_liked;

      console.log('🔵 REPLY Like Toggle (from menu) - replyId:', replyId, 'isCurrentlyLiked:', isCurrentlyLiked);

      // Optimistic update
      setComments((prevComments: any) => {
        if (!prevComments) return prevComments;

        return prevComments.map((reply: any) => {
          if (reply.id === replyId) {
            return {
              ...reply,
              is_liked: !isCurrentlyLiked,
              likes_count: isCurrentlyLiked
                ? Math.max(reply.likes_count - 1, 0)
                : reply.likes_count + 1
            };
          }
          return reply;
        });
      });

      // Use REPLY like service (not comment like service)
      if (isCurrentlyLiked) {
        console.log('   Calling unlikeReelsReply with replyId:', replyId);
        await unlikeReelsReply(replyId);
      } else {
        console.log('   Calling likeReelsReply with replyId:', replyId);
        await likeReelsReply(replyId);
      }

      // Update active menu state
      setActiveCommentMenu(prev => {
        if (!prev) return null;
        return {
          ...prev,
          is_liked: !isCurrentlyLiked,
          likes_count: isCurrentlyLiked
            ? Math.max(prev.likes_count - 1, 0)
            : prev.likes_count + 1
        };
      });

      console.log('   ✅ Reply like API call successful');
    } catch (e) {
      console.error('❌ Error toggling REPLY like (from menu):', e);
    }
  }

  function handleTextChange(text: string) {
    if (selectedUser && !text.includes(`@${selectedUser}`)) {
      setSelectedUser(null);
    }
    setValueComment(text);
  }

  function handleUserSelect(user: string) {
    setSelectedUser(user);
    setValueComment(prev => prev.replace(/@\w*$/, `@${user} `));
  }

  function handleCloseEmojiWindow() {
    setIsEmojiPickerShowing(false);
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;

    if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 20) {
      loadMoreComments();
    }
  }

  function handleRedirectToProfileUser(user_id: string) {
    handleSheetDismiss();

    if (user?.user_id === user_id) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
        params: { sentContactEmail: false }
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: user_id
        }
      });
    }
  }

  function handleCloseEditComment() {
    setActiveEditComment(null);
    setValueComment('');
  }

  function handleOnLongPress(item: ReplyCommentItemData, commentId?: number) {
    setActiveCommentMenu(item);
  }

  function handleOnPress() {
    setActiveCommentMenu(null);
  }

  function renderCommentsData(item: ReplyCommentItemData, index: number) {
    // console.log("item++++++++++++++++++++++++++",item)
    // console.log("index++++++++++++++++++++++++++",comment?.comment_id)
    return (
      <>
        {index === 0 && (
          <View
            key={`parent-${comment.id}`}
            className={`flex-row items-start rounded-2xl px-4 py-3 pb-4 ${activeCommentMenu?.comment_id === item.comment_id && 'bg-gray-2'
              }`}>
            <TouchableOpacity
              onPress={() => handleRedirectToProfileUser(comment.user_id)}>
              <UserAvatar
                category={'GRAY'}
                className='w-11 h-11'
                source={{ uri: comment?.user_photo as string }}
              />
            </TouchableOpacity>
            <View className='flex-row items-start relative mr-[40px]'>
              <View className='flex-1'>
                <TouchableOpacity
                  activeOpacity={1}
                  // onLongPress={() => {
                  //   handleOnLongPress(item);
                  // }}
                  onPress={handleOnPress}
                  className='rounded-2xl pl-3'>
                  <View className='flex-row items-center'>
                    <TouchableOpacity
                      className='flex-row items-center'
                      onPress={() =>
                        handleRedirectToProfileUser(comment.user_id)
                      }>
                      <Text className='font-sans font-normal text-sm text-lm-primary'>
                        {comment.nickname}
                      </Text>
                      {comment.user_id === user?.user_id && (
                        <Text className='font-sans font-normal text-[13px] text-gray-5 mt-[2px] ml-[6px]'>
                          Author
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                  {comment.comment_text && (
                    <View className='max-w-[95%]'>
                      {comment.comment_text.startsWith('stck/') ? (
                        <FastImage
                          className='w-[140px] h-[115px] object-cover mt-3 rounded-2xl'
                          source={{
                            uri: comment.comment_text?.split('stck/')?.[1],
                            priority: FastImage.priority.normal
                          }}
                          resizeMode={FastImage.resizeMode.cover}
                        />
                      ) : (
                        <CommentTagText
                          item={comment}
                          handleRedirectToProfileUser={
                            handleRedirectToProfileUser
                          }
                          isReels
                        />
                      )}
                    </View>
                  )}
                  <View className='flex-1 flex-row items-center justify-between mt-[7px] w-full min-h-[20px]'>
                    <View className='flex-row items-center'>
                      <Text className='font-sans font-normal text-[13px] text-gray-5'>
                        {formatDateReelsComments(comment?.created_at)}
                      </Text>
                    </View>
                    <View className='flex-row items-center'>
                      {comment?.is_liked ? (
                        <IconButton
                          onPress={() =>
                            handleLikeCommentsToggle(comment?.comment_id, true)
                          }>
                          <HeartFullIcon />
                        </IconButton>
                      ) : (
                        <IconButton
                          onPress={() =>
                            handleLikeCommentsToggle(comment?.comment_id, false)
                          }>
                          <HeartIcon />
                        </IconButton>
                      )}
                      <Text className='font-sans text-[13px] font-normal text-gray-16 ml-[6px]'>
                        {comment?.likes_count != 0 && comment?.likes_count}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
        <View
          key={`reply-${item.id}`}
          className={`flex-row items-start relative py-1 mr-4 ${index === 0 ? 'mt-1' : 'mt-1'} px-0 ml-[56px]`}>
          {/* Avatar */}
          <TouchableOpacity
            onPress={() => handleRedirectToProfileUser(item.user_id)}>
            <UserAvatar
              category={'GRAY'}
              className='w-9 h-9'
              source={{ 
                uri: Array.isArray(item?.user_photo) 
                  ? item.user_photo[0] 
                  : item?.user_photo 
              }}
            />
          </TouchableOpacity>
          
          {/* Reply Content */}
          <View className='flex-1 ml-2.5'>
            <TouchableOpacity
              activeOpacity={1}
              onLongPress={() => {
                handleOnLongPress(item);
              }}
              onPress={handleOnPress}>
              {/* Username with "to" indicator */}
              <TouchableOpacity
                onPress={() => handleRedirectToProfileUser(item.user_id)}>
                <Text className='font-inter text-sm font-normal text-lm-primary'>
                  {item.nickname}
                  {item.mentions && Object.keys(item.mentions).length > 0 && (
                    <Text className='font-inter text-sm font-normal text-gray-5'>
                      {' '}to {Object.values(item.mentions)[0]?.nickname}
                    </Text>
                  )}
                </Text>
              </TouchableOpacity>
              
              {/* Reply Media */}
              {item.reply_media && (
                <FastImage
                  className='w-[140px] h-[115px] object-cover mt-3 rounded-2xl'
                  source={{
                    uri: item.reply_media,
                    priority: FastImage.priority.normal
                  }}
                  resizeMode={FastImage.resizeMode.cover}
                />
              )}
              
              {/* Reply Text */}
              {item.reply_text && !item.reply_text.startsWith('stck/') && (
                <ReplyCommentTagText
                  item={{ ...item, mentions: item.mentions || {} }}
                  handleRedirectToProfileUser={
                    handleRedirectToProfileUser
                  }
                  isReels
                />
              )}
              
              {item.reply_text && item.reply_text.startsWith('stck/') && (
                <FastImage
                  className='w-[140px] h-[115px] object-cover mt-3 rounded-2xl'
                  source={{
                    uri: item.reply_text?.split('stck/')?.[1],
                    priority: FastImage.priority.normal
                  }}
                  resizeMode={FastImage.resizeMode.cover}
                />
              )}
              
              {/* Actions Row */}
              <View className='flex-row items-center mt-1'>
                <View className='flex-row items-center'>
                  <Text className='font-inter text-xs font-normal text-gray-5'>
                    {timeAgo(item.created_at)}
                  </Text>
                  <TouchableOpacity
                    className='ml-4'
                    onPress={() => handleOnLongPress(item, item.comment_id)}>
                    <Text className='font-inter text-xs font-normal text-gray-100'>
                      Reply
                    </Text>
                  </TouchableOpacity>
                </View>
                
                <View className='flex-row items-center justify-end flex-1 ml-6'>
                  <TouchableOpacity
                    className='flex-row items-center'
                    onPress={() => {
                      handleLikeCommentsToggle(item?.comment_id || item?.id, item?.is_liked);
                    }}>
                    {item?.is_liked ? (
                      <HeartFullIcon width={14} height={14} />
                    ) : (
                      <HeartIcon width={14} height={14} />
                    )}
                    <Text className='font-inter text-xs font-normal text-gray-5 ml-1'>
                      {item.likes_count}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </>
    );
  }

  useEffect(() => {
    console.log('ShowAllReplyComments - data:', JSON.stringify(data, null, 2));
    if (data?.pages) {
      const allReplyComments = data.pages.flatMap((page, pageIndex) =>
        (page.data || []).map((reply: any, index: number) => {
          // API might return id, reply_id, or no id at all
          // Generate unique ID from available fields if not provided
          let uniqueId: number;

          if (reply.id && typeof reply.id === 'number') {
            uniqueId = reply.id;
          } else if (reply.reply_id && typeof reply.reply_id === 'number') {
            uniqueId = reply.reply_id;
          } else {
            // Generate stable numeric ID from unique combination
            // Use comment_id, user_id, created_at timestamp, and index
            const idString = `${reply.comment_id}-${reply.user_id}-${reply.created_at}-${pageIndex}-${index}`;
            // Simple hash function to convert string to number
            let hash = 0;
            for (let i = 0; i < idString.length; i++) {
              const char = idString.charCodeAt(i);
              hash = ((hash << 5) - hash) + char;
              hash = hash & hash; // Convert to 32bit integer
            }
            uniqueId = Math.abs(hash);
          }

          return {
            ...reply,
            id: uniqueId
          };
        })
      );

      // Remove duplicates based on id (in case API returns duplicates)
      const uniqueRepliesMap = new Map<number, ReplyCommentItemData>();
      allReplyComments.forEach((reply: ReplyCommentItemData) => {
        if (!uniqueRepliesMap.has(reply.id)) {
          uniqueRepliesMap.set(reply.id, reply);
        }
      });

      const uniqueReplies = Array.from(uniqueRepliesMap.values());
      console.log('ShowAllReplyComments - allReplyComments:', uniqueReplies);
      setComments(uniqueReplies);
    }
  }, [data]);

  useEffect(() => {
    const keyboardWillShowListener = Keyboard.addListener(
      'keyboardWillShow',
      event => {
        keyboardHeight.setValue(event.endCoordinates.height - 20);
        setIsKeyboardVisible(true);
      }
    );

    const keyboardWillHideListener = Keyboard.addListener(
      'keyboardWillHide',
      () => {
        keyboardHeight.setValue(0);
        setIsKeyboardVisible(false);
      }
    );

    return () => {
      keyboardWillShowListener.remove();
      keyboardWillHideListener.remove();
    };
  }, []);

  return (
    <Animated.View style={{ paddingBottom: keyboardHeight }} className='flex-1'>
      <TouchableOpacity
        className={`flex-1 ${isEmojiPickerShowing && (IS_IOS ? 'mb-[30px]' : 'mb-[15px]')
          } mx-[-16px]`}
        onPress={handleOnPress}
        activeOpacity={1}>
        {isLoading && data ? (
          <ScrollView className='flex-1 mt-4 mx-4'>
            {Array.from(
              {
                length: 10
              },
              (_, index) => (
                <View className='my-4' key={index}>
                  <View className='flex-row items-center'>
                    <Skeleton width={42} height={42} borderRadius={100} />
                    <View className='ml-3'>
                      <Skeleton
                        width={100}
                        height={12}
                        borderRadius={8}
                        style={{ marginBottom: 10 }}
                      />
                      <Skeleton width={75} height={12} borderRadius={8} />
                    </View>
                  </View>
                  <Skeleton
                    width={280}
                    height={12}
                    borderRadius={8}
                    style={{
                      marginTop: 16
                    }}
                  />
                </View>
              )
            )}
          </ScrollView>
        ) : (
          <View className='flex-1 mx-4'>
            {comments && comments.length > 0 ? (
              IS_IOS ? (
                <View className='flex-1 mt-4 mx-[-12px] -z-10'>
                  <FlashList
                    data={comments}
                    ref={ref}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({
                      item,
                      index
                    }: {
                      item: ReplyCommentItemData;
                      index: number;
                    }) => renderCommentsData(item, index)}
                    ListFooterComponent={<View />}
                    ListHeaderComponent={<View />}
                    onEndReached={loadMoreComments}
                    onEndReachedThreshold={0.5}
                    extraData={[activeCommentMenu]}
                  />
                </View>
              ) : (
                <ScrollView
                  className='mt-4 mx-[-12px] -z-10'
                  bounces={false}
                  ref={scrollViewRef}
                  contentContainerStyle={{
                    paddingBottom: 0,
                    marginBottom: 0
                  }}
                  onScroll={handleScroll}
                  scrollEventThrottle={16}
                  showsVerticalScrollIndicator={false}
                  showsHorizontalScrollIndicator={false}>
                  {comments?.map((item, index) =>
                    renderCommentsData(item, index)
                  )}
                  <View ref={targetRef} className='h-[5px]' />
                </ScrollView>
              )
            ) : (
              <View className='flex-1 justify-center items-center'>
                <TextSecondary className='text-center'>
                  No replies found
                </TextSecondary>
                <Text className='text-gray-20 text-center mt-2'>
                  Be the first to reply to this comment!
                </Text>
              </View>
            )}
            {activeEditComment && (
              <View className='h-[34px] bg-blue-8 w-full rounded-lg flex-row items-center justify-between px-3 mb-1'>
                <Text className='font-inter text-[14px] font-normal text-gray-5'>
                  Edit comment
                </Text>
                <IconButton onPress={handleCloseEditComment}>
                  <CloseIcon width={16} height={16} />
                </IconButton>
              </View>
            )}
          </View>
        )}
        <View className='relative mx-4'>
          <DropdownTagUsers
            st='bottom-1 left-0 z-10'
            valueSearch={valueComment}
            onSelectUser={handleUserSelect}
          />
        </View>
        <View
          style={[!allowComments && { pointerEvents: 'none' }]}
          className={`relative flex-row items-end justify-between h-[58px] border-t border-blue-2 px-3 mx-[-4px] ${!isEmojiPickerShowing
            ? IS_IOS
              ? 'mb-[35px]'
              : 'mb-[15px]'
            : 'mb-[5px]'
            }`}>
          <View className='flex-1'>
            <View className='flex-row items-center'>
              <TextInput
                value={valueComment}
                onChangeText={handleTextChange}
                placeholder='Write a comment...'
                className='font-inter text-sm font-normal text-lm-primary px-3 h-[42px] bg-[#181a2a] border border-blue-2  rounded-2xl pb-[2px] flex-1'
                placeholderTextColor='rgba(255, 255, 255, 0.3)'
                onFocus={handleCloseEmojiWindow}
              />
            </View>
          </View>
          <IconButton
            onPress={handleCreateReplyComment}
            disabled={!valueComment.trim()}
            // className=''>
            className={`ml-[8px] p-[9px] rounded-full ${!!valueComment.trim() ? 'bg-red-9' : 'bg-primary-bg'
              }`}>
            <PlainReelsIcon
              color={!!valueComment.trim() ? 'white' : '#ffffff33'}
            />
          </IconButton>
        </View>
        {activeCommentMenu && (
          <SelectedComment
            isOpen={!!activeCommentMenu}
            setIsOpen={handleOnPress}
            comment={activeCommentMenu as ReplyCommentItemData}
            isReply
            handleRedirectToProfileUser={handleRedirectToProfileUser}
            handleLikeCommentsToggle={handleLikeActiveCommentToggle}
            handleOpenReportSheet={handleOpenReportSheet}
            handleCommentsClose={handleCommentsClose}
            handleOpenShare={handleOpenShare}
          />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default ShowAllReplyComments;
