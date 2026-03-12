import React, { useCallback, useMemo, useState, useRef, useContext } from 'react';
import { View, Text, ScrollView, Alert, TouchableWithoutFeedback, TouchableOpacity } from 'react-native';
import { useMutation } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import Clipboard from '@react-native-clipboard/clipboard';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { BlurView } from '@react-native-community/blur';
import { Animated, Platform, StyleSheet, Dimensions, Modal } from 'react-native';
import UserAvatar from 'components/avatar/user';
import SharePostActionSheet from 'components/share-post-action-sheet';
import ReportActionSheet from 'components/report-action-sheet';
import { timeAgo } from 'lib/utils/date';
import useUser from 'store/user';
// import { showInfoToast, showSuccessToast } from 'lib/utils/toast';
import { CommentsItemData } from 'components/comments';
import { reportPost } from 'services/posts/report-post';
import { reportReel } from 'services/reels/report-reel';
import { reportStory } from 'services/stories/report-story';
import HeartIcon from 'assets/svgs/heart.svg';
import HeartFullIcon from 'assets/svgs/heartFull.svg';
import ReplyIcon from 'assets/svgs/reply.svg';
import ChatIcon from 'assets/svgs/turnOffCommentsIcon.svg';
import CopyIcon from 'assets/svgs/copy.svg';
import ShareIcon from 'assets/svgs/share-reels.svg';
import AddCircleIcon from 'assets/svgs/addToStoryIcon.svg';
import FlagIcon from 'assets/svgs/ReportIcon.svg';
import BlockIcon from 'assets/svgs/blockIcon.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import PlayIcon from 'assets/svgs/play.svg';
import CheckIcon from 'assets/svgs/checkmark-white.svg';
import WarningIcon from 'assets/svgs/warning-icon.svg';
import { blockUser } from 'services/user/block-user';
import { getCommentMediaType } from 'components/comments/comment-utils';

