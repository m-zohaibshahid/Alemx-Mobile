import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import { useSelector } from 'react-redux';
import type { RootStackScreenProps } from 'types/navigation';
import type { RootState } from 'store/redux/reelDataSlice';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import IconButton from 'components/icon-button';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right-icon.svg';
import MinusCircleIcon from 'assets/svgs/minus-circle.svg';
import RemoveUserIcon from 'assets/svgs/remove-user.svg';
import { updateGroupPermissions, updateSlowMode } from 'services/chat/groups';
import { useChat } from 'hooks/useChat';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SLOW_MODE_OPTIONS = [
  { label: 'Off', value: 'off', seconds: 0 },
  { label: '10s', value: '10s', seconds: 10 },
  { label: '30s', value: '30s', seconds: 30 },
  { label: '1m', value: '1m', seconds: 60 },
  { label: '5m', value: '5m', seconds: 300 },
  { label: '15m', value: '15m', seconds: 900 },
  { label: '1h', value: '1h', seconds: 3600 },
];

function PermissionsScreen({
  route,
  navigation,
}: RootStackScreenProps<'Permissions'>) {
  const { groupId, chatId } = route.params || {};
  const activeGroupId = groupId || chatId;
  const { updateGroupPermissions: updateStorePermissions } = useChat();

  // Get permissions from store
  const storedPermissions = useSelector((state: RootState) =>
    activeGroupId ? state.chat?.permissionsByGroup?.[activeGroupId] : undefined
  );

  // Member permissions - initialize from store or defaults
  const [sendMessages, setSendMessages] = useState(storedPermissions?.permissions?.send_messages ?? true);
  const [addMembers, setAddMembers] = useState(storedPermissions?.permissions?.add_members ?? true);
  const [pinMessages, setPinMessages] = useState(storedPermissions?.permissions?.pin_messages ?? true);
  const [changeGroupInfo, setChangeGroupInfo] = useState(storedPermissions?.permissions?.change_group_info ?? true);

  // Allowed attachments
  const [sendPhotos, setSendPhotos] = useState(storedPermissions?.permissions?.send_photos ?? true);
  const [sendVideos, setSendVideos] = useState(storedPermissions?.permissions?.send_videos ?? true);
  const [sendStickersFiles, setSendStickersFiles] = useState(storedPermissions?.permissions?.send_stickers ?? true);
  const [sendMusic, setSendMusic] = useState(true);
  const [sendFiles, setSendFiles] = useState(storedPermissions?.permissions?.send_files ?? true);
  const [sendVoiceMessages, setSendVoiceMessages] = useState(storedPermissions?.permissions?.send_voice ?? true);
  const [sendVideoMessages, setSendVideoMessages] = useState(storedPermissions?.permissions?.send_video_messages ?? true);
  const [embedLinks, setEmbedLinks] = useState(storedPermissions?.permissions?.send_links ?? true);
  const [sendPolls, setSendPolls] = useState(storedPermissions?.permissions?.send_polls ?? true);

  // Slow mode - index 0–6 for slider, maps to SLOW_MODE_OPTIONS
  const slowModeIndexFromStore = useMemo(() => {
    if (storedPermissions?.slow_mode?.enabled) {
      const seconds = storedPermissions.slow_mode.seconds;
      const idx = SLOW_MODE_OPTIONS.findIndex(o => o.seconds === seconds);
      return idx >= 0 ? idx : 0;
    }
    return 0;
  }, [storedPermissions?.slow_mode]);
  const [slowModeIndex, setSlowModeIndex] = useState(slowModeIndexFromStore);
  const currentSlowModeOption = SLOW_MODE_OPTIONS[slowModeIndex];

  // Update state when store changes (e.g., after API fetch)
  useEffect(() => {
    if (storedPermissions?.permissions) {
      setSendMessages(storedPermissions.permissions.send_messages ?? true);
      setAddMembers(storedPermissions.permissions.add_members ?? true);
      setPinMessages(storedPermissions.permissions.pin_messages ?? true);
      setChangeGroupInfo(storedPermissions.permissions.change_group_info ?? true);
      setSendPhotos(storedPermissions.permissions.send_photos ?? true);
      setSendVideos(storedPermissions.permissions.send_videos ?? true);
      setSendStickersFiles(storedPermissions.permissions.send_stickers ?? true);
      setSendFiles(storedPermissions.permissions.send_files ?? true);
      setSendVoiceMessages(storedPermissions.permissions.send_voice ?? true);
      setSendVideoMessages(storedPermissions.permissions.send_video_messages ?? true);
      setEmbedLinks(storedPermissions.permissions.send_links ?? true);
      setSendPolls(storedPermissions.permissions.send_polls ?? true);
    }
    if (storedPermissions?.slow_mode?.enabled) {
      const seconds = storedPermissions.slow_mode.seconds;
      const idx = SLOW_MODE_OPTIONS.findIndex(o => o.seconds === seconds);
      if (idx >= 0) setSlowModeIndex(idx);
    } else {
      setSlowModeIndex(0);
    }
  }, [storedPermissions]);

  const handleBack = () => {
    navigation.goBack();
  };

  const persistPermissions = useCallback(
    async (permissions: Record<string, boolean>) => {
      if (!activeGroupId) return;
      try {
        const response = await updateGroupPermissions(activeGroupId, { permissions });
        if (response.success) {
          // Update store with new permissions
          updateStorePermissions({ groupId: activeGroupId, permissions });
        } else {
          Alert.alert('Error', response.message ?? 'Failed to update permissions.');
        }
      } catch (error: any) {
        const msg =
          error?.response?.data?.message ??
          error?.response?.data?.error ??
          error?.message ??
          'Failed to update permissions.';
        Alert.alert('Error', msg);
      }
    },
    [activeGroupId, updateStorePermissions]
  );

  const buildPermissionsPayload = useCallback(
    () => ({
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

  const handlePermissionChange = useCallback(
    (setter: (v: boolean) => void, apiKey: string, value: boolean) => {
      setter(value);
      persistPermissions({ ...buildPermissionsPayload(), [apiKey]: value });
    },
    [buildPermissionsPayload, persistPermissions]
  );

  const handleSlowModeSliderChange = useCallback(
    async (index: number) => {
      setSlowModeIndex(index);
      if (!activeGroupId) return;
      const option = SLOW_MODE_OPTIONS[index];
      const enabled = index > 0;
      const seconds = option?.seconds ?? 0;
      try {
        const response = await updateSlowMode(activeGroupId, { enabled, seconds });
        if (response.success) {
          updateStorePermissions({ groupId: activeGroupId, slow_mode: { enabled, seconds } });
        } else {
          Alert.alert('Error', response.message ?? 'Failed to update slow mode.');
        }
      } catch (error: any) {
        const msg =
          error?.response?.data?.message ??
          error?.response?.data?.error ??
          error?.message ??
          'Failed to update slow mode.';
        Alert.alert('Error', msg);
      }
    },
    [activeGroupId, updateStorePermissions]
  );

  const handleRemovedUsers = useCallback(() => {
    navigation.navigate('RemovedUsers', { groupId, chatId });
  }, [navigation, groupId, chatId]);

  const handleAddExceptions = useCallback(() => {
    navigation.navigate('GroupMembers', { groupId, chatId, forException: true });
  }, [navigation, groupId, chatId]);

  const renderToggleItem = (
    label: string,
    value: boolean,
    onValueChange: (value: boolean) => void
  ) => {
    return (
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
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bottomSheetBg }} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bottomSheetBg} />

      {/* Header */}
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View className="flex-row items-center justify-between px-5 pt-5">
            <View className="flex-row items-center flex-1">
              <IconButton onPress={handleBack}>
                <ArrowLeftIcon color="white" width={22} height={22} />
              </IconButton>
              <View style={styles.headerTitle}>
                <TextPrimary style={{ fontSize: 18, fontWeight: '600' }} className="text-white">
                  Permissions
                </TextPrimary>
              </View>
            </View>
          </View>
        </View>

        <View style={{ paddingHorizontal: 16, paddingTop: 30, paddingBottom: 20 }}>
          {/* WHAT CAN MEMBERS OF THIS GROUP DO? */}
          <TextSecondary style={styles.sectionHeading}>
            WHAT CAN MEMBERS OF THIS GROUP DO?
          </TextSecondary>
          <View style={styles.sectionContainer}>
            {renderToggleItem('Send messages', sendMessages, (v) => handlePermissionChange(setSendMessages, 'send_messages', v))}
            <View style={styles.divider} />
            {renderToggleItem('Add members', addMembers, (v) => handlePermissionChange(setAddMembers, 'add_members', v))}
            <View style={styles.divider} />
            {renderToggleItem('Pin messages', pinMessages, (v) => handlePermissionChange(setPinMessages, 'pin_messages', v))}
            <View style={styles.divider} />
            {renderToggleItem('Change group info', changeGroupInfo, (v) => handlePermissionChange(setChangeGroupInfo, 'change_group_info', v))}
          </View>

          {/* ALLOWED ATTACHMENTS */}
          <TextSecondary style={[styles.sectionHeading, styles.sectionHeadingSpacing]}>
            ALLOWED ATTACHMENTS
          </TextSecondary>
          <View style={styles.sectionContainer}>
            {renderToggleItem('Send photos', sendPhotos, (v) => handlePermissionChange(setSendPhotos, 'send_photos', v))}
            <View style={styles.divider} />
            {renderToggleItem('Send videos', sendVideos, (v) => handlePermissionChange(setSendVideos, 'send_videos', v))}
            {renderToggleItem('Send stickers & files', sendStickersFiles, (v) => {
              setSendStickersFiles(v);
              persistPermissions({ ...buildPermissionsPayload(), send_stickers: v, send_files: v });
            })}
            <View style={styles.divider} />
            {renderToggleItem('Send music', sendMusic, setSendMusic)}
            <View style={styles.divider} />
            {renderToggleItem('Send files', sendFiles, (v) => handlePermissionChange(setSendFiles, 'send_files', v))}
            <View style={styles.divider} />
            {renderToggleItem('Send voice messages', sendVoiceMessages, (v) => handlePermissionChange(setSendVoiceMessages, 'send_voice', v))}
            <View style={styles.divider} />
            {renderToggleItem('Send video messages', sendVideoMessages, (v) => handlePermissionChange(setSendVideoMessages, 'send_video_messages', v))}
            <View style={styles.divider} />
            {renderToggleItem('Embed links', embedLinks, (v) => handlePermissionChange(setEmbedLinks, 'send_links', v))}
            <View style={styles.divider} />
            {renderToggleItem('Send polls', sendPolls, (v) => handlePermissionChange(setSendPolls, 'send_polls', v))}
          </View>

          {/* SLOW MODE - same design as Create New Link time limit slider */}
          <TextSecondary style={[styles.sectionHeading, styles.sectionHeadingSpacing]}>
            SLOW MODE
          </TextSecondary>
          <View style={styles.slowModePanel}>
            <View style={styles.slowModeLabels}>
              {SLOW_MODE_OPTIONS.map((opt) => (
                <TextSecondary key={opt.value} style={styles.slowModeLabel}>
                  {opt.label}
                </TextSecondary>
              ))}
            </View>
            <View style={styles.slowModeTrackContainer}>
              <View style={styles.slowModeTrack}>
                <View style={[styles.slowModeTick, { left: '14%' }]} />
                <View style={[styles.slowModeTick, { left: '28%' }]} />
                <View style={[styles.slowModeTick, { left: '42%' }]} />
                <View style={[styles.slowModeTick, { left: '57%' }]} />
                <View style={[styles.slowModeTick, { left: '71%' }]} />
                <View style={[styles.slowModeTick, { left: '85%', marginLeft: -1 }]} />
                <Slider
                  style={styles.slowModeSlider}
                  minimumValue={0}
                  maximumValue={6}
                  step={1}
                  value={slowModeIndex}
                  onValueChange={(value) => setSlowModeIndex(Math.round(value))}
                  onSlidingComplete={(value) => handleSlowModeSliderChange(Math.round(value))}
                  minimumTrackTintColor="#D6334E"
                  maximumTrackTintColor="#D6334E"
                  thumbTintColor={COLORS.white}
                />
              </View>
            </View>
            <View style={styles.slowModeValueRow}>
              <TextSecondary style={styles.slowModeValueLabel}>Interval</TextSecondary>
              <TextPrimary style={styles.slowModeValueText} className="text-white">
                {currentSlowModeOption?.label ?? 'Off'}
              </TextPrimary>
            </View>
          </View>
          <TextSecondary style={styles.slowModeDescription}>
            Choose how long each member must wait before sending their next message.
          </TextSecondary>

          {/* Removed Users */}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleRemovedUsers}
            activeOpacity={0.7}
          >
            <TextPrimary style={{ fontSize: 16 }} className="text-white">
              Removed Users
            </TextPrimary>
            <ArrowRightIcon width={20} height={20} color={COLORS.white} />
          </TouchableOpacity>

          {/* EXCEPTIONS */}
          <TextSecondary style={[styles.sectionHeading, styles.sectionHeadingSpacing]}>
          EXCEPTIONS
        </TextSecondary>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleAddExceptions}
          activeOpacity={0.7}
        >
          <View style={styles.actionButtonLeft}>
            <RemoveUserIcon width={20} height={20} color={COLORS.white} />
            <TextPrimary style={{ fontSize: 16, marginLeft: 12 }} className="text-white">
              Add Exceptions
            </TextPrimary>
          </View>
        </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default PermissionsScreen;

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.bottomSheetBg,
  },
  headerTitle: {
    flex: 1,
    alignItems: 'center',
    marginRight: 22,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 30,
    paddingBottom: 20,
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
  slowModePanel: {
    backgroundColor: '#181A2A',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  slowModeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  slowModeLabel: {
    fontSize: 13,
    color: '#FFFFFF99',
  },
  slowModeTrackContainer: {
    marginBottom: 12,
    position: 'relative',
  },
  slowModeTrack: {
    position: 'relative',
    height: 40,
    justifyContent: 'center',
  },
  slowModeTick: {
    position: 'absolute',
    width: 4,
    height: 20,
    borderRadius: 40,
    backgroundColor: '#D6334E',
    top: '35%',
    marginTop: -4,
    zIndex: 1,
  },
  slowModeSlider: {
    width: '100%',
    height: 40,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  slowModeValueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  slowModeValueLabel: {
    fontSize: 16,
    color: '#FFFFFF99',
  },
  slowModeValueText: {
    fontSize: 16,
    fontWeight: '500',
  },
  slowModeDescription: {
    fontSize: 13,
    color: '#FFFFFF66',
    lineHeight: 18,
    paddingHorizontal: 8,
    marginBottom:24
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#181A2A',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  actionButtonLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
