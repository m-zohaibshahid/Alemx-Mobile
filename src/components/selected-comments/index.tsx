import React, { useEffect, useState } from 'react';
import {
  Pressable,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import Modal from 'react-native-modal';
import { BlurView } from '@react-native-community/blur';
import Clipboard from '@react-native-clipboard/clipboard';
import UserAvatar from 'components/avatar/user';
import FastImage from 'react-native-fast-image';
import ReplyCommentTagText from 'components/ReplyCommentTagText';
import { formatDateReelsComments } from 'lib/utils/date';
import IconButton from 'components/icon-button';
import HeartFullIcon from 'assets/svgs/heartFull.svg';
import HeartIcon from 'assets/svgs/heart.svg';
import ReplyIcon from 'assets/svgs/reply.svg';
import ChatIcon from 'assets/svgs/chats-reels.svg';
import CopyIcon from 'assets/svgs/copy.svg';
import ShareIcon from 'assets/svgs/share.svg';
import ReportIcon from 'assets/svgs/report-reels.svg';
import BlockIcon from 'assets/svgs/block-reels.svg';
import SuccessIcon from 'assets/svgs/success-reels.svg';
import UnlikeReelsIcon from 'assets/svgs/unlike-reels.svg';
import UnblockReelsIcon from 'assets/svgs/unblock-reels.svg';
import { ReplyCommentItemData } from 'components/show-all-reply-comments';
import { CommentsItemData } from 'components/comments';
import CommentTagText from 'components/CommentTagText';
import useUser from 'store/user';
import { useNavigation } from '@react-navigation/native';

interface NoticeModalProps {
  isOpen: boolean;
  setIsOpen: () => void;
  comment: CommentsItemData | ReplyCommentItemData;
  isReply: boolean;
  handleRedirectToProfileUser: (value: string) => void;
  handleLikeCommentsToggle: () => void;
  handleOpenReportSheet: () => void;
  handleReply?: (id: number, nickname: string) => void;
  handleCommentsClose: () => void;
  handleOpenShare: () => void;
}

const SelectedComment = ({
  isOpen,
  setIsOpen,
  comment,
  isReply,
  handleRedirectToProfileUser,
  handleLikeCommentsToggle,
  handleOpenReportSheet,
  handleReply,
  handleCommentsClose,
  handleOpenShare
}: NoticeModalProps) => {
  const [showContent, setShowContent] = useState(false);
  const [isCopy, setIsCopy] = useState(false);
  const ownUser = useUser(state => state.user);
  const navigation = useNavigation();
  const [btns, setBtns] = useState<
    {
      icon: React.ReactNode;
      text: string;
      isRed: boolean;
      onPress: () => void;
    }[]
  >([]);

  useEffect(() => {
    let newBtns = [];

    // If the user is the author of the comment
    if (ownUser?.user_id === comment.user_id) {
      if (isReply) {
        newBtns = [
          {
            icon: comment?.is_liked ? (
              <UnlikeReelsIcon />
            ) : (
              <HeartIcon width={18} height={18} />
            ),
            text: comment?.is_liked ? 'Unlike' : 'Like',
            isRed: false,
            onPress: () => handleLikeCommentsToggle()
          },
          {
            icon: <CopyIcon width={20} />,
            text: 'Copy',
            isRed: false,
            onPress: () => handleCopy()
          },
          {
            icon: <ShareIcon width={20} height={20} />,
            text: 'Share',
            isRed: false,
            onPress: () => {
              handleOpenShare();
              setIsOpen();
            }
          },
        ];
      } else {
        newBtns = [
          {
            icon: comment?.is_liked ? (
              <UnlikeReelsIcon />
            ) : (
              <HeartIcon width={18} height={18} />
            ),
            text: comment?.is_liked ? 'Unlike' : 'Like',
            isRed: false,
            onPress: () => handleLikeCommentsToggle()
          },
          {
            icon: <ReplyIcon color='white' width={20} height={20} />,
            text: 'Reply',
            isRed: false,
            onPress: () =>
              handleReply && handleReply(comment.comment_id, comment.nickname)
          },
          {
            icon: <CopyIcon width={20} />,
            text: 'Copy',
            isRed: false,
            onPress: () => handleCopy()
          },
          {
            icon: <ShareIcon width={20} height={20} />,
            text: 'Share',
            isRed: false,
            onPress: () => {
              handleOpenShare();
              setIsOpen();
            }
          },
        ];
      }
    } else if (isReply) {
      // Base buttons for all users
      newBtns = [
        {
          icon: comment?.is_liked ? (
            <UnlikeReelsIcon />
          ) : (
            <HeartIcon width={18} height={18} />
          ),
          text: comment?.is_liked ? 'Unlike' : 'Like',
          isRed: false,
          onPress: () => handleLikeCommentsToggle()
        },
        {
          icon: <ChatIcon />,
          text: 'Message',
          isRed: false,
          onPress: () => handleNavigateToChat()
        },
        {
          icon: <CopyIcon width={20} />,
          text: 'Copy',
          isRed: false,
          onPress: () => handleCopy()
        },
        {
          icon: <ShareIcon width={20} height={20} />,
          text: 'Share',
          isRed: false,
          onPress: () => {
            handleOpenShare();
            setIsOpen();
          }
        },
        {
          icon: (
            <ReportIcon
              width={20}
              height={20}
              color={comment?.is_liked ? 'white' : '#FF8000'}
            />
          ),
          text: 'Report',
          isRed: !comment?.is_liked,
          onPress: () => {
            handleOpenReportSheet();
            setIsOpen();
          }
        },
        {
          icon: comment?.is_liked ? (
            <UnblockReelsIcon />
          ) : (
            <BlockIcon color='#FF8000' />
          ),
          text: 'Block',
          isRed: !comment?.is_liked,
          onPress: () => {}
        },
      ];

      // Add report and block buttons only if not the author
      if (ownUser?.user_id !== comment.user_id) {
        newBtns.push(
          {
            icon: (
              <ReportIcon
                width={20}
                height={20}
                color={comment?.is_liked ? 'white' : '#FF8000'}
              />
            ),
            text: 'Report',
            isRed: !comment?.is_liked,
            onPress: () => {
              setIsOpen();
              setTimeout(() => {
                handleOpenReportSheet();
              }, 2000);
            }
          },
          {
            icon: comment?.is_liked ? (
              <UnblockReelsIcon />
            ) : (
              <BlockIcon color='#FF8000' />
            ),
            text: 'Block',
            isRed: !comment?.is_liked,
            onPress: () => {}
          }
        );
      }
    } else {
      // Base buttons for regular comments
      newBtns = [
        {
          icon: comment?.is_liked ? (
            <UnlikeReelsIcon />
          ) : (
            <HeartIcon width={18} height={18} />
          ),
          text: comment?.is_liked ? 'Unlike' : 'Like',
          isRed: false,
          onPress: () => handleLikeCommentsToggle()
        },
        {
          icon: <ReplyIcon color='white' width={20} height={20} />,
          text: 'Reply',
          isRed: false,
          onPress: () =>
            handleReply && handleReply(comment.comment_id, comment.nickname)
        },
        {
          icon: <ChatIcon />,
          text: 'Message',
          isRed: false,
          onPress: () => handleNavigateToChat()
        },
        {
          icon: <CopyIcon width={20} />,
          text: 'Copy',
          isRed: false,
          onPress: () => handleCopy()
        },
        {
          icon: <ShareIcon width={20} height={20} />,
          text: 'Share',
          isRed: false,
          onPress: () => {
            handleOpenShare();
            setIsOpen();
          }
        },
        {
          icon: (
            <ReportIcon
              width={20}
              height={20}
              color={comment?.is_liked ? 'white' : '#FF8000'}
            />
          ),
          text: 'Report',
          isRed: !comment?.is_liked,
          onPress: () => {
            handleOpenReportSheet();
            setIsOpen();
          }
        },
        {
          icon: comment?.is_liked ? (
            <UnblockReelsIcon />
          ) : (
            <BlockIcon color='#FF8000' />
          ),
          text: 'Block',
          isRed: !comment?.is_liked,
          onPress: () => {}
        },
      ];

      // Add report and block buttons only if not the author
      if (ownUser?.user_id !== comment.user_id) {
        newBtns.push(
          {
            icon: (
              <ReportIcon
                width={20}
                height={20}
                color={comment?.is_liked ? 'white' : '#FF8000'}
              />
            ),
            text: 'Report',
            isRed: !comment?.is_liked,
            onPress: () => {
              handleOpenReportSheet();
              setIsOpen();
            }
          },
          {
            icon: comment?.is_liked ? (
              <UnblockReelsIcon />
            ) : (
              <BlockIcon color='#FF8000' />
            ),
            text: 'Block......',
            isRed: !comment?.is_liked,
            onPress: () => {}
          }
        );
      }
    }

    setBtns(newBtns);
  }, [comment]);

  function handleCopy() {
    if (isReply && 'reply_text' in comment) {
      Clipboard.setString(comment.reply_text || '');
    } else if (!isReply && 'comment_text' in comment) {
      Clipboard.setString(comment.comment_text || '');
    }
    setIsCopy(true);

    setTimeout(() => {
      setIsOpen();
    }, 1000);
  }

  function handleNavigateToChat() {
    setIsOpen();
    handleCommentsClose();

    setTimeout(() => {
      navigation.navigate('BottomTabs', {
        screen: 'ChatsStack',
        params: {
          screen: 'Messages',
          params: {
            userId: comment?.user_id as string,
          },
        },
      });
    }, 150);
  }

  return (
    <Modal
      isVisible={isOpen}
      onBackdropPress={() => setIsOpen()}
      onBackButtonPress={() => setIsOpen()}
      onModalShow={() => setShowContent(true)}
      onModalHide={() => setShowContent(false)}
      backdropOpacity={1}
      animationIn='fadeIn'
      animationOut='fadeOut'
      customBackdrop={
        <Pressable
          style={{
            flex: 1,
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0
          }}
          onPress={() => setIsOpen()}>
          <BlurView
            style={{
              flex: 1
            }}
            blurType='dark'
            blurAmount={24}
            reducedTransparencyFallbackColor='black'
          />
        </Pressable>
      }>
      {showContent && (
        <>
          {isCopy ? (
            <View className='justify-center flex-row'>
              <View className='w-[140px] h-[140px] bg-gray-2 border border-gray-2 rounded-[34px] flex-col items-center justify-center'>
                <SuccessIcon width={32} height={32} />
                <Text className='font-inter font-medium text-base text-lm-primary mt-6'>
                  Copied
                </Text>
              </View>
            </View>
          ) : (
            <>
              <TouchableWithoutFeedback className='flex-1 justify-center items-center mx-4'>
                <View
                  className={
                    'flex-row items-start rounded-2xl px-4 py-3 pb-8 bg-gray-2'
                  }>
                  <TouchableOpacity
                    onPress={() => {
                      setIsOpen();
                      handleRedirectToProfileUser(comment.user_id);
                    }}>
                    <UserAvatar
                      category={'GRAY'}
                      className='w-11 h-11'
                      source={{ uri: comment?.user_photo as string }}
                    />
                  </TouchableOpacity>
                  <View className='flex-row items-start relative mr-[40px] '>
                    <View className='flex-1'>
                      <TouchableOpacity
                        activeOpacity={1}
                        className='rounded-2xl pl-3'>
                        <View className='flex-row items-center'>
                          <TouchableOpacity
                            className='flex-row items-center'
                            onPress={() => {
                              setIsOpen();
                              handleRedirectToProfileUser(comment.user_id);
                            }}>
                            <Text className='font-sans font-normal text-sm text-lm-primary'>
                              {comment.nickname}
                            </Text>
                            {comment.user_id === comment?.user_id && (
                              <Text className='font-sans font-normal text-[13px] text-gray-5 mt-[2px] ml-[6px]'>
                                Author
                              </Text>
                            )}
                          </TouchableOpacity>
                        </View>
                        {isReply ? (
                          <>
                            {'reply_text' in comment && comment.reply_text && (
                              <View className='max-w-[95%]'>
                                {comment.reply_text.startsWith('stck/') ? (
                                  <FastImage
                                    className='w-[140px] h-[115px] object-cover mt-3 rounded-2xl'
                                    source={{
                                      uri: comment.reply_text?.split(
                                        'stck/'
                                      )?.[1],
                                      priority: FastImage.priority.normal
                                    }}
                                    resizeMode={FastImage.resizeMode.cover}
                                  />
                                ) : (
                                  <ReplyCommentTagText
                                    item={comment as ReplyCommentItemData}
                                    handleRedirectToProfileUser={
                                      handleRedirectToProfileUser
                                    }
                                    isReels
                                  />
                                )}
                              </View>
                            )}
                          </>
                        ) : (
                          <>
                            {'comment_text' in comment && comment.comment_text && (
                              <View className='max-w-[95%]'>
                                {comment.comment_text.startsWith('stck/') ? (
                                  <FastImage
                                    className='w-[140px] h-[115px] object-cover mt-3 rounded-2xl'
                                    source={{
                                      uri: comment.comment_text?.split(
                                        'stck/'
                                      )?.[1],
                                      priority: FastImage.priority.normal
                                    }}
                                    resizeMode={FastImage.resizeMode.cover}
                                  />
                                ) : (
                                  <CommentTagText
                                    item={comment as CommentsItemData}
                                    handleRedirectToProfileUser={
                                      handleRedirectToProfileUser
                                    }
                                    isReels
                                  />
                                )}
                              </View>
                            )}
                          </>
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
                                onPress={() => handleLikeCommentsToggle()}>
                                <HeartFullIcon />
                              </IconButton>
                            ) : (
                              <IconButton
                                onPress={() => handleLikeCommentsToggle()}>
                                <HeartIcon />
                              </IconButton>
                            )}
                            <Text className='font-sans text-[13px] font-normal text-gray-16 ml-[6px]'>
                              {comment?.likes_count != 0 &&
                                comment?.likes_count}
                            </Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </TouchableWithoutFeedback>
              <TouchableOpacity
                activeOpacity={1}
                className='flex-row justify-end mt-3'
                onPress={() => setIsOpen()}>
                <View className='w-[282px]'>
                  {btns.map((item, index, arr) => (
                    <TouchableOpacity
                      key={index}
                      className={`bg-gray-2 border-b border-gray-2 px-4 py-2 ${
                        index === 0 && 'rounded-t-2xl'
                      } ${index === arr.length - 1 && 'rounded-b-2xl'} ${
                        ownUser?.user_id !== comment.user_id &&
                        index === arr.length - 3 &&
                        !comment?.is_liked &&
                        'mb-2 border-b-transparent'
                      } flex-row items-center`}
                      onPress={item.onPress}>
                      <View className='mr-4'>{item.icon}</View>
                      <Text
                        className={`font-inter font-normal text-base ${
                          item.isRed ? 'text-red-10' : 'text-lm-primary'
                        }`}>
                        {item.text}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </TouchableOpacity>
            </>
          )}
        </>
      )}
    </Modal>
  );
};

export default SelectedComment;
