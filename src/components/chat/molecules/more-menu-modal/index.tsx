import React, { useMemo } from 'react';
import {
  Modal,
  Pressable,
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { COLORS } from 'lib/colors';
import CallIcon from 'assets/svgs/call-icon.svg';
import VideoCallIcon from 'assets/svgs/stepper/video-call.svg';
import SearchIcon from 'assets/svgs/search.svg';
import LockIcon from 'assets/svgs/secretChat-icon.svg';
import ReportIcon from 'assets/svgs/report-icon.svg';
import ShareIcon from 'assets/svgs/forward.svg';
import TimerIcon from 'assets/svgs/timer-icon.svg';
import HistoryIcon from 'assets/svgs/history-icon.svg';
import LeaveIcon from 'assets/svgs/leave-icon.svg';
import DeleteGroupIcon from 'assets/svgs/deleteAccountIcon.svg';
import BellIcon from 'assets/svgs/bell_icon.svg';
import ProfileIcon from 'assets/svgs/profile-icon.svg';
import GalleryIcon from 'assets/svgs/gallery.svg';
import MessagesIcon from 'assets/svgs/stepper/messages.svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const MENU_WIDTH = 240;
const MENU_ITEM_HEIGHT = 56;

/** 'messages' = full menu (calls, mute, profile, delete group). 'profile' = profile-screen only (no call/mute/profile/delete-group). */
export type MoreMenuVariant = 'messages' | 'profile';

export interface MoreMenuModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (action: string) => void;
  position: { x: number; y: number } | null;
  isGroupChat: boolean;
  isOwnerOrAdmin?: boolean;
  autoDeleteSubtitle?: string;
  mediaVisibilitySubtitle?: string;
  /** When 'profile', hides message-screen-only items: for direct = no audio/video call, profile, mute; for group = no group call, mute, delete group */
  variant?: MoreMenuVariant;
  /** When true, prepend "Request Reply" with price (paid chat). */
  isPaidChat?: boolean;
  /** Price to show for Request Reply (e.g. 20). Rendered as "20$". */
  requestReplyPrice?: number;
}

