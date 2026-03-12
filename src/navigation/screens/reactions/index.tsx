import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, ScrollView, StyleSheet, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from 'store/redux/reelDataSlice';
import type { RootStackScreenProps } from 'types/navigation';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import IconButton from 'components/icon-button';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import { RadioOptionItem, type RadioOption } from 'components/chat/atoms/radio-option-item';
import { REACTION_EMOJI_OPTIONS } from 'components/chat/constants/reaction-emojis';
import { updateReactions, getGroup, getGroupReactionSettings, addAllowedReaction, removeAllowedReaction } from 'services/chat/groups';
import { updateGroupPermissions } from 'store/redux/chatSlice';
import useUser from 'store/user';
import { useChat } from 'hooks/useChat';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';

const REACTION_OPTIONS: RadioOption[] = [
  { label: 'All reactions', value: 'all' },
  { label: 'Some reactions', value: 'some' },
  { label: 'No reactions', value: 'none' },
];

const EMOJI_OPTIONS = REACTION_EMOJI_OPTIONS;

function applyReactionsToState(
  reactions: { enabled?: boolean; mode?: 'ALL' | 'SOME' | 'NONE'; allowed_reactions?: string[] } | undefined
): { selectedValue: 'all' | 'some' | 'none'; emojiStates: Record<string, boolean> } {
  if (!reactions?.enabled || reactions.mode === 'NONE') {
    return {
      selectedValue: 'none',
      emojiStates: Object.fromEntries(EMOJI_OPTIONS.map(e => [e.id, false])),
    };
  }
  if (reactions.mode === 'SOME') {
    const allowed = reactions.allowed_reactions || [];
    return {
      selectedValue: 'some',
      emojiStates: Object.fromEntries(EMOJI_OPTIONS.map(e => [e.id, allowed.includes(e.emoji)])),
    };
  }
  return {
    selectedValue: 'all',
    emojiStates: Object.fromEntries(EMOJI_OPTIONS.map(e => [e.id, true])),
  };
}

