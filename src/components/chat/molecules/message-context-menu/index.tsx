import React, { useMemo } from 'react';
import { View, TouchableOpacity, Modal, StyleSheet, Pressable, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import ReplyIcon from 'assets/svgs/reply.svg';
import CopyIcon from 'assets/svgs/copy-icon.svg';
import PinIcon from 'assets/svgs/pin-white.svg';
import ForwardIcon from 'assets/svgs/forward.svg';
import SelectIcon from 'assets/svgs/checked-outline.svg';
import EditIcon from 'assets/svgs/edit.svg';
import DeleteIcon from 'assets/svgs/deleteAccountIcon.svg';
import ReportIcon from 'assets/svgs/report-icon.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import { StatusIcon } from 'components/chat/atoms/status-icon';

interface MessageContextMenuProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (action: 'reply' | 'copy' | 'pin' | 'forward' | 'select' | 'delete' | 'report' | 'edit' | 'seen-by') => void;
  position?: { x: number; y: number; width: number };
  isSent?: boolean;
  from?: string;
  isDeleted?: boolean;
  isGroupChat?: boolean;
  readReceiptCount?: number;
  canPinMessages?: boolean;
  /** Show Edit only when true (e.g. message within 10 min of creation). Default true when isSent */
  canEdit?: boolean;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export function MessageContextMenu({
  visible,
  onClose,
  onSelect,
  position,
  isSent = false,
  from,
  isDeleted = false,
  isGroupChat = false,
  readReceiptCount = 0,
  canPinMessages = true,
  canEdit = true
}: MessageContextMenuProps) {
  const insets = useSafeAreaInsets();
  
  if (!visible || !position) {
    return null;
  }

  const handleSelect = (action: 'reply' | 'copy' | 'pin' | 'forward' | 'select' | 'delete' | 'report' | 'edit' | 'seen-by') => {
    onSelect(action);
    onClose();
  };

  // Calculate menu position based on where the message was pressed
  const menuDimensions = useMemo(() => {
    const menuWidth = 200;
    // If deleted, only show delete option
    let optionCount = isDeleted ? 1 : 6;
    if (isSent && canEdit) optionCount += 1;
    if (!isSent) optionCount += 1;
    if (isGroupChat && isSent && readReceiptCount > 0) optionCount += 1;
    if (!canPinMessages) optionCount -= 1; // Hide pin option when not allowed
    const menuHeight = (optionCount * 56) + ((optionCount - 1) * 1); // 56px per option + 1px dividers
    
    let menuLeft = position.x - menuWidth / 2;
    
    const minLeft = 16;
    if (menuLeft < minLeft) {
      menuLeft = minLeft;
    }
    
    const maxLeft = SCREEN_WIDTH - menuWidth - 16;
    if (menuLeft > maxLeft) {
      menuLeft = maxLeft;
    }
    
    const offset = 10;
    const statusBarOffset = from === 'new-message' ? insets.top : 0;
    let menuTop = position.y + offset + statusBarOffset;
    
    // If menu would go off bottom of screen, position it above the press point
    const bottomSpace = SCREEN_HEIGHT - menuTop;
    if (bottomSpace < menuHeight) {
      menuTop = position.y - menuHeight - offset + statusBarOffset;
    }
    
    // Ensure menu doesn't go off the top edge
    const minTop = 16;
    if (menuTop < minTop) {
      menuTop = minTop;
    }
    
    return { menuLeft, menuTop, menuWidth };
  }, [position.x, position.y, isSent, canEdit, from, insets.top, isGroupChat, readReceiptCount, isDeleted, canPinMessages]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={onClose}>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}>
        <Pressable
          style={[
            styles.menuContainer,
            {
              left: menuDimensions.menuLeft,
              top: menuDimensions.menuTop,
              width: menuDimensions.menuWidth
            }
          ]}
          onPress={(e) => {
            e.stopPropagation();
          }}>
          <View style={styles.optionsGroup}>
            {isDeleted ? (
              // Only show delete option for deleted messages
              <TouchableOpacity
                style={[styles.option, styles.optionFirst, styles.optionLast]}
                onPress={() => handleSelect('delete')}
                activeOpacity={0.7}>
                <View style={styles.optionContent}>
                  <DeleteIcon width={20} height={40} color="#FF8000" />
                  <TextPrimary className='text-base font-regular ml-3 flex-1' style={styles.dangerText}>
                    {isSent ? 'Delete' : 'Delete for me'}
                  </TextPrimary>
                </View>
              </TouchableOpacity>
            ) : (
              <>
                {isGroupChat && isSent && readReceiptCount > 0 && (
                  <>
                    <TouchableOpacity
                      style={[styles.option, styles.optionFirst]}
                      activeOpacity={0.7}>
                      <View style={styles.optionContent}>
                        <StatusIcon status={ 'delivered'} />
                        <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                          {readReceiptCount} Seen
                        </TextPrimary>
                        <View style={styles.arrowContainer}>
                          <ArrowRightIcon width={20} height={20} color="white" />
                        </View>
                      </View>
                    </TouchableOpacity>
                    <View style={styles.divider} />
                  </>
                )}

                {/* Reply */}
                <TouchableOpacity
                  style={[styles.option, !(isGroupChat && isSent && readReceiptCount > 0) && styles.optionFirst]}
                  onPress={() => handleSelect('reply')}
                  activeOpacity={0.7}>
                  <View style={styles.optionContent}>
                    <ReplyIcon width={20} height={20} color="white" />
                    <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                      Reply
                    </TextPrimary>
                  </View>
                </TouchableOpacity>

                <View style={styles.divider} />

                {/* Copy */}
                <TouchableOpacity
                  style={styles.option}
                  onPress={() => handleSelect('copy')}
                  activeOpacity={0.7}>
                  <View style={styles.optionContent}>
                    <CopyIcon width={20} height={40} color="white" />
                    <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                      Copy
                    </TextPrimary>
                  </View>
                </TouchableOpacity>

                <View style={styles.divider} />

                {isSent && canEdit && (
                  <>
                    <TouchableOpacity
                      style={styles.option}
                      onPress={() => handleSelect('edit')}
                      activeOpacity={0.7}>
                      <View style={styles.optionContent}>
                        <EditIcon width={20} height={20} color="white" />
                        <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                          Edit
                        </TextPrimary>
                      </View>
                    </TouchableOpacity>
                    <View style={styles.divider} />
                  </>
                )}

                {/* Pin */}
                {canPinMessages && (
                  <>
                    <TouchableOpacity
                      style={styles.option}
                      onPress={() => handleSelect('pin')}
                      activeOpacity={0.7}>
                      <View style={styles.optionContent}>
                        <PinIcon width={20} height={40} color="white" />
                        <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                          Pin
                        </TextPrimary>
                      </View>
                    </TouchableOpacity>

                    <View style={styles.divider} />
                  </>
                )}

                {/* Forward */}
                {/* <TouchableOpacity
                  style={styles.option}
                  onPress={() => handleSelect('forward')}
                  activeOpacity={0.7}>
                  <View style={styles.optionContent}>
                    <ForwardIcon width={20} height={20} color="white" />
                    <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                      Forward
                    </TextPrimary>
                  </View>
                </TouchableOpacity>

                <View style={styles.divider} /> */}

                {/* Select */}
                <TouchableOpacity
                  style={styles.option}
                  onPress={() => handleSelect('select')}
                  activeOpacity={0.7}>
                  <View style={styles.optionContent}>
                    <SelectIcon width={20} height={40}  color="white" />
                    <TextPrimary className='text-base text-white font-regular ml-3 flex-1'>
                      Select
                    </TextPrimary>
                  </View>
                </TouchableOpacity>

                <View style={styles.divider} />

                {/* Edit - Only show for own messages */}
                

                {/* Delete - Show "Delete" for own messages, "Delete for me" for received messages */}
                <TouchableOpacity
                  style={[styles.option, !isSent && styles.optionLast]}
                  onPress={() => handleSelect('delete')}
                  activeOpacity={0.7}>
                  <View style={styles.optionContent}>
                    <DeleteIcon width={20} height={20} color="#FF8000" />
                    <TextPrimary className='text-base font-regular ml-3 flex-1' style={styles.dangerText}>
                      {isSent ? 'Delete' : 'Delete for me'}
                    </TextPrimary>
                  </View>
                </TouchableOpacity>

                {!isSent && (
                  <>
                    <View style={styles.divider} />
                    <TouchableOpacity
                      style={[styles.option, styles.optionLast]}
                      onPress={() => handleSelect('report')}
                      activeOpacity={0.7}>
                      <View style={styles.optionContent}>
                        <ReportIcon width={20} height={20} color="#FF8000" />
                        <TextPrimary className='text-base font-regular ml-3 flex-1' style={styles.dangerText}>
                          Report
                        </TextPrimary>
                      </View>
                    </TouchableOpacity>
                  </>
                )}
              </>
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)'
  },
  menuContainer: {
    position: 'absolute',
    zIndex: 1000
  },
  optionsGroup: {
    backgroundColor: '#2F3142E5',
    borderRadius: 16,
    overflow: 'hidden'
    
  },
  option: {
    minHeight: 56,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14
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
  },
  dangerText: {
    color: '#FF8000'
  },
  arrowContainer: {
    marginLeft: 'auto',
    paddingLeft: 8,
  }
});