export function MoreMenuModal({
  visible,
  onClose,
  onSelect,
  position,
  isGroupChat,
  isOwnerOrAdmin = false,
  autoDeleteSubtitle,
  mediaVisibilitySubtitle,
  variant = 'messages',
  isPaidChat = false,
  requestReplyPrice,
}: MoreMenuModalProps) {
  const insets = useSafeAreaInsets();
  const isProfileVariant = variant === 'profile';

  const menuItems = useMemo(() => {
    const requestReplyItem =
      isPaidChat && requestReplyPrice != null
        ? [{ key: 'request-reply', label: 'Request Reply', Icon: MessagesIcon, color: COLORS.white as const, priceLabel: `${requestReplyPrice}$` }]
        : [];

    if (isGroupChat) {
      const groupItems = [
        ...(!isProfileVariant ? [
          { key: 'share', label: 'Share', Icon: ShareIcon, color: COLORS.white },
          { key: 'group-call', label: 'Group Call', Icon: CallIcon, color: COLORS.white, disabled: true },
          { key: 'mute', label: 'Mute', Icon: BellIcon, color: COLORS.white },
        ] : []),
        { key: 'search', label: 'Search', Icon: SearchIcon, color: COLORS.white },
        { key: 'auto-delete', label: 'auto-delete', Icon: TimerIcon, color: COLORS.white },
        { key: 'media-visibility', label: 'Media visibility', Icon: GalleryIcon, color: COLORS.white },
        // { key: 'report', label: 'Report', Icon: ReportIcon, color: '#FF8000' },

        { key: 'clear-messages', label: 'Clear Messages', Icon: HistoryIcon, color: COLORS.white },
        { key: 'leave-group', label: 'Leave Group', Icon: LeaveIcon, color: COLORS.white },
        ...(!isProfileVariant && isOwnerOrAdmin ? [{ key: 'delete-group', label: 'Delete Group', Icon: DeleteGroupIcon, color: '#FF8000' as const, disabled: false as boolean }] : []),
      ];
      return [...requestReplyItem, ...groupItems];
    }
    return [
      ...requestReplyItem,
      ...(!isProfileVariant ? [
        { key: 'audio-call', label: 'Audio Call', Icon: CallIcon, color: COLORS.white, disabled: true },
        { key: 'video-call', label: 'Video Call', Icon: VideoCallIcon, color: COLORS.white, disabled: true },
        { key: 'profile', label: 'Profile', Icon: ProfileIcon, color: COLORS.white },
        { key: 'mute', label: 'Mute', Icon: BellIcon, color: COLORS.white },
      ] : []),
      { key: 'search', label: 'Search', Icon: SearchIcon, color: COLORS.white },
      { key: 'media-visibility', label: 'Media visibility', Icon: GalleryIcon, color: COLORS.white },
      // { key: 'secret-chat', label: 'Start secret chat', Icon: LockIcon, color: COLORS.white },
      { key: 'auto-delete', label: 'auto-delete', Icon: TimerIcon, color: COLORS.white },
      { key: 'clear-messages', label: 'Clear Messages', Icon: HistoryIcon, color: COLORS.white },
      // { key: 'report', label: 'Report', Icon: ReportIcon, color: '#FF8000' },
    ];
  }, [isGroupChat, isOwnerOrAdmin, isProfileVariant, isPaidChat, requestReplyPrice]);

  const menuHeight = (menuItems.length * MENU_ITEM_HEIGHT) + (menuItems.length - 1) * 1;

  const menuDimensions = useMemo(() => {
    if (!position) return null;
    const menuLeft = SCREEN_WIDTH - MENU_WIDTH - 16;
    let menuTop = position.y + 8;

    const bottomSpace = SCREEN_HEIGHT - menuTop;
    if (bottomSpace < menuHeight) {
      menuTop = position.y - menuHeight - 8;
    }

    const minTop = insets.top + 8;
    if (menuTop < minTop) {
      menuTop = minTop;
    }

    return { menuLeft, menuTop, menuWidth: MENU_WIDTH };
  }, [position, menuHeight, insets.top]);

  if (!visible || !position || !menuDimensions) {
    return null;
  }

  const handleSelect = (action: string) => {
    onSelect(action);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.moreMenuContainer,
            {
              left: menuDimensions.menuLeft,
              top: menuDimensions.menuTop,
              width: menuDimensions.menuWidth,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.moreMenuOptionsGroup}>
            {menuItems.map((item, index) => {
              const IconComponent = item.Icon;
              const isLast = index === menuItems.length - 1;
              const isDisabled = (item as { disabled?: boolean }).disabled ?? false;

              return (
                <React.Fragment key={item.key}>
                  <TouchableOpacity
                    style={[
                      styles.moreMenuOption,
                      index === 0 && styles.moreMenuOptionFirst,
                      isLast && styles.moreMenuOptionLast,
                      isDisabled && styles.moreMenuOptionDisabled,
                    ]}
                    onPress={() => !isDisabled && handleSelect(item.key)}
                    activeOpacity={isDisabled ? 1 : 0.7}
                    disabled={isDisabled}
                  >
                    <View style={styles.moreMenuOptionContent}>
                      <IconComponent width={20} height={40} color={isDisabled ? '#FFFFFF66' : item.color} />
                      <View style={styles.moreMenuOptionTextWrap}>
                        <TextPrimary
                          className="text-base font-medium ml-3"
                          style={{ color: isDisabled ? '#FFFFFF66' : item.color }}
                        >
                          {item.key === 'auto-delete'
                            ? (autoDeleteSubtitle ? 'Adjust' : 'Enable') + ' ' + item.label
                            : item.label}
                        </TextPrimary>
                        {item.key === 'auto-delete' && autoDeleteSubtitle ? (
                          <TextSecondary
                            className="text-sm ml-3 mt-0.5"
                            style={{ color: '#aaabb1' }}
                          >
                            {autoDeleteSubtitle}
                          </TextSecondary>
                        ) : null}
                        {item.key === 'media-visibility' && mediaVisibilitySubtitle ? (
                          <TextSecondary
                            className="text-sm ml-3 mt-0.5"
                            style={{ color: '#aaabb1' }}
                          >
                            {mediaVisibilitySubtitle}
                          </TextSecondary>
                        ) : null}
                      </View>
                      {(item as { priceLabel?: string }).priceLabel ? (
                        <TextPrimary className="text-base font-medium" style={{ color: item.color }}>
                          {(item as { priceLabel: string }).priceLabel}
                        </TextPrimary>
                      ) : null}
                    </View>
                  </TouchableOpacity>
                  {!isLast && <View style={styles.moreMenuDivider} />}
                </React.Fragment>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  moreMenuContainer: {
    position: 'absolute',
    zIndex: 1000,
  },
  moreMenuOptionsGroup: {
    backgroundColor: '#2F3142E5',
    borderRadius: 12,
    overflow: 'hidden',
  },
  moreMenuOption: {
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#2F3142E5',
  },
  moreMenuOptionDisabled: {
    opacity: 0.5,
  },
  moreMenuOptionFirst: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  moreMenuOptionLast: {
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  moreMenuOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moreMenuOptionTextWrap: {
    flex: 1,
    marginLeft: 0,
  },
  moreMenuDivider: {
    height: 1,
    backgroundColor: '#FFFFFF1A',
  },
});
