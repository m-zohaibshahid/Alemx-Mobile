import { useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { MenuSheetButtonProps } from 'components/menu-sheet-button';
import { PopoverMenuItem } from 'components/popover-menu-modal';
import { PostData } from 'types/services/posts';
import PinIcon from 'assets/svgs/pin.svg';
import UnPinIcon from 'assets/svgs/unpin.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import EditIcon from 'assets/svgs/edit.svg';
import SaveIcon from 'assets/svgs/saved.svg';
import SaveFullIcon from 'assets/svgs/saved-full.svg';
import FollowIcon from 'assets/svgs/follow.svg';
import FlagIcon from 'assets/svgs/ReportIcon.svg';
import CLockIcon from 'assets/svgs/clock-sec.svg';
import FullScreenIcon from 'assets/svgs/full-screen.svg';
import BookmarkIcon from 'assets/svgs/bookmark.svg';
import NotificationIcon from 'assets/svgs/notification.svg';
import CopyClipBoardIcon from 'assets/svgs/copyClipboardIcon.svg';
import CopyIcon from 'assets/svgs/copyLinkIcon.svg';
import HideIcon from 'assets/svgs/hideAuthorIcon.svg';
import ThumbsDownIcon from 'assets/svgs/notInterstedIcon.svg';
import SettingsIcon from 'assets/svgs/settingIcon.svg';
import ArchiveIcon from 'assets/svgs/archive.svg';
import CommentsIcon from 'assets/svgs/turnOffCommentsIcon.svg';
import StatisticsIcon from 'assets/svgs/statisticIcon.svg';

interface UseMenuConfigProps {
  item: PostData;
  user: any;
  isSave: boolean;
  isFeed: boolean;
  isFull: boolean;
  isPublic: boolean;
  isPinned: boolean;
  isArchived: boolean;
  allowCommentsState: boolean;
  isNotificationOn: boolean;
  isOwnPost: boolean;
  isArchive?: boolean;
  handlers: {
    handleMenuClose: () => void;
    handleSaveOrUnSavePost: () => void;
    handleClickDeletePost: () => void;
    handlePinPost: () => void;
    handleOpenWhoLikesSheet: () => void;
    handleRedirectToViewPost: () => void;
    handleOpenReportSheet: () => void;
    handleFollow: () => void;
    handlePinPostFromPopover: () => void;
    handleArchivePost: () => void;
    handleCopyLink: () => void;
    handleToggleComments: () => void;
    handleOpenStatistics: () => void;
    handleOpenPostSettings: () => void;
    handleDeletePostFromPopover: () => void;
    handleToggleBookmark: () => void;
    handleToggleNotification: () => void;
    handleClickHideAuthor: () => void;
    handleNotInterested: () => void;
    handleReportPost: () => void;
    handlePopoverMenuClose: () => void;
  };
}

export const useMenuConfig = ({
  item,
  user,
  isSave,
  isFeed,
  isFull,
  isPublic,
  isPinned,
  isArchived,
  allowCommentsState,
  isNotificationOn,
  isOwnPost,
  isArchive,
  handlers
}: UseMenuConfigProps) => {
  const navigation = useNavigation();

  const postBtns = useMemo<MenuSheetButtonProps[]>(() => {
    if (isSave) {
      return [
        {
          icon: <TrashIcon color='rgba(113, 113, 113, 1)' />,
          text: 'Remove post',
          onPress: () => handlers.handleSaveOrUnSavePost()
        }
      ];
    } else if (isFeed) {
      if (user?.nickname === item?.profile_data?.nickname) {
        if (isFull) {
          return [
            {
              icon: <EditIcon color='rgba(113, 113, 113, 1)' width={24} />,
              text: 'Edit',
              onPress: () => {
                handlers.handleMenuClose();
                navigation.navigate('EditPost', { postId: item.id });
              }
            },
            {
              icon: isPinned ? <UnPinIcon /> : <PinIcon color='rgba(113, 113, 113, 1)' />,
              text: isPinned ? 'Unpin post' : 'Pin post',
              onPress: () => handlers.handlePinPost()
            },
            {
              icon: <TrashIcon color='rgba(113, 113, 113, 1)' width={22} height={22} />,
              text: 'Remove',
              onPress: () => handlers.handleClickDeletePost()
            },
            {
              icon: item?.is_saved ? <SaveFullIcon /> : <SaveIcon />,
              text: item?.is_saved ? 'Unsave post' : 'Save post',
              onPress: () => handlers.handleSaveOrUnSavePost()
            },
            {
              icon: <CLockIcon color='#717171' />,
              text: 'Likes',
              onPress: () => {
                handlers.handleOpenWhoLikesSheet();
                handlers.handleMenuClose();
              }
            }
          ];
        } else {
          return [
            {
              icon: item?.is_saved ? <SaveFullIcon /> : <SaveIcon />,
              text: item?.is_saved ? 'Unsave post' : 'Save post',
              onPress: () => handlers.handleSaveOrUnSavePost()
            },
            {
              icon: <CLockIcon color='#717171' />,
              text: 'Likes',
              onPress: () => {
                handlers.handleOpenWhoLikesSheet();
                handlers.handleMenuClose();
              }
            },
            {
              icon: <FullScreenIcon color='#717171' />,
              text: 'Open in full screen',
              onPress: () => {
                handlers.handleRedirectToViewPost();
                handlers.handleMenuClose();
              }
            }
          ];
        }
      } else if (!isFull && isFeed) {
        return [
          {
            icon: <FlagIcon />,
            text: 'Report',
            onPress: () => handlers.handleOpenReportSheet()
          },
          {
            icon: <FollowIcon color='rgba(113, 113, 113, 1)' />,
            text: item?.profile_data?.is_followed ? 'Unfollow' : 'Follow',
            onPress: () => handlers.handleFollow()
          },
          {
            icon: item?.is_saved ? <SaveFullIcon /> : <SaveIcon />,
            text: item?.is_saved ? 'Unsave post' : 'Save post',
            onPress: () => handlers.handleSaveOrUnSavePost()
          },
          {
            icon: <CLockIcon color='#717171' />,
            text: 'Likes',
            onPress: () => {
              handlers.handleOpenWhoLikesSheet();
              handlers.handleMenuClose();
            }
          },
          {
            icon: <FullScreenIcon color='#717171' />,
            text: 'Open in full screen',
            onPress: () => {
              handlers.handleRedirectToViewPost();
              handlers.handleMenuClose();
            }
          }
        ];
      } else {
        return [
          {
            icon: <FlagIcon />,
            text: 'Report',
            onPress: () => handlers.handleOpenReportSheet()
          },
          {
            icon: <FollowIcon color='rgba(113, 113, 113, 1)' />,
            text: item?.profile_data?.is_followed ? 'Unfollow' : 'Follow',
            onPress: () => handlers.handleFollow()
          },
          {
            icon: item?.is_saved ? <SaveFullIcon /> : <SaveIcon />,
            text: item?.is_saved ? 'Unsave post' : 'Save post',
            onPress: () => handlers.handleSaveOrUnSavePost()
          },
          {
            icon: <CLockIcon color='#717171' />,
            text: 'Likes',
            onPress: () => {
              handlers.handleOpenWhoLikesSheet();
              handlers.handleMenuClose();
            }
          }
        ];
      }
    } else if (isPublic) {
      return [
        {
          icon: item?.is_saved ? <SaveFullIcon /> : <SaveIcon />,
          text: item?.is_saved ? 'Unsave post' : 'Save post',
          onPress: () => handlers.handleSaveOrUnSavePost()
        },
        {
          icon: <CLockIcon color='#717171' />,
          text: 'Likes',
          onPress: () => {
            handlers.handleOpenWhoLikesSheet();
            handlers.handleMenuClose();
          }
        },
        {
          icon: <FlagIcon />,
          text: 'Report',
          onPress: () => handlers.handleOpenReportSheet()
        },
        {
          icon: <FullScreenIcon color='#717171' />,
          text: 'Open in full screen',
          onPress: () => {
            handlers.handleRedirectToViewPost();
            handlers.handleMenuClose();
          }
        }
      ];
    } else {
      if (user?.nickname === item?.profile_data?.nickname) {
        return [
          {
            icon: <EditIcon color='rgba(113, 113, 113, 1)' width={24} />,
            text: 'Edit',
            onPress: () => {
              handlers.handleMenuClose();
              navigation.navigate('EditPost', { postId: item.id });
            }
          },
          {
            icon: isPinned ? <UnPinIcon /> : <PinIcon color='rgba(113, 113, 113, 1)' />,
            text: isPinned ? 'Unpin post' : 'Pin post',
            onPress: () => handlers.handlePinPost()
          },
          {
            icon: <TrashIcon color='rgba(113, 113, 113, 1)' width={22} height={22} />,
            text: 'Remove',
            onPress: () => handlers.handleClickDeletePost()
          },
          {
            icon: item?.is_saved ? <SaveFullIcon /> : <SaveIcon />,
            text: item?.is_saved ? 'Unsave post' : 'Save post',
            onPress: () => handlers.handleSaveOrUnSavePost()
          },
          {
            icon: <CLockIcon color='#717171' />,
            text: 'Likes',
            onPress: () => {
              handlers.handleOpenWhoLikesSheet();
              handlers.handleMenuClose();
            }
          },
          {
            icon: <FullScreenIcon color='#717171' />,
            text: 'Open in full screen',
            onPress: () => {
              handlers.handleRedirectToViewPost();
              handlers.handleMenuClose();
            }
          }
        ];
      } else {
        return [
          {
            icon: <TrashIcon color='rgba(113, 113, 113, 1)' width={22} height={22} />,
            text: 'Remove',
            onPress: () => handlers.handleClickDeletePost()
          },
          {
            icon: <SaveIcon />,
            text: 'Save post',
            onPress: () => handlers.handleSaveOrUnSavePost()
          },
          {
            icon: <FlagIcon />,
            text: 'Report',
            onPress: () => handlers.handleOpenReportSheet()
          },
          {
            icon: <CLockIcon color='#717171' />,
            text: 'Likes',
            onPress: () => {
              handlers.handleOpenWhoLikesSheet();
              handlers.handleMenuClose();
            }
          },
          {
            icon: <FullScreenIcon color='#717171' />,
            text: 'Open in full screen',
            onPress: () => {
              handlers.handleRedirectToViewPost();
              handlers.handleMenuClose();
            }
          }
        ];
      }
    }
  }, [isSave, isFeed, isFull, isPublic, user?.nickname, item, isPinned, handlers, navigation]);

  const popoverMenuItems: PopoverMenuItem[] = useMemo(() => isOwnPost ? [
    {
      icon: isPinned ? <UnPinIcon /> : <PinIcon color='rgba(255, 255, 255, 1)' />,
      text: isPinned ? 'Unpin post' : 'Pin post',
      textColor: '#FFFFFF',
      onPress: handlers.handlePinPostFromPopover
    },
    {
      icon: <EditIcon color='rgba(255, 255, 255, 1)' width={24} />,
      text: 'Edit',
      textColor: '#FFFFFF',
      onPress: () => {
        handlers.handlePopoverMenuClose();
        navigation.navigate('EditPost', { postId: item.id });
      }
    },
    {
      icon: <ArchiveIcon color='rgba(255, 255, 255, 1)' />,
      text: isArchived ? 'remove to archive' : 'Add to archive',
      textColor: '#FFFFFF',
      onPress: handlers.handleArchivePost
    },
    {
      icon: <CopyIcon color='rgba(255, 255, 255, 1)' />,
      text: 'Copy link',
      textColor: '#FFFFFF',
      onPress: handlers.handleCopyLink
    },
    {
      icon: <CommentsIcon color='rgba(255, 255, 255, 1)' />,
      text: allowCommentsState ? 'Turn off comments' : 'Turn on comments',
      textColor: '#FFFFFF',
      onPress: handlers.handleToggleComments
    },
    {
      icon: <StatisticsIcon color='rgba(255, 255, 255, 1)' />,
      text: 'Statistics',
      textColor: '#FFFFFF',
      onPress: handlers.handleOpenStatistics
    },
    {
      icon: <SettingsIcon color='rgba(255, 255, 255, 1)' />,
      text: 'Settings',
      textColor: '#FFFFFF',
      onPress: handlers.handleOpenPostSettings
    },
    {
      icon: <TrashIcon color='#FF8000' width={22} height={22} />,
      text: 'Delete',
      textColor: '#FF8000',
      onPress: handlers.handleDeletePostFromPopover
    }
  ] : [
    {
      icon: <BookmarkIcon color='rgba(255, 255, 255, 1)' />,
      text: item?.is_saved ? 'Remove from bookmarks' : 'Add to bookmarks',
      textColor: '#FFFFFF',
      onPress: handlers.handleToggleBookmark
    },
    {
      icon: <NotificationIcon color='rgba(113, 113, 113, 1)' />,
      text: isNotificationOn ? 'Turn off notification' : 'Turn on notification',
      textColor: '#FFFFFF',
      onPress: handlers.handleToggleNotification
    },
    {
      icon: <CopyClipBoardIcon color='rgba(255, 255, 255, 1)' />,
      text: 'Copy',
      textColor: '#FFFFFF',
      onPress: handlers.handleCopyLink
    },
    {
      icon: <HideIcon color='rgba(255, 255, 255, 1)' />,
      text: 'Hide author\'s posts',
      textColor: '#FFFFFF',
      onPress: handlers.handleClickHideAuthor
    },
    {
      icon: <ThumbsDownIcon color='rgba(255, 255, 255, 1)' />,
      text: 'I\'m not interested',
      textColor: '#FFFFFF',
      onPress: handlers.handleNotInterested
    },
    // {
    //   icon: <SettingsIcon color='rgba(255, 255, 255, 1)' />,
    //   text: 'Settings',
    //   textColor: '#FFFFFF',
    //   onPress: handlers.handleOpenPostSettings
    // },
    {
      icon: <FlagIcon color='#FF8000' />,
      text: 'Report',
      textColor: '#FF8000',
      onPress: handlers.handleReportPost,
      showIndicator: false
    }
  ], [isOwnPost, isPinned, allowCommentsState, item?.is_saved, item.id, isArchived, isNotificationOn, navigation, handlers]);

  const archivePopoverMenuItems: PopoverMenuItem[] = useMemo(() => [
    {
      icon: <SettingsIcon color='rgba(255, 255, 255, 1)' />,
      text: 'Settings',
      textColor: '#FFFFFF',
      onPress: handlers.handleOpenPostSettings
    },
    {
      icon: <TrashIcon color='#FF8000' width={22} height={22} />,
      text: 'Delete from archive',
      textColor: '#FF8000',
      onPress: handlers.handleArchivePost
    }
  ], [handlers]);

  return {
    postBtns,
    popoverMenuItems: isArchive ? archivePopoverMenuItems : popoverMenuItems
  };
};
