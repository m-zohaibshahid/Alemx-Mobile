import React, { useState } from 'react';
import {
  View,
  Modal,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Share,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import IconButton from 'components/icon-button';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import HorizontalThreeDotsIcon from 'assets/svgs/horizontal-menu.svg';

interface InviteLinkModalProps {
  visible: boolean;
  onClose: () => void;
  groupId?: string;
  chatId?: string;
  onManageLinks?: () => void;
}

export function InviteLinkModal({
  visible,
  onClose,
  groupId,
  chatId,
  onManageLinks,
}: InviteLinkModalProps) {
  const [inviteLink] = useState('alem.me/+sdfAFGwg34FCASD');

  const handleShareLink = async () => {
    try {
      const shareUrl = inviteLink.startsWith('http') ? inviteLink : `https://${inviteLink}`;
      if (Platform.OS === 'ios' || Platform.OS === 'android') {
        await Share.share({
          message: shareUrl,
          title: 'Invite link',
          url: Platform.OS === 'ios' ? shareUrl : undefined,
        });
      }
    } catch (error) {
      console.warn('Share failed:', error);
    }
  };

  const handleManageInviteLinks = () => {
    onClose();
    onManageLinks?.();
  };

  const handleLinkOptions = () => {
    // TODO: Show link options (copy, regenerate, etc.)
    console.log('Link options');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modalContainer} edges={['top']}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <IconButton onPress={onClose}>
              <ArrowLeftIcon color="white" width={22} height={22} />
            </IconButton>
            <View style={styles.headerTitle}>
              <TextPrimary style={styles.headerTitleText} className="text-white">
                Invite link
              </TextPrimary>
            </View>
            <View style={styles.headerSpacer} />
          </View>

          {/* Link Display */}
          <View style={styles.linkContainer}>
            <TextInput
              style={styles.linkInput}
              value={inviteLink}
              editable={false}
              selectTextOnFocus={false}
              pointerEvents="none"
            />
            <TouchableOpacity
              onPress={handleLinkOptions}
              activeOpacity={0.7}
              style={styles.optionsButton}
            >
              <HorizontalThreeDotsIcon width={20} height={20} color={COLORS.white} />
            </TouchableOpacity>
          </View>

          {/* Share Link Button */}
          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShareLink}
            activeOpacity={0.7}
          >
            <TextPrimary style={styles.shareButtonText} className="text-white">
              Share Link
            </TextPrimary>
          </TouchableOpacity>

          {/* Manage Invite Links Button */}
          <TouchableOpacity
            style={styles.manageButton}
            onPress={handleManageInviteLinks}
            activeOpacity={0.7}
          >
            <TextPrimary style={styles.manageButtonText} className="text-white">
              Manage invite links
            </TextPrimary>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.bottomSheetBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 16,
    paddingBottom: 32,
    paddingHorizontal: 16,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  headerTitle: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitleText: {
    fontSize: 18,
    fontWeight: '600',
  },
  headerSpacer: {
    width: 22, // Same width as back button for centering
  },
  linkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#181A2A',
    borderRadius: 12,
    padding:12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FFFFFF1A',
  },
  linkInput: {
    flex: 1,
    fontSize: 16,
    color: COLORS.white,
    fontFamily: 'Inter',
    padding: 0,
    margin: 0,
  },
  optionsButton: {
    padding: 4,
    marginLeft: 8,
  },
  shareButton: {
    backgroundColor: '#D6334E',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  shareButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  manageButton: {
    backgroundColor: '#FFFFFF0D',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  manageButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
