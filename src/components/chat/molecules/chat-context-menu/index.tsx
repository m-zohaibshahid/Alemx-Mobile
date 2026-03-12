import React, { useState } from 'react';
import { View, TouchableOpacity, Modal, StyleSheet, Pressable, Dimensions } from 'react-native';
import { BlurView } from '@react-native-community/blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import ArrowLeftIcon from 'assets/svgs/arrow-left.svg';
import MarkAsReadIcon from 'assets/svgs/read_chat.svg';
import MarkAsUnreadIcon from 'assets/svgs/mark-as-unread.svg';
import PinIcon from 'assets/svgs/unpin.svg';
import MuteIcon from 'assets/svgs/mute_chat.svg';
import UnmuteIcon from 'assets/svgs/unmute-chat.svg';
import DeleteIcon from 'assets/svgs/deleteAccountIcon.svg';
import SelectIcon from 'assets/svgs/checked-outline.svg';
import { COLORS } from 'lib/colors';
import { CustomDateTimePicker } from 'components/chat/molecules/custom-datetime-picker';

export const MUTE_DURATION_OPTIONS = [
  { label: 'For 1 hour', value: '1hour' },
  { label: 'For 8 hours', value: '8hours' },
  { label: 'For 1 day', value: '1day' },
  { label: 'For 3 days', value: '3days' },
  // { label: 'Custom time', value: 'custom' },
  { label: 'Forever', value: 'forever' }
];

