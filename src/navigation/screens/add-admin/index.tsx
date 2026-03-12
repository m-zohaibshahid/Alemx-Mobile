import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import type { RootStackScreenProps } from 'types/navigation';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import IconButton from 'components/icon-button';
import { Avatar } from 'components/chat/atoms/avatar';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import { promoteToAdmin } from 'services/chat/groups';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';

interface AdminPermission {
  key: string;
  label: string;
  value: boolean;
}

const ADMIN_PERMISSIONS: AdminPermission[] = [
  { key: 'change_group_info', label: 'Change group info', value: true },
  { key: 'delete_messages', label: 'Delete messages', value: true },
  { key: 'ban_users', label: 'Ban users', value: true },
  { key: 'invite_via_link', label: 'Invite users via link', value: true },
  { key: 'pin_messages', label: 'Pin messages', value: true },
  { key: 'manage_voice_chats', label: 'Manage video chats', value: true },
  { key: 'remain_anonymous', label: 'Remain anonymous', value: true },
  { key: 'add_new_admins', label: 'Add new admins', value: true },
];

function AddAdminScreen({
  route,
  navigation,
}: RootStackScreenProps<'AddAdmin'>) {
  const { groupId, chatId, member } = route.params || {};
  const activeGroupId = groupId || chatId || '';
  const [permissions, setPermissions] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(ADMIN_PERMISSIONS.map(p => [p.key, p.value]))
  );
  const [isLoading, setIsLoading] = useState(false);

  const handleTogglePermission = useCallback((key: string) => {
    setPermissions(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleAdd = useCallback(async () => {
    if (!activeGroupId || !member) return;

    setIsLoading(true);
    try {
      const response = await promoteToAdmin(activeGroupId, member.user_id);
      if (response.success) {
        showSuccessToast('Member promoted to admin successfully');
        // Go back to Chat Admins (already in stack) so back button goes to Group Profile Detail
        setTimeout(() => {
          navigation.goBack();
        }, 400);
      } else {
        showErrorToast(response.message || 'Failed to promote member');
      }
    } catch (error: any) {
      const msg = error?.response?.data?.message || error?.message || 'Failed to promote member';
      showErrorToast(msg);
    } finally {
      setIsLoading(false);
    }
  }, [activeGroupId, member, navigation]);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const statusText =
    member?.status === 'online'
      ? 'Online'
      : member?.lastSeen
        ? (() => {
            try {
              const lastSeenDate = new Date(member.lastSeen);
              const now = new Date();
              const diffMs = now.getTime() - lastSeenDate.getTime();
              const diffMins = Math.floor(diffMs / (1000 * 60));
              if (diffMins < 1) return 'Last seen just now';
              if (diffMins < 60) return `Last seen ${diffMins} minute${diffMins === 1 ? '' : 's'} ago`;
              const diffHours = Math.floor(diffMins / 60);
              if (diffHours < 24) return `Last seen ${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
              const diffDays = Math.floor(diffHours / 24);
              return `Last seen ${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
            } catch {
              return 'Offline';
            }
          })()
        : 'Offline';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bottomSheetBg }} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bottomSheetBg} />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <IconButton onPress={handleBack}>
            <ArrowLeftIcon color="white" width={24} height={24} />
          </IconButton>
        </View>
        <TextPrimary style={styles.headerTitle}>Add Admin</TextPrimary>
        <View style={styles.headerRight}>
          <TouchableOpacity  onPress={handleAdd} activeOpacity={0.7} disabled={isLoading}>
            <TextPrimary style={[styles.headerAction, isLoading && { opacity: 0.5 }]}>Add</TextPrimary>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.userInfoContainer}>
          <Avatar
            uri={member?.userImage}
            size={48}
            name={member?.username || 'User'}
          />
          <View style={styles.userInfoText}>
            <TextPrimary style={styles.userName}>{member?.username || 'Unknown'}</TextPrimary>
            <TextSecondary style={styles.userStatus}>{statusText}</TextSecondary>
          </View>
        </View>
        <TextSecondary style={styles.sectionHeading}>WHAT CAN THIS ADMIN DO?</TextSecondary>

        <View style={styles.permissionsContainer}>
          {ADMIN_PERMISSIONS.map((permission, i) => (
            <React.Fragment key={permission.key}>
              <View style={styles.permissionItem}>
                <TextPrimary style={{ fontSize: 16, color: '#FFFFFF', flex: 1 }}>
                  {permission.label}
                </TextPrimary>
                <Switch
                  value={permissions[permission.key]}
                  onValueChange={() => handleTogglePermission(permission.key)}
                  trackColor={{ false: '#3E3E3E', true: COLORS.red }}
                  thumbColor={COLORS.white}
                  ios_backgroundColor="#3E3E3E"
                />
              </View>
              {i !== ADMIN_PERMISSIONS.length - 1 && (
                <View style={styles.divider} />
              )}
            </React.Fragment>
          ))}
        </View>

        <TextSecondary style={styles.customTitleLabel}>CUSTOM TITLE</TextSecondary>
        <View style={styles.customTitleContainer}>
          <TextSecondary style={styles.customTitlePlaceholder}>admin</TextSecondary>
        </View>

        <TextSecondary style={styles.footerText}>
          New members will see messages that were sent before they joined.
        </TextSecondary>
      </ScrollView>

      {/* Loading Overlay */}
      <Modal
        visible={isLoading}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.white} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default AddAdminScreen;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 16,
  },
  headerLeft: {
    minWidth: 44,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.white,
  },
  headerRight: {
    minWidth: 44,
    alignItems: 'flex-end',
    paddingRight: 12,
  },
  headerAction: {
    fontSize: 16,
    color: COLORS.white,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#181A2A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    marginTop: 16,
  },
  userInfoText: {
    flex: 1,
    marginLeft: 16,
  },
  userName: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.white,
  },
  userStatus: {
    fontSize: 14,
    color: '#FFFFFF99',
    marginTop: 4,
  },
  sectionHeading: {
    fontSize: 13,
    color: '#FFFFFFCC',
    textTransform: 'uppercase',
    marginBottom: 16,
  },
  permissionsContainer: {
    backgroundColor: '#181A2A',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#FFFFFF0D',
  },
  customTitleLabel: {
    fontSize: 13,
    color: '#FFFFFFCC',
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  customTitleContainer: {
    backgroundColor: '#181A2A',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 24,
  },
  customTitlePlaceholder: {
    fontSize: 16,
    color: '#FFFFFF66',
  },
  footerText: {
    fontSize: 13,
    color: '#FFFFFF99',
    lineHeight: 18,
  },
  loadingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