function ReactionsScreen({ route, navigation }: RootStackScreenProps<'Reactions'>) {
  const { groupId } = route.params || {};
  const user = useUser(state => state.user);
  const dispatch = useDispatch();
  const { subscribeToWebSocket } = useChat();

  const groupReactionsFromStore = useSelector((state: RootState) =>
    groupId ? state.chat?.permissionsByGroup?.[groupId]?.reactions : undefined
  );

  const initialFromStore = useMemo(
    () => (groupReactionsFromStore ? applyReactionsToState(groupReactionsFromStore) : null),
    [groupReactionsFromStore]
  );

  const [selectedValue, setSelectedValue] = useState<'all' | 'some' | 'none'>(
    () => initialFromStore?.selectedValue ?? 'none'
  );
  const [emojiStates, setEmojiStates] = useState<Record<string, boolean>>(
    () => initialFromStore?.emojiStates ?? Object.fromEntries(EMOJI_OPTIONS.map(e => [e.id, false]))
  );
  const [isLoading, setIsLoading] = useState(() => !groupReactionsFromStore);
  const [isUpdating, setIsUpdating] = useState(false);
  const [hasSyncedFromStore, setHasSyncedFromStore] = useState(() => !!groupReactionsFromStore);

  useEffect(() => {
    if (!groupId || hasSyncedFromStore || groupReactionsFromStore === undefined) return;
    const { selectedValue: sv, emojiStates: es } = applyReactionsToState(groupReactionsFromStore);
    setSelectedValue(sv);
    setEmojiStates(es);
    setHasSyncedFromStore(true);
    setIsLoading(false);
  }, [groupId, groupReactionsFromStore, hasSyncedFromStore]);

  useEffect(() => {
    if (!groupId) return;

    const unsubscribe = subscribeToWebSocket('reactions_updated', (event) => {
      if (event.type !== 'reactions_updated') return;
      const ev = event as {
        type: 'reactions_updated';
        group_id: string;
        reactions_enabled: boolean;
        reactions_mode: 'ALL' | 'SOME' | 'NONE';
      };
      if (String(ev.group_id) !== String(groupId)) return;

      showSuccessToast('Reaction updated');

      dispatch(updateGroupPermissions({
        groupId: ev.group_id,
        reactions: { enabled: ev.reactions_enabled, mode: ev.reactions_mode },
      }));

      getGroupReactionSettings(groupId).then((res) => {
        if (res.success && res.settings) {
          const { reactions_enabled, reactions_mode, allowed_reactions = [] } = res.settings;
          if (!reactions_enabled || reactions_mode === 'NONE') {
            setSelectedValue('none');
            setEmojiStates(Object.fromEntries(EMOJI_OPTIONS.map(e => [e.id, false])));
          } else if (reactions_mode === 'SOME') {
            setSelectedValue('some');
            setEmojiStates(
              Object.fromEntries(EMOJI_OPTIONS.map(e => [e.id, allowed_reactions.includes(e.emoji)]))
            );
          } else {
            setSelectedValue('all');
            setEmojiStates(Object.fromEntries(EMOJI_OPTIONS.map(e => [e.id, true])));
          }
        }
      });
    });

    return unsubscribe;
  }, [groupId, dispatch, subscribeToWebSocket]);

  // Only fetch from API when we don't have reaction data in the store (e.g. user opened Reactions without opening Messages first)
  useEffect(() => {
    if (!groupId || !user?.id) return;
    if (groupReactionsFromStore !== undefined) {
      getGroup(groupId)
        .then((groupRes) => {
          if (!groupRes.success || !groupRes.group) return;
          const userId = user.id.toString();
          const isOwner = groupRes.group.owner_id === userId;
          const isAdmin = groupRes.group.admin_ids?.some(id => id.toString() === userId);
          if (!isOwner && !isAdmin) {
            Alert.alert('Access Denied', 'Only admins and creators can update reaction settings.');
            navigation.goBack();
            return;
          }
          if (!hasSyncedFromStore) {
            const { selectedValue: sv, emojiStates: es } = applyReactionsToState(groupReactionsFromStore);
            setSelectedValue(sv);
            setEmojiStates(es);
            setHasSyncedFromStore(true);
          }
          setIsLoading(false);
        })
        .catch(() => {
          setIsLoading(false);
        });
      return;
    }

    const load = async () => {
      setIsLoading(true);
      try {
        const [groupRes, settingsRes] = await Promise.all([
          getGroup(groupId),
          getGroupReactionSettings(groupId),
        ]);

        if (!groupRes.success || !groupRes.group) return;

        const userId = user.id.toString();
        const isOwner = groupRes.group.owner_id === userId;
        const isAdmin = groupRes.group.admin_ids?.some(id => id.toString() === userId);

        if (!isOwner && !isAdmin) {
          Alert.alert('Access Denied', 'Only admins and creators can update reaction settings.');
          navigation.goBack();
          return;
        }

        if (settingsRes.success && settingsRes.settings) {
          const { reactions_enabled, reactions_mode, allowed_reactions = [] } = settingsRes.settings;

          if (!reactions_enabled || reactions_mode === 'NONE') {
            setSelectedValue('none');
            setEmojiStates(Object.fromEntries(EMOJI_OPTIONS.map(e => [e.id, false])));
          } else if (reactions_mode === 'SOME') {
            setSelectedValue('some');
            setEmojiStates(
              Object.fromEntries(EMOJI_OPTIONS.map(e => [e.id, allowed_reactions.includes(e.emoji)]))
            );
          } else {
            setSelectedValue('all');
            setEmojiStates(Object.fromEntries(EMOJI_OPTIONS.map(e => [e.id, true])));
          }
        }
      } catch {
        Alert.alert('Error', 'Failed to load reaction settings.');
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, [groupId, user?.id, navigation, groupReactionsFromStore, hasSyncedFromStore]);

  const handleSelect = useCallback(
    async (value: string) => {
      const mode = value as 'all' | 'some' | 'none';
      if (!groupId || isUpdating || mode === selectedValue || !['all', 'some', 'none'].includes(value)) return;

      setIsUpdating(true);
      try {
        const response = await updateReactions(groupId, {
          reactions_enabled: mode !== 'none',
          reactions_mode: mode.toUpperCase() as 'ALL' | 'SOME' | 'NONE',
        });

        if (response.success) {
          setSelectedValue(mode);
          dispatch(updateGroupPermissions({
            groupId,
            reactions: {
              enabled: mode !== 'none',
              mode: mode.toUpperCase() as 'ALL' | 'SOME' | 'NONE',
            },
          }));
        } else {
          Alert.alert('Error', 'Failed to update reaction settings.');
        }
      } catch (e: any) {
        Alert.alert('Error', e?.response?.data?.message || 'Failed to update reaction settings.');
      } finally {
        setIsUpdating(false);
      }
    },
    [groupId, isUpdating, selectedValue, dispatch]
  );

  const handleToggleEmoji = useCallback(
    async (id: string) => {
      if (isUpdating || selectedValue !== 'some' || !groupId) return;

      const option = EMOJI_OPTIONS.find(o => o.id === id);
      if (!option) return;

      const isAdding = !emojiStates[id];
      setIsUpdating(true);

      try {
        if (isAdding) {
          const response = await addAllowedReaction(groupId, option.emoji);
          if (response.success) {
            setEmojiStates(prev => ({ ...prev, [id]: true }));
            const newAllowed = EMOJI_OPTIONS.filter(e =>
              e.id === id ? true : emojiStates[e.id]
            ).map(e => e.emoji);
            dispatch(updateGroupPermissions({
              groupId,
              reactions: {
                enabled: true,
                mode: 'SOME',
                allowed_reactions: newAllowed,
              },
            }));
            showSuccessToast('Reaction added');
          } else {
            showErrorToast('Failed to add reaction');
          }
        } else {
          const response = await removeAllowedReaction(groupId, option.emoji);
          if (response.success) {
            setEmojiStates(prev => ({ ...prev, [id]: false }));
            const newAllowed = EMOJI_OPTIONS.filter(e =>
              e.id !== id && emojiStates[e.id]
            ).map(e => e.emoji);
            dispatch(updateGroupPermissions({
              groupId,
              reactions: {
                enabled: true,
                mode: 'SOME',
                allowed_reactions: newAllowed,
              },
            }));
            showSuccessToast('Reaction removed');
          } else {
            showErrorToast('Failed to remove reaction');
          }
        }
      } catch (e: any) {
        const msg = e?.response?.data?.message || (isAdding ? 'Failed to add reaction' : 'Failed to remove reaction');
        showErrorToast(msg);
      } finally {
        setIsUpdating(false);
      }
    },
    [groupId, isUpdating, selectedValue, emojiStates, dispatch]
  );

  const descriptionText = useMemo(() => {
    switch (selectedValue) {
      case 'some':
        return 'Members of the group can use only certain approved emoji as reactions to messages.';
      case 'none':
        return "Members of the group can't add any reactions to messages.";
      default:
        return 'Members of the group can use any emoji as reactions to messages.';
    }
  }, [selectedValue]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bottomSheetBg }} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bottomSheetBg} />



      <ScrollView  showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View className="flex-row items-center justify-between px-4 pt-5">
            <IconButton onPress={navigation.goBack}>
              <ArrowLeftIcon width={22} height={22} color="white" />
            </IconButton>
            <View style={styles.headerTitle} >
              <TextPrimary style={styles.headerText}>Reactions</TextPrimary>
            </View>
          </View>
        </View>
        <TextSecondary className="px-4 pt-8" style={styles.sectionHeading}>AVAILABLE REACTIONS</TextSecondary>

        <View className="mx-4" style={styles.radioOptionsWrapper}>
          {REACTION_OPTIONS.map((option, i) => (
            <RadioOptionItem
              key={option.value}
              option={option}
              checked={selectedValue === option.value}
              onPress={handleSelect}
              showDivider={i < REACTION_OPTIONS.length - 1}
              disabled={isLoading || isUpdating}
            />
          ))}
        </View>

        <TextSecondary className="mx-4" style={styles.descriptionText}>{descriptionText}</TextSecondary>

        {selectedValue === 'some' && (
          <View className="mx-4" style={styles.emojiListContainer}>
            {EMOJI_OPTIONS.map(({ id, emoji, label }) => (
              <View key={id} style={styles.emojiItem}>
                <View style={styles.emojiContent}>
                  <TextPrimary style={styles.emoji}>{emoji}</TextPrimary>
                  <TextPrimary style={styles.emojiLabel}>{label}</TextPrimary>
                </View>
                <Switch
                  value={emojiStates[id]}
                  onValueChange={() => handleToggleEmoji(id)}
                  trackColor={{ false: '#3E3E3E', true: COLORS.red }}
                  thumbColor={COLORS.white}
                  ios_backgroundColor="#3E3E3E"
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default ReactionsScreen;

const styles = StyleSheet.create({
  header: { backgroundColor: COLORS.bottomSheetBg },
  headerTitle: { flex: 1, alignItems: 'center', marginRight: 22 },
  headerText: { fontSize: 18, fontWeight: '600', color: 'white' },
  contentContainer: { paddingHorizontal: 16, paddingTop: 30, paddingBottom: 32 },
  sectionHeading: {
    fontSize: 13,
    color: '#FFFFFFCC',
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  radioOptionsWrapper: {
    borderRadius: 16,
    backgroundColor: '#181A2A',
    overflow: 'hidden',
    marginBottom: 16,
  },
  descriptionText: {
    fontSize: 13,
    color: '#FFFFFF99',
    lineHeight: 18,
    marginBottom: 24,
  },
  emojiListContainer: {
    backgroundColor: '#181A2A',
    borderRadius: 16,
    paddingVertical: 8,
  },
  emojiItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  emojiContent: { flexDirection: 'row', alignItems: 'center', flex: 1, paddingVertical: 10 },
  emoji: { fontSize: 20, marginRight: 12, },
  emojiLabel: { fontSize: 16, color: 'white' },
});