interface ChatContextMenuProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (action: 'select' | 'mark-read' | 'mark-unread' | 'pin' | 'unpin' | 'mute' | 'unmute' | 'delete' | string) => void;
  isPinned?: boolean;
  isMuted?: boolean;
  hasUnread?: boolean;
  isGroup?: boolean;
  deleteText?: string; // Custom text for delete option (e.g., "Delete" or "Leave Group")
  position?: { x: number; y: number; width: number };
  /** When provided, modal shows blur + centered layout (preview in center, menu below). */
  chatItemPreview?: React.ReactNode;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export function ChatContextMenu({
  visible,
  onClose,
  onSelect,
  isPinned = false,
  isMuted = false,
  hasUnread = false,
  isGroup = false,
  deleteText = 'Delete',
  position,
  chatItemPreview,
}: ChatContextMenuProps) {
  const insets = useSafeAreaInsets();
  const [showMuteOptions, setShowMuteOptions] = useState(false);
  const [isDateTimePickerVisible, setIsDateTimePickerVisible] = useState(false);

  const handleSelect = (action: 'select' | 'mark-read' | 'mark-unread' | 'pin' | 'unpin' | 'mute' | 'unmute' | 'delete') => {
    if (action === 'mute') {
      setShowMuteOptions(true);
      return;
    }
    onSelect(action);
    onClose();
  };

  const handleMuteOptionSelect = (value: string) => {
    if (value === 'custom') {
      setIsDateTimePickerVisible(true);
      return;
    }
    onSelect(value);
    onClose();
  };

  const handleDateTimeConfirm = (date: Date) => {
    onSelect(date.toISOString());
    setIsDateTimePickerVisible(false);
    onClose();
  };

  const handleBack = () => {
    setShowMuteOptions(false);
  };

  React.useEffect(() => {
    if (!visible) {
      setShowMuteOptions(false);
      setIsDateTimePickerVisible(false);
    }
  }, [visible]);

  const menuWidth = 200;
  const chatItemHeight = 80;
  const spacing = 8;
  const bottomTabBarHeight = 60 + insets.bottom;
  
  const getMenuHeight = () => {
    if (showMuteOptions) {
      return (7 * 56) + (6 * 1);
    }
    let optionCount = 4;
    if (hasUnread) optionCount += 1;
    const dividerCount = optionCount - 1;
    return (optionCount * 56) + (dividerCount * 1);
  };
  
  const menuHeight = getMenuHeight();

  const menuDimensions = React.useMemo(() => {
    if (!position) {
      return { menuLeft: SCREEN_WIDTH - menuWidth - 16, menuTop: 0, menuWidth };
    }

    const menuLeft = SCREEN_WIDTH - menuWidth - 16;
    
    const availableScreenHeight = SCREEN_HEIGHT - bottomTabBarHeight;
    const chatItemBottom = position.y + chatItemHeight;
    const spaceBelow = availableScreenHeight - chatItemBottom;
    const spaceAbove = position.y - insets.top;
    
    let menuTop: number;
    const requiredSpace = menuHeight + spacing;
    const minSpacing = 4;
    
    if (spaceBelow >= requiredSpace) {
      menuTop = chatItemBottom + spacing;
    }
    else if (spaceAbove >= requiredSpace) {
      menuTop = position.y - menuHeight - spacing;
    }
    else {
      const canFitBelow = Math.max(0, spaceBelow - minSpacing);
      const canFitAbove = Math.max(0, spaceAbove - minSpacing);
      
      if (canFitBelow > canFitAbove && canFitBelow > 0) {
        menuTop = Math.min(chatItemBottom + minSpacing, availableScreenHeight - menuHeight - 8);
      } else if (canFitAbove > 0) {
        menuTop = Math.max(position.y - menuHeight - minSpacing, insets.top + 8);
      } else {
        const centerY = (position.y + chatItemBottom) / 2;
        menuTop = centerY - (menuHeight / 2);
      }
    }
    
    const minTop = insets.top + 8;
    const maxTop = availableScreenHeight - menuHeight - 8;
    menuTop = Math.max(minTop, Math.min(menuTop, maxTop));
    
    return { menuLeft, menuTop, menuWidth };
  }, [position, menuHeight, chatItemHeight, spacing, showMuteOptions, hasUnread, insets.top, insets.bottom, bottomTabBarHeight]);

  if (!visible) return null;
  if (!chatItemPreview && !position) return null;

  const renderMenuOptions = () => (
    <View style={styles.optionsGroup}>
            {showMuteOptions ? (
              <>
                {/* Back button */}
                <TouchableOpacity
                  style={[styles.option, styles.optionFirst]}
                  onPress={handleBack}
                  activeOpacity={0.7}>
                  <View style={styles.optionContent}>
                    <ArrowLeftIcon color='white' width={20} height={20} />
                    <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                      Back
                    </TextPrimary>
                  </View>
                </TouchableOpacity>

                {/* Mute Duration Options */}
                {MUTE_DURATION_OPTIONS.map((option, index) => (
                  <React.Fragment key={option.value}>
                    <View style={styles.divider} />
                    <TouchableOpacity
                      style={index === MUTE_DURATION_OPTIONS.length - 1 ? [styles.option, styles.optionLast] : styles.option}
                      onPress={() => handleMuteOptionSelect(option.value)}
                      activeOpacity={0.7}>
                      <TextPrimary className='text-base text-white font-regular px-4'>
                        {option.label}
                      </TextPrimary>
                    </TouchableOpacity>
                  </React.Fragment>
                ))}
              </>
            ) : (
              <>
                {/* Mark as read/unread - conditional based on hasUnread and isGroup */}
                {isGroup ? (
                    <TouchableOpacity
                      style={[styles.option, styles.optionFirst]}
                      onPress={() => handleSelect(hasUnread ? 'mark-read' : 'mark-unread')}
                      activeOpacity={0.7}>
                      <View style={styles.optionContent}>
                        {hasUnread ? (
                          <MarkAsReadIcon width={20} height={40} />
                        ) : (
                          <MarkAsUnreadIcon width={20} height={20} />
                        )}
                        <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                          {hasUnread ? 'Mark as read' : 'Mark as unread'}
                        </TextPrimary>
                      </View>
                    </TouchableOpacity>
                ) : (
                  hasUnread && 
                  <TouchableOpacity
                    style={[styles.option, styles.optionFirst]}
                    onPress={() => handleSelect('mark-read')}
                    activeOpacity={0.7}>
                    <View style={styles.optionContent}>
                      <MarkAsReadIcon width={20} height={40} />
                      <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                        Mark as read
                      </TextPrimary>
                    </View>
                  </TouchableOpacity>
                )}

                <View style={styles.divider} />

                {/* Select - always shown */}
                <TouchableOpacity
                  style={styles.option}
                  onPress={() => handleSelect('select')}
                  activeOpacity={0.7}>
                  <View style={styles.optionContent}>
                    <SelectIcon width={20} height={40} color="white" />
                    <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                      Select
                    </TextPrimary>
                  </View>
                </TouchableOpacity>

                <View style={styles.divider} />

                {/* Pin/Unpin - conditional based on isPinned */}
                <TouchableOpacity
                  style={styles.option}
                  onPress={() => handleSelect(isPinned ? 'unpin' : 'pin')}
                  activeOpacity={0.7}>
                  <View style={styles.optionContent}>
                    {isPinned ? (
                      <PinIcon width={20} height={20} />
                    ) : (
                      <PinIcon color='white' width={20} height={20} />
                    )}
                    <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                      {isPinned ? 'Unpin' : 'Pin'}
                    </TextPrimary>
                  </View>
                </TouchableOpacity>

                <View style={styles.divider} />

                {/* Mute/Unmute - always shown, toggle based on isMuted */}
                <TouchableOpacity
                  style={styles.option}
                  onPress={() => handleSelect(isMuted ? 'unmute' : 'mute')}
                  activeOpacity={0.7}>
                  <View style={styles.optionContent}>
                    {isMuted ? (
                      <UnmuteIcon width={20} height={20} />
                    ) : (
                      <MuteIcon color='white' width={20} height={20} />
                    )}
                    <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                      {isMuted ? 'Unmute' : 'Mute'}
                    </TextPrimary>
                  </View>
                </TouchableOpacity>

                <View style={styles.divider} />

                {/* Delete/Leave Group - always shown with orange color */}
                <TouchableOpacity
                  style={[styles.option, styles.optionLast]}
                  onPress={() => handleSelect('delete')}
                  activeOpacity={0.7}>
                  <View style={styles.optionContent}>
                    <DeleteIcon width={20} height={20} />
                    <TextPrimary
                      className='text-base font-regular ml-3 flex-1'
                      style={{ color: '#FF8000' }}>
                      {deleteText}
                    </TextPrimary>
                  </View>
                </TouchableOpacity>
              </>
            )}
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <BlurView
          style={StyleSheet.absoluteFill}
          blurType="dark"
          blurAmount={20}
          reducedTransparencyFallbackColor="rgba(0,0,0,0.75)"
        />
        {chatItemPreview ? (
          <Pressable
            style={styles.centeredContainer}
            onPress={onClose}
          >
            <Pressable
              style={styles.centeredColumn}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.centeredMenuWrapper}>{renderMenuOptions()}</View>
              <View style={styles.previewSlot}>{chatItemPreview}</View>
            </Pressable>
          </Pressable>
        ) : (
          <Pressable
            style={[
              styles.menuContainer,
              {
                left: menuDimensions.menuLeft,
                top: menuDimensions.menuTop,
              },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            {renderMenuOptions()}
          </Pressable>
        )}
      </Pressable>

      <CustomDateTimePicker
        visible={isDateTimePickerVisible}
        onClose={() => setIsDateTimePickerVisible(false)}
        onConfirm={handleDateTimeConfirm}
      />
    </Modal>
  );
}

const MENU_GAP = 8;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  centeredColumn: {
    alignSelf: 'stretch',
    alignItems: 'stretch',
  },
  previewSlot: {
    alignSelf: 'stretch',
  },
  centeredMenuWrapper: {
    width: 200,
    alignSelf: 'center',
    marginBottom: MENU_GAP,
  },
  menuContainer: {
    position: 'absolute',
    width: 200,
    zIndex: 1000,
  },
  optionsGroup: {
    backgroundColor: '#2F3142E5',
    borderRadius: 12,
    overflow: 'hidden'
  },
  option: {
    minHeight: 56,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#2F3142E5'
  },
  optionFirst: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12
  },
  optionLast: {
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  divider: {
    height: 1,
    backgroundColor: '#FFFFFF1A',
  }
});

