import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from 'store/redux/reelDataSlice';
import type { RootStackScreenProps } from 'types/navigation';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import IconButton from 'components/icon-button';
import { Avatar } from 'components/chat/atoms/avatar';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import MinusCircleIcon from 'assets/svgs/minus-circle.svg';
import UserGroupIcon from 'assets/svgs/user-group-icon.svg';
import { getRemovedMembers } from 'services/chat/groups';
import {
  setRemovedUsersForGroup,
  setRemovedUsersLoadedForGroup,
  type RemovedUser,
} from 'store/redux/chatSlice';

const EMPTY_REMOVED_USERS: RemovedUser[] = [];

function RemovedUsersScreen({
  route,
  navigation,
}: RootStackScreenProps<'RemovedUsers'>) {
  const { groupId, chatId } = route.params || {};
  const activeGroupId = groupId || chatId;
  const [isEditMode, setIsEditMode] = useState(false);
  const fetchStartedRef = useRef(false);

  const removedUsers = useSelector((state: RootState) => {
    if (!activeGroupId) return EMPTY_REMOVED_USERS;
    const list = state.chat?.removedUsersByGroup?.[activeGroupId];
    return list ?? EMPTY_REMOVED_USERS;
  });
  const loaded = useSelector((state: RootState) =>
    activeGroupId ? state.chat?.removedUsersLoadedByGroup?.[activeGroupId] ?? false : false
  );
  const [isLoading, setIsLoading] = useState(!loaded);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!activeGroupId) {
      setIsLoading(false);
      return;
    }
    fetchStartedRef.current = false;
  }, [activeGroupId]);

  useEffect(() => {
    if (!activeGroupId) return;
    if (loaded) {
      setIsLoading(false);
      return;
    }
    if (fetchStartedRef.current) return;
    fetchStartedRef.current = true;
    setIsLoading(true);
    getRemovedMembers(activeGroupId)
      .then((res) => {
        const users: RemovedUser[] = (res.removed_members ?? []).map((m) => ({
          id: m.user_id,
          name: m.username || 'Unknown',
          avatar: m.avatar,
          removedBy: m.removed_by_username || 'Admin',
          removedAt: m.removed_at,
        }));
        dispatch(setRemovedUsersForGroup({ groupId: activeGroupId, users }));
      })
      .catch(() => {
        dispatch(setRemovedUsersLoadedForGroup({ groupId: activeGroupId, loaded: true }));
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [activeGroupId, loaded, dispatch]);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleEdit = useCallback(() => {
    setIsEditMode(true);
  }, []);

  const handleSave = useCallback(() => {
    setIsEditMode(false);
  }, []);

  const handleRemoveUser = useCallback(() => {
    const removedIds = removedUsers.map((u) => u.id);
    navigation.navigate('AddUsers', {
      groupId,
      chatId,
      mode: 'remove',
      removedUserIds: removedIds,
    });
  }, [navigation, groupId, chatId, removedUsers]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bottomSheetBg} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <IconButton onPress={handleBack}>
            <ArrowLeftIcon color="white" width={22} height={22} />
          </IconButton>
          <View style={styles.headerTitle}>
            <TextPrimary style={styles.headerTitleText} className="text-white">
              Removed Users
            </TextPrimary>
          </View>
          {isEditMode ? (
            <TouchableOpacity onPress={handleSave} activeOpacity={0.7}>
              <TextPrimary style={styles.saveButton} className="text-white">
                Save
              </TextPrimary>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={handleEdit} activeOpacity={0.7}>
              <TextPrimary style={styles.editButton} className="text-white">
                Edit
              </TextPrimary>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Remove user button */}
        <TouchableOpacity
          style={styles.removeUserButton}
          onPress={handleRemoveUser}
          activeOpacity={0.7}
        >
          <View style={styles.removeUserIcon}>
            <UserGroupIcon width={20} height={20} color={COLORS.white} />
          </View>
          <TextPrimary style={styles.removeUserText} className="text-white">
            Remove user
          </TextPrimary>
        </TouchableOpacity>

        <TextSecondary style={styles.infoText}>
          Users removed from the group by admins can't rejoin via invite links.
        </TextSecondary>

        {/* Removed Users List */}
        {removedUsers.length > 0 && (
          <>
            <TextSecondary style={styles.sectionHeading}>
              REMOVED USERS
            </TextSecondary>

            <View style={styles.removedUsersContainer}>
              {removedUsers.map((user, idx) => (
                <View key={user.id}>
                  <View style={styles.removedUserItem}>
                  {isEditMode && (
                    <TouchableOpacity
                      style={styles.removedUserIconContainer}
                      activeOpacity={0.7}
                    >
                      <MinusCircleIcon width={20} height={20} color={COLORS.white} />
                    </TouchableOpacity>
                  )}
                    <Avatar
                      uri={user.avatar}
                      size={32}
                      name={user.name}
                    />
                    <View style={styles.removedUserInfo}>
                      <TextPrimary
                        style={styles.removedUserName}
                        className="text-white"
                      >
                        {user.name}
                      </TextPrimary>
                      <TextSecondary style={styles.removedByText}>
                        Removed by {user.removedBy}
                      </TextSecondary>
                    </View>
                  </View>
                  {idx !== removedUsers.length - 1 && (
                    <View style={styles.separator} />
                  )}
                </View>
              ))}
            </View>
          </>
        )}

        {isLoading && (
          <View style={styles.emptyContainer}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <TextSecondary style={[styles.emptyText, { marginTop: 12 }]}>
              Loading removed users...
            </TextSecondary>
          </View>
        )}
        {!isLoading && removedUsers.length === 0 && (
          <View style={styles.emptyContainer}>
            <TextSecondary style={styles.emptyText}>
              No removed users
            </TextSecondary>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default RemovedUsersScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bottomSheetBg,
  },
  header: {
    backgroundColor: COLORS.bottomSheetBg,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitleText: {
    fontSize: 20,
    fontWeight: '500',
  },
  editButton: {
    fontSize: 16,
    fontWeight: '500',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  removeUserButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#181A2A',
    borderRadius: 16,
    marginHorizontal: 16,
    paddingHorizontal:16,
    marginTop: 16,
    height:64
  },
  removeUserIcon: {
    marginRight: 12,
  },
  removeUserText: {
    fontSize: 16,
    fontWeight: '500',
  },
  infoText: {
    fontSize: 13,
    color: '#FFFFFF66',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 18,
  },
  sectionHeading: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    color: '#FFFFFF66',
    marginHorizontal: 16,
    marginBottom: 12,
  },
  removedUsersContainer: {
    backgroundColor: '#181A2A',
    borderRadius: 16,
    marginHorizontal:12,
  },
  removedUserItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  removedUserIconContainer: {
    width: 20,
    height: 20,
    borderRadius: 14,
    backgroundColor: '#FF8000',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  removedUserInfo: {
    flex: 1,
    marginLeft: 12,
  },
  removedUserName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  removedByText: {
    fontSize: 14,
    color: '#FFFFFF66',
  },
  separator: {
    height: 1,
    backgroundColor: '#FFFFFF1A',
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#FFFFFF66',
  },
});
