import React, { useRef } from 'react';
import { View, TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import IconButton from 'components/icon-button';
import { Avatar } from 'components/chat/atoms/avatar';
import HorizontalThreeDotsIcon from 'assets/svgs/horizontal-menu.svg';
import ArrowLeftIcon from 'assets/svgs/backArrowIcon.svg';
import CopyIcon from 'assets/svgs/copy-icon.svg';
import PinIcon from 'assets/svgs/pin-white.svg';
import EditIcon from 'assets/svgs/edit.svg';
import DeleteIcon from 'assets/svgs/deleteAccountIcon.svg';
import ReportIcon from 'assets/svgs/report-icon.svg';
import DoubleCheckDeliveredIcon from 'assets/svgs/double-check-delivered.svg';
import { COLORS } from 'lib/colors';

interface MessagesHeaderProps {
  name: string;
  lastSeen?: string;
  memberCount?: number;
  avatar: string;
  onBack: () => void;
  onAvatarPress?: () => void;
  onMenuPress?: () => void;
  isGroupChat?: boolean;
  isSelectionMode?: boolean;
  selectedCount?: number;
  onSelectAll?: () => void;
  onCancelSelection?: () => void;
  availableActions?: {
    reply?: boolean;
    copy?: boolean;
    pin?: boolean;
    edit?: boolean;
    delete?: boolean;
    report?: boolean;
    'seen-by'?: boolean;
  };
  onActionPress?: (action: 'reply' | 'copy' | 'pin' | 'edit' | 'delete' | 'report' | 'seen-by', position?: { x: number; y: number; width: number }) => void;
  moreButtonRef?: React.RefObject<View | null>;
  canPinMessages?: boolean;
  /** Optional subtitle below name (e.g. "Paid chat"). */
  subtitle?: string;
  /** Optional status bar row: left, center, right (e.g. "Paid options:", "Messages - 44", "Replies - 2"). */
  statusBar?: { left: string; center: string; right: string };
}

export function MessagesHeader({
  name,
  lastSeen,
  memberCount,
  avatar,
  onBack,
  onAvatarPress,
  onMenuPress,
  isGroupChat = false,
  isSelectionMode = false,
  selectedCount = 0,
  onSelectAll,
  onCancelSelection,
  availableActions = {},
  onActionPress,
  moreButtonRef,
  canPinMessages = true,
  subtitle,
  statusBar,
}: MessagesHeaderProps) {
  const avatarName = isGroupChat ? undefined : name;
  const pinButtonRef = useRef<View>(null);
  const seenByButtonRef = useRef<View>(null);

  // const handlePinPress = () => {
  //   if (pinButtonRef.current) {
  //     (pinButtonRef.current as any).measureInWindow((x: number, y: number, width: number, height: number) => {
  //       const centerX = x + width / 2;
  //       const centerY = y + height / 2;
  //       onActionPress?.('pin', { x: centerX, y: centerY, width: width });
  //     });
  //   } else {
  //     onActionPress?.('pin');
  //   }
  // };

  // const handleSeenByPress = () => {
  //   if (seenByButtonRef.current) {
  //     (seenByButtonRef.current as any).measureInWindow((x: number, y: number, width: number, height: number) => {
  //       const centerX = x + width / 2;
  //       const centerY = y + height / 2;
  //       onActionPress?.('seen-by', { x: centerX, y: centerY, width: width });
  //     });
  //   } else {
  //     onActionPress?.('seen-by');
  //   }
  // };

  if (isSelectionMode) {
    return (
      <View
        style={{
          backgroundColor: COLORS.bottomSheetBg,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.brdrPrimaryDm,
        }}>
        <View className='flex-row items-center justify-between px-4 py-3'>
          <TouchableOpacity onPress={onSelectAll} activeOpacity={0.7}>
            <TextPrimary className='text-base font-inter font-regular text-white'>
              Select All
            </TextPrimary>
          </TouchableOpacity>
          <View>
            <TextPrimary className='text-base font-inter font-regular text-white'>
              {selectedCount} selected
            </TextPrimary>
          </View>
          <TouchableOpacity onPress={onCancelSelection} activeOpacity={0.7}>
            <TextPrimary className='text-base font-inter font-regular text-white'>
              Cancel
            </TextPrimary>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View
      style={{
        backgroundColor: COLORS.bottomSheetBg,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.brdrPrimaryDm,
      }}>
      <View className='flex-row items-center px-4 py-3'>
        <View className='flex-row items-center flex-1'>
          <IconButton onPress={onBack}>
            <ArrowLeftIcon color='white' width={22} height={22} />
          </IconButton>
          <TouchableOpacity
            onPress={onAvatarPress}
            className='ml-5 flex-row items-center'>
            <Avatar uri={avatar} size={36} name={avatarName} isGroup={isGroupChat} />
            <View className='px-3' style={{ width: '80%' }} >
              <TextPrimary numberOfLines={1} className='text-base font-inter font-semibold text-white'>
                {name}
              </TextPrimary>
              {subtitle ? (
                <TextSecondary style={{ fontSize: 12 }} className='font-inter font-regular text-txt-dm-secondary'>
                  {subtitle}
                </TextSecondary>
              ) : memberCount !== undefined ? (
                <TextSecondary style={{ fontSize: 12 }} className='font-inter font-regular  text-txt-dm-secondary'>
                  {memberCount} {memberCount === 1 ? 'member' : 'members'}
                </TextSecondary>
              ) : lastSeen ? (
                <TextSecondary numberOfLines={1} style={{ fontSize: 12 }} className='font-inter font-regular  text-txt-dm-secondary'>
                  {lastSeen}
                </TextSecondary>
              ) : null}
            </View>
          </TouchableOpacity>
        </View>

        {onMenuPress && (
          <View ref={moreButtonRef} collapsable={false}>
            <IconButton onPress={onMenuPress}>
              <HorizontalThreeDotsIcon color='white' width={24} height={24} />
            </IconButton>
          </View>
        )}
      </View>
      {statusBar && (
        <View className='flex-row items-center justify-between py-2  px-5 pb-2' style={{ borderTopWidth: 1, borderTopColor: COLORS.brdrPrimaryDm, marginTop: 4 }}>
          <TextSecondary style={{ fontSize: 13, color: '#FFFFFFCC' }} className='font-inter font-regular'>
            {statusBar.left}
          </TextSecondary>
          <View style={{ flexDirection: 'row' ,gap:20,alignItems:'center'}}>

            <TextSecondary style={{ fontSize: 13, color: '#FFFFFFCC' }} className='font-inter font-regular'>
              {statusBar.center}
            </TextSecondary>

            <View style={{ width: 1, height: 17, backgroundColor: '#33304A' }} />

            <TextSecondary style={{ fontSize: 13, color: '#FFFFFFCC' }} className='font-inter font-regular'>
              {statusBar.right}
            </TextSecondary>
          </View>
        </View>
      )}
    </View>
  );
}

