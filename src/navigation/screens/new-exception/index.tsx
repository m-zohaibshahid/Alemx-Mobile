import React, { useState, useCallback } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Modal,
  Pressable,
  Platform,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import DatePicker from 'react-native-date-picker';
import type { RootStackScreenProps } from 'types/navigation';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import IconButton from 'components/icon-button';
import { Avatar } from 'components/chat/atoms/avatar';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right-icon.svg';
import { addPermissionException } from 'services/chat/groups';
import { RadioOptionList } from 'components/chat/molecules/radio-option-list';
import type { RadioOption } from 'components/chat/atoms/radio-option-item';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const DURATION_OPTIONS: RadioOption[] = [
  { label: 'Forever', value: 'forever' },
  { label: '1 day', value: '1d' },
  { label: '1 week', value: '1w' },
  { label: '1 month', value: '1m' },
  { label: '3 months', value: '3m' },
  { label: '6 months', value: '6m' },
  { label: 'Custom', value: 'custom' },
];

function formatDurationLabel(value: string, customDate?: Date): string {
  if (value === 'forever') return 'Forever';
  if (value === 'custom' && customDate) {
    return `Until ${customDate.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }
  if (value === 'custom') return 'Custom';
  const map: Record<string, string> = {
    '1d': '1 day',
    '1w': '1 week',
    '1m': '1 month',
    '3m': '3 months',
    '6m': '6 months',
  };
  return map[value] ?? value;
}

function getExpiresAt(value: string, customDate?: Date): string {
  const now = new Date();
  if (value === 'forever') {
    return new Date(now.getFullYear() + 100, 11, 31, 23, 59, 59).toISOString();
  }
  if (value === 'custom' && customDate) return customDate.toISOString();
  switch (value) {
    case '1d':
      now.setDate(now.getDate() + 1);
      break;
    case '1w':
      now.setDate(now.getDate() + 7);
      break;
    case '1m':
      now.setMonth(now.getMonth() + 1);
      break;
    case '3m':
      now.setMonth(now.getMonth() + 3);
      break;
    case '6m':
      now.setMonth(now.getMonth() + 6);
      break;
    default:
      now.setDate(now.getDate() + 1);
  }
  return now.toISOString();
}

function NewExceptionScreen({
  route,
  navigation,
}: RootStackScreenProps<'NewException'>) {
  const { groupId, chatId, member } = route.params || {};
  const activeGroupId = groupId || chatId;
  const insets = useSafeAreaInsets();

  const [sendMessages, setSendMessages] = useState(true);
  const [addMembers, setAddMembers] = useState(true);
  const [pinMessages, setPinMessages] = useState(true);
  const [changeGroupInfo, setChangeGroupInfo] = useState(true);
  const [sendPhotos, setSendPhotos] = useState(true);
  const [sendVideos, setSendVideos] = useState(true);
  const [sendStickersFiles, setSendStickersFiles] = useState(true);
  const [sendMusic, setSendMusic] = useState(true);
  const [sendFiles, setSendFiles] = useState(true);
  const [sendVoiceMessages, setSendVoiceMessages] = useState(true);
  const [sendVideoMessages, setSendVideoMessages] = useState(true);
  const [embedLinks, setEmbedLinks] = useState(true);
  const [sendPolls, setSendPolls] = useState(true);

  const [durationValue, setDurationValue] = useState<string>('forever');
  const [customDate, setCustomDate] = useState<Date>(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d;
  });
  const [durationModalVisible, setDurationModalVisible] = useState(false);
  const [customDatePickerOpen, setCustomDatePickerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBack = () => navigation.goBack();

  const buildPermissionsPayload = useCallback(
    (): Record<string, boolean> => ({
      send_messages: sendMessages,
      add_members: addMembers,
      pin_messages: pinMessages,
      change_group_info: changeGroupInfo,
      send_photos: sendPhotos,
      send_videos: sendVideos,
      send_stickers: sendStickersFiles,
      send_files: sendFiles,
      send_voice: sendVoiceMessages,
      send_video_messages: sendVideoMessages,
      send_links: embedLinks,
      send_polls: sendPolls,
    }),
    [
      sendMessages,
      addMembers,
      pinMessages,
      changeGroupInfo,
      sendPhotos,
      sendVideos,
      sendStickersFiles,
      sendFiles,
      sendVoiceMessages,
      sendVideoMessages,
      embedLinks,
      sendPolls,
    ]
  );

  const handleAdd = useCallback(async () => {
    if (!activeGroupId || !member?.user_id) return;
    setIsSubmitting(true);
    try {
      const permissions = buildPermissionsPayload();
      const expires_at = getExpiresAt(durationValue, customDate);
      const response = await addPermissionException(activeGroupId, {
        user_id: member.user_id,
        permissions,
        expires_at,
      });
      if (response.success) {
        navigation.goBack();
      } else {
        Alert.alert('Error', response.message ?? 'Failed to add exception.');
      }
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ??
        error?.response?.data?.error ??
        error?.message ??
        'Failed to add exception.';
      Alert.alert('Error', msg);
    } finally {
      setIsSubmitting(false);
    }
  }, [activeGroupId, member?.user_id, buildPermissionsPayload, durationValue, customDate, navigation]);

  const handleDurationSelect = (value: string) => {
    setDurationValue(value);
    if (value === 'custom') {
      setDurationModalVisible(false);
      setCustomDatePickerOpen(true);
    } else {
      setDurationModalVisible(false);
    }
  };

  const renderToggleItem = (
    label: string,
    value: boolean,
    onValueChange: (v: boolean) => void
  ) => (
    <View style={styles.toggleItem}>
      <TextPrimary style={{ fontSize: 16 }} className="text-white">
        {label}
      </TextPrimary>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#3a3c3d', true: '#b5251b' }}
        thumbColor="#FFFFFF"
        ios_backgroundColor="#3a3c3d"
      />
    </View>
  );

  const displayName = member?.username ?? 'Member';
  const lastSeenText = member?.lastSeen
    ? `Last seen ${member.lastSeen}`
    : member?.status === 'online'
      ? 'Online'
      : 'Offline';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bottomSheetBg }} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bottomSheetBg} />

      {/* Header */}
      <View style={styles.header}>
        <View className="flex-row items-center justify-between px-4 py-3">
          <IconButton onPress={handleBack}>
            <ArrowLeftIcon color="white" width={22} height={22} />
          </IconButton>
          <TextPrimary style={styles.headerTitle}>New Exception</TextPrimary>
          <TouchableOpacity
            onPress={handleAdd}
            disabled={isSubmitting}
            activeOpacity={0.7}
            style={styles.addButton}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <TextPrimary style={styles.addButtonText}>Add</TextPrimary>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Member block */}
        <View style={styles.memberBlock}>
          <Avatar uri={member?.userImage} size={48} name={displayName} />
          <View style={styles.memberInfo}>
            <TextPrimary style={styles.memberName}>{displayName}</TextPrimary>
            <TextSecondary style={styles.memberLastSeen}>{lastSeenText}</TextSecondary>
          </View>
        </View>

        {/* WHAT CAN THIS MEMBER DO? */}
        <TextSecondary style={styles.sectionHeading}>WHAT CAN THIS MEMBER DO?</TextSecondary>
        <View style={styles.sectionContainer}>
          {renderToggleItem('Send messages', sendMessages, setSendMessages)}
          <View style={styles.divider} />
          {renderToggleItem('Add members', addMembers, setAddMembers)}
          <View style={styles.divider} />
          {renderToggleItem('Pin messages', pinMessages, setPinMessages)}
          <View style={styles.divider} />
          {renderToggleItem('Change group info', changeGroupInfo, setChangeGroupInfo)}
        </View>

        {/* ALLOWED ATTACHMENTS */}
        <TextSecondary style={[styles.sectionHeading, styles.sectionHeadingSpacing]}>ALLOWED ATTACHMENTS</TextSecondary>
        <View style={styles.sectionContainer}>
          {renderToggleItem('Send photos', sendPhotos, setSendPhotos)}
          <View style={styles.divider} />
          {renderToggleItem('Send videos', sendVideos, setSendVideos)}
          <View style={styles.divider} />
          {renderToggleItem('Send stickers & files', sendStickersFiles, setSendStickersFiles)}
          <View style={styles.divider} />
          {renderToggleItem('Send music', sendMusic, setSendMusic)}
          <View style={styles.divider} />
          {renderToggleItem('Send files', sendFiles, setSendFiles)}
          <View style={styles.divider} />
          {renderToggleItem('Send voice messages', sendVoiceMessages, setSendVoiceMessages)}
          <View style={styles.divider} />
          {renderToggleItem('Send video messages', sendVideoMessages, setSendVideoMessages)}
          <View style={styles.divider} />
          {renderToggleItem('Embed links', embedLinks, setEmbedLinks)}
          <View style={styles.divider} />
          {renderToggleItem('Send polls', sendPolls, setSendPolls)}
        </View>

        {/* Duration */}
        <TextSecondary style={[styles.sectionHeading, styles.sectionHeadingSpacing]}>DURATION</TextSecondary>
        <TouchableOpacity
          style={styles.durationRow}
          onPress={() => setDurationModalVisible(true)}
          activeOpacity={0.7}
        >
          <TextPrimary style={{ fontSize: 16 }} className="text-white">
            {formatDurationLabel(durationValue, customDate)}
          </TextPrimary>
          <ArrowRightIcon width={20} height={20} color={COLORS.white} />
        </TouchableOpacity>
      </ScrollView>

      {/* Duration modal */}
      <Modal
        visible={durationModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDurationModalVisible(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setDurationModalVisible(false)}>
          <Pressable
            style={[styles.modalContainer, { paddingBottom: insets.bottom + 16 }]}
            onStartShouldSetResponder={() => true}
          >
            <View style={styles.modalHeader}>
              <IconButton onPress={() => setDurationModalVisible(false)}>
                <ArrowLeftIcon color="white" width={24} height={24} />
              </IconButton>
              <TextPrimary style={styles.modalTitle}>Duration</TextPrimary>
              <View style={{ width: 44 }} />
            </View>
            <View style={styles.modalContent}>
              <RadioOptionList
                options={DURATION_OPTIONS}
                selectedValue={durationValue}
                onSelect={handleDurationSelect}
              />
              {durationValue === 'custom' && (
                <View style={styles.customDateRow}>
                  <TextSecondary style={styles.customDateLabel}>
                    Until {customDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </TextSecondary>
                </View>
              )}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Custom date picker */}
      <DatePicker
        modal
        open={customDatePickerOpen}
        date={customDate}
        onConfirm={(date) => {
          setCustomDate(date);
          setCustomDatePickerOpen(false);
        }}
        onCancel={() => setCustomDatePickerOpen(false)}
        minimumDate={new Date()}
        mode="datetime"
      />
    </SafeAreaView>
  );
}

export default NewExceptionScreen;

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.bottomSheetBg,
    borderBottomWidth: 1,
    borderBottomColor: '#FFFFFF0D',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
  },
  addButton: {
    minWidth: 56,
    alignItems: 'flex-end',
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 32,
  },
  memberBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  memberInfo: {
    marginLeft: 16,
  },
  memberName: {
    fontSize: 18,
    fontWeight: '600',
  },
  memberLastSeen: {
    fontSize: 14,
    marginTop: 4,
  },
  sectionHeading: {
    fontSize: 13,
    color: '#FFFFFFCC',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  sectionHeadingSpacing: {
    marginTop: 32,
  },
  sectionContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#181A2A',
  },
  toggleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#181A2A',
  },
  divider: {
    height: 1,
    backgroundColor: '#FFFFFF0D',
    marginLeft: 16,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#181A2A',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: COLORS.bottomSheetBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 8,
    maxHeight: SCREEN_WIDTH * 1.2,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#FFFFFF0D',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
  },
  modalContent: {
    paddingTop: 20,
  },
  customDateRow: {
    marginTop: 12,
    paddingHorizontal: 4,
  },
  customDateLabel: {
    fontSize: 14,
    color: '#FFFFFF99',
  },
});