interface RouteParams {
  comment: CommentsItemData;
  onLike?: () => void;
  onReply?: () => void;
  onDelete?: () => void;
  handleRedirectToProfileUser?: (userId: string) => void;
  commentSheetRef?: React.RefObject<any>;
  onShowCopiedModal?: () => void;
  onOpenReportSheet?: (comment?: CommentsItemData) => void;
  onOpenComments?: (initialReply?: { id: number; name: string }) => void;
  isReels?: boolean;
  isStory?: boolean;
  contentId?: string | number;
}
function CommentActionsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as RouteParams;
  const { comment, onLike, onReply, onDelete, handleRedirectToProfileUser, commentSheetRef, onShowCopiedModal, onOpenReportSheet, onOpenComments, isReels, isStory, contentId } = params || {};
  // const { show } = useContext(AppToastContext); // Using inline toast instead
  const user = useUser(state => state.user);

  const [toastState, setToastState] = useState<{ visible: boolean; message: string; type: 'success' | 'error' | 'info' }>({
    visible: false,
    message: '',
    type: 'success'
  });

  const showInlineToast = useCallback(({ message, type }: { message: string, type: 'success' | 'error' | 'info' }) => {
    setToastState({ visible: true, message, type });
  }, []);

  const [isLiked, setIsLiked] = useState(comment?.is_liked || false);
  const [likesCount, setLikesCount] = useState(comment?.likes_count || 0);

  const shareSheetRef = useRef<BottomSheetModal>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);

  const {
    mutate: mutateBlockUser,
    isPending: isBlocking
  } = useMutation({
    mutationFn: (userId: string) => blockUser([userId]),
    onSuccess: () => {
      showInlineToast({
        message: 'User blocked successfully',
        type: 'success'
      });
      setTimeout(() => navigation.goBack(), 1000);
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to block user';
      showInlineToast({
        message: message,
        type: 'error'
      });
    }
  });

  const userPhotoUri = useMemo(() => {
    if (!comment?.user_photo) return '';
    return comment.user_photo;
  }, [comment?.user_photo]);

  const commentMediaUri = useMemo(() => {
    if (!comment?.comment_media) return null;
    if (typeof comment.comment_media === 'string' && comment.comment_media.length > 0) {
      return comment.comment_media;
    }
    if (Array.isArray(comment.comment_media) && comment.comment_media.length > 0) {
      const firstMedia = comment.comment_media[0];
      if (typeof firstMedia === 'string' && firstMedia.length > 0) {
        return firstMedia;
      }
    }
    return null;
  }, [comment?.comment_media]);

  const commentMediaType = useMemo(
    () => (commentMediaUri ? getCommentMediaType(commentMediaUri) : null),
    [commentMediaUri]
  );
  const isVideoMedia = commentMediaType === 'video';

  const handleLike = useCallback(() => {
    setIsLiked(prev => !prev);
    setLikesCount(prev => isLiked ? prev - 1 : prev + 1);

    if (onLike) {
      onLike();
    }
  }, [onLike, navigation, isLiked]);

  const handleReply = useCallback(() => {
    navigation.goBack();
    if (onOpenComments && comment) {
      // Pass the reply data back so the sheet can boot in reply mode
      onOpenComments({
        id: comment.id || comment.comment_id,
        name: comment.nickname
      });
    }

    if (onReply) {
      onReply();
    }

    // Ensure the comments sheet is presented visually
    setTimeout(() => {
      if (commentSheetRef?.current) {
        commentSheetRef.current.present();
      }
    }, 300);
  }, [onOpenComments, onReply, navigation, commentSheetRef, comment]);

  const handleMessage = useCallback(() => {
    // On iOS: close Comment Actions first, then dismiss comments sheet (post/reel/story), then navigate
    if (Platform.OS === 'ios' && commentSheetRef?.current) {
      commentSheetRef.current.dismiss();
    }
    navigation.goBack();
    const delay = Platform.OS === 'ios' ? 500 : 300;
    setTimeout(() => {
      navigation.navigate('BottomTabs', {
        screen: 'ChatsStack',
        params: {
          screen: 'Messages',
          params: {
            userId: comment?.user_id
          }
        }
      });
    }, delay);
  }, [comment, navigation]);

  const handleCopy = useCallback(() => {
    if (comment?.comment_text) {
      Clipboard.setString(comment.comment_text);
      showInlineToast({ message: 'Copied successfully', type: 'success' });

      // navigation.goBack(); // Maybe kept open to show toast?
    }
  }, [comment?.comment_text, navigation]);

  const handleShare = useCallback(() => {
    setIsShareOpen(true);
  }, []);

  const reportRef = useRef<BottomSheetModal>(null);

  const handleReportActionSheet = useCallback(() => {
    setIsReportOpen(true);
  }, []);

  const handleAddToStory = useCallback(() => {
  }, [navigation]);

  async function handleSendReport(reason: string) {
    try {
      const rawId = (comment as any)?.comment_id ?? (comment as any)?.id;
      if (!rawId) return;
      const contentId = Number(rawId);

      let reportFn = reportPost;
      let contentType = 'POST_COMMENT';

      if (isReels) {
        reportFn = reportReel;
        contentType = 'REEL_COMMENT';
      } else if (isStory) {
        reportFn = reportStory;
        contentType = 'STORY_COMMENT';
      }

      const data = {
        content_type: contentType,
        content_id: contentId,
        report: reason
      };

      console.log('--- REPORTING COMMENT DATA ---');
      console.log('Endpoint Category:', isReels ? 'REEL' : isStory ? 'STORY' : 'POST');
      console.log('Payload:', data);
      console.log('------------------------------');

      reportRef.current?.dismiss();

      try {
        await reportFn(data);
        showInlineToast({
          message: 'Comment reported successfully',
          type: 'success'
        });

        // Ensure comments sheet is dismissed if we're using local report ref
        if (commentSheetRef?.current) {
          commentSheetRef.current.dismiss();
        }

        setTimeout(() => navigation.goBack(), 1000);
      } catch (e: any) {
        console.log('Error sending report:', e);
        const errorMessage = e?.response?.data?.error;

        if (errorMessage === 'DuplicateReportWindow') {
          showInlineToast({
            message: 'Already Reported',
            type: 'error'
          });
        } else {
          showInlineToast({
            message: 'Failed to report comment',
            type: 'error'
          });
        }
      }
    } catch (e) {
      console.log('Error preparing report:', e);
    }
  }

  const handleBlock = useCallback(() => {
    if (!comment?.user_id || isBlocking) return;
    mutateBlockUser(comment.user_id);
  }, [comment?.user_id, isBlocking, mutateBlockUser]);

  const handleDelete = useCallback(() => {
    if (onDelete) {
      Alert.alert(
        'Delete Comment',
        'Are you sure you want to delete this comment?',
        [
          {
            text: 'Cancel',
            style: 'cancel'
          },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => {
              if (onOpenComments) {
                onOpenComments();
              }
              onDelete();
              if (Platform.OS === 'android') {
                requestAnimationFrame(() => {
                  setTimeout(() => navigation.goBack(), 80);
                });
              } else {
                navigation.goBack();
              }
            }
          }
        ]
      );
    }
  }, [onDelete, navigation]);

  const actions = [
    {
      icon: isLiked ? (
        <HeartFullIcon width={24} height={24} color='#FF0000' />
      ) : (
        <HeartIcon width={24} height={24} color='white' />
      ),
      label: 'Like',
      onPress: handleLike
    },
    {
      icon: <ReplyIcon width={24} height={24} color='white' />,
      label: 'Reply',
      onPress: handleReply
    },
    {
      icon: <CopyIcon width={24} height={24} color='white' />,
      label: 'Copy',
      onPress: handleCopy
    },
    {
      icon: <ShareIcon width={24} height={24} color='white' />,
      label: 'Share',
      onPress: handleShare
    },
    {
      icon: <AddCircleIcon width={24} height={24} color='white' />,
      label: 'Add to story',
      onPress: () => { },
      disabled: true
    },
    ...(comment?.is_my_comment ? [
      {
        icon: <TrashIcon width={24} height={24} color='#ff8000' />,
        label: 'Delete',
        onPress: handleDelete,
        color: 'text-[#ff8000]'
      }
    ] : []),
    ...(user?.user_id !== comment?.user_id ? [
      {
        icon: <ChatIcon width={24} height={24} color='white' />,
        label: 'Message',
        onPress: handleMessage
      },
      {
        icon: <FlagIcon />,
        label: 'Report',
        onPress: handleReportActionSheet,
        // onPress: () => {
        //   showInlineToast({ message: "Coming Soon!", type: 'info' })
        // },
        color: 'text-[#ff8000]'
      },
      {
        icon: <BlockIcon />,
        label: 'Block',
        onPress: handleBlock,
        color: 'text-[#ff8000]'
      }
    ] : [])
  ];

  if (!comment) {
    return null;
  }

  const handleBackdropPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  return (
    <TouchableWithoutFeedback onPress={handleBackdropPress}>
      <View className='flex-1 bg-[#131420]/95'>
        <SafeAreaView className='flex-1' edges={['top']}>
          <ScrollView
            className='flex-1'
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}>
            {/* Comment Section */}
            <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
              <View className='mx-4 mb-1 mt-6'>
                <View className='bg-white/5 backdrop-blur-[30px] rounded-2xl p-4'>
                  <View className='flex-row items-start'>
                    <TouchableOpacity
                      onPress={() => {
                        if (handleRedirectToProfileUser) {
                          // navigation.goBack();
                          setTimeout(() => {
                            handleRedirectToProfileUser(comment.user_id);
                          }, 100);
                        }
                      }}>
                      <UserAvatar
                        category={'GRAY'}
                        className='w-12 h-12'
                        source={{ uri: userPhotoUri }}
                      />
                    </TouchableOpacity>
                    <View className='flex-1 ml-3'>
                      <View className='flex-row items-center justify-between'>
                        <View className='flex-row items-center'>
                          <TouchableOpacity
                            onPress={() => {
                              if (handleRedirectToProfileUser) {
                                // navigation.goBack();
                                setTimeout(() => {
                                  handleRedirectToProfileUser(comment.user_id);
                                }, 100);
                              }
                            }}>
                            <Text className='font-sans text-base font-semibold text-lm-primary'>
                              {comment.nickname}
                            </Text>
                          </TouchableOpacity>
                          {comment.username && (
                            <Text className='font-sans text-sm font-normal text-gray-5 ml-2'>
                              to {comment.username}
                            </Text>
                          )}
                        </View>
                      </View>
                      {comment.comment_text && !comment.comment_text.startsWith('stck/') && (
                        <View className='mt-2'>
                          <Text className='font-sans text-base font-normal text-lm-primary'>
                            {comment.comment_text}
                          </Text>
                        </View>
                      )}
                      {commentMediaUri && (
                        <View className='mt-3'>
                          {isVideoMedia ? (
                            <View className='self-end w-48 h-48 rounded-lg overflow-hidden bg-black/60'>
                              <Video
                                source={{ uri: commentMediaUri }}
                                style={{ width: '100%', height: '100%' }}
                                resizeMode='cover'
                                paused
                                muted
                                repeat={false}
                              />
                              <View className='absolute inset-0 items-center justify-center'>
                                <View className='bg-black/40 p-2 rounded-full'>
                                  <PlayIcon width={22} height={22} color='white' />
                                </View>
                              </View>
                            </View>
                          ) : (
                            <FastImage
                              className='self-end w-48 h-48 rounded-lg'
                              source={{
                                uri: commentMediaUri,
                                priority: FastImage.priority.normal
                              }}
                              resizeMode={FastImage.resizeMode.cover}
                            />
                          )}
                        </View>
                      )}
                      <View className='flex-row items-center justify-between mt-3'>
                        <View className='flex-row items-center'>
                          <Text className='font-sans text-sm font-normal text-gray-5'>
                            {timeAgo(comment.created_at)}
                          </Text>
                          <TouchableOpacity className='ml-4' onPress={handleReply}>
                            <Text className='font-sans text-sm font-normal text-blue-4'>
                              Reply
                            </Text>
                          </TouchableOpacity>
                        </View>
                        <TouchableOpacity
                          className='flex-row items-center'
                          onPress={handleLike}
                          disabled={isBlocking}
                        >
                          {isLiked ? (
                            <HeartFullIcon width={18} height={18} color='#FF0000' />
                          ) : (
                            <HeartIcon width={18} height={18} color='white' />
                          )}
                          <Text className='font-sans text-sm font-normal text-gray-5 ml-2'>
                            {likesCount}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback>

            {/* Actions Section */}
            <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
              <View className='mb-8 pt-6 items-end pr-4'>
                <View className='bg-[#2B2C34] rounded-2xl overflow-hidden w-[70%]'>
                  {actions.map((action, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={action.onPress}
                      disabled={action.disabled}
                      className='flex-row items-center px-6 py-4'
                      style={{
                        borderBottomWidth: index !== actions.length - 1 ? 1 : 0,
                        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
                        opacity: action.disabled ? 0.3 : 1
                      }}>
                      <View className='mr-4 w-6 h-6 items-center justify-center'>
                        {action.icon}
                      </View>
                      <Text
                        className={`font-inter text-[16px] font-normal ${action.color || 'text-lm-primary'
                          }`}>
                        {action.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </TouchableWithoutFeedback>
          </ScrollView>

          {/* Share Modal - Direct content rendering */}
          <Modal
            visible={isShareOpen}
            animationType="slide"
            transparent={false}
            presentationStyle="pageSheet"
            onRequestClose={() => setIsShareOpen(false)}
          >
            <SafeAreaView className='flex-1 bg-[#151623]' edges={['top', 'bottom']}>
              <SharePostActionSheet
                sheetRef={shareSheetRef as any}
                id={comment?.id ?? (comment as any)?.comment_id ?? null}
                isOpen={isShareOpen}
                photoLink={commentMediaUri || ''}
                shareId={comment?.id?.toString() ?? (comment as any)?.comment_id?.toString() ?? ''}
                refetch={() => { }}
                customLink={(() => {
                  const parentType = isStory ? 'story' : isReels ? 'reels' : 'post';
                  const commentId = comment?.id ?? (comment as any)?.comment_id ?? '';
                  if (contentId) {
                    return `https://alemx.app.link/${parentType}/${contentId}/comment/${commentId}`;
                  }
                  return `https://alemx.app.link/comment/${commentId}`;
                })()}
                postDescription={comment?.comment_text || ''}
                title="Share comment"
                shareMode={isStory ? 'comment_story' : isReels ? 'comment_reel' : 'comment_post'}
                renderAsModal={true}
                onCloseModal={() => setIsShareOpen(false)}
              />
            </SafeAreaView>
          </Modal>
          <Modal
            visible={isReportOpen}
            animationType="slide"
            transparent={false}
            presentationStyle="pageSheet"
            onRequestClose={() => setIsReportOpen(false)}
          >
            <SafeAreaView className='flex-1 bg-[#242439]' edges={['top', 'bottom']}>
              <ReportActionSheet
                sheetRef={reportRef as any}
                handleSendReport={handleSendReport}
                renderAsModal={true}
                onCloseModal={() => setIsReportOpen(false)}
              />
            </SafeAreaView>
          </Modal>
        </SafeAreaView>
        <InlineToast
          visible={toastState.visible}
          message={toastState.message}
          type={toastState.type}
          onHide={() => setToastState(prev => ({ ...prev, visible: false }))}
        />
      </View>
    </TouchableWithoutFeedback >
  );
}

const InlineToast = ({ visible, message, type, onHide }: { visible: boolean; message: string; type: 'success' | 'error' | 'info'; onHide: () => void }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Parse message for title/subtitle
  const parseMessage = (msg: string) => {
    const parts = msg.split(/\n|\|/);
    return {
      title: parts[0] || msg,
      subtitle: parts[1] || undefined
    };
  };

  const { title, subtitle } = parseMessage(message);

  React.useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        setTimeout(() => {
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }).start(() => onHide());
        }, 2000);
      });
    } else {
      fadeAnim.setValue(0);
    }
  }, [visible, fadeAnim, onHide]);

  if (!visible) return null;

  const content = (
    <View style={styles.toastContent}>
      {/* Icon Circle */}
      <View style={styles.iconContainer}>
        {type === 'error' ? (
          <WarningIcon color="white" width={24} height={24} />
        ) : (
          <CheckIcon color="white" width={24} height={24} />
        )}
      </View>

      {/* Text */}
      <View style={styles.textContainer}>
        <Text style={styles.toastTitle}>{title}</Text>
        {subtitle && (
          <Text style={styles.toastSubtitle}>{subtitle}</Text>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.toastOverlay} pointerEvents="none">
      <Animated.View style={[styles.toastContainer, { opacity: fadeAnim }]}>
        {Platform.OS === 'ios' ? (
          <BlurView
            style={styles.blurContainer}
            blurType="light"
            blurAmount={40}
            reducedTransparencyFallbackColor="#a5a0a0"
          >
            {content}
          </BlurView>
        ) : (
          <View style={[styles.blurContainer, styles.androidBlurContainer]}>
            {content}
          </View>
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  toastOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  toastContainer: {
    width: 140,
    height: 140,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
    overflow: 'hidden',
  },
  blurContainer: {
    width: '100%',
    height: '100%',
  },
  androidBlurContainer: {
    backgroundColor: '#706b6c',
  },
  toastContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    // Add subtle background to icon container if needed, AppToast code didn't show bg color but let's assume default transparent or maybe styling
  },
  textContainer: {
    alignItems: 'center',
  },
  toastTitle: {
    fontFamily: 'Inter-Medium', // Assuming font family availability from context
    fontSize: 16,
    lineHeight: 24,
    color: 'white',
    textAlign: 'center',
    fontWeight: '500',
  },
  toastSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    lineHeight: 20,
    color: 'white',
    textAlign: 'center',
    marginTop: 4,
  }
});

export default CommentActionsScreen;


