import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Share,
  ActivityIndicator,
  Alert,
  Modal,
  StatusBar,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import type { RootStackScreenProps } from 'types/navigation';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import IconButton from 'components/icon-button';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import LinkIcon from 'assets/svgs/link-icon.svg';
import { getGroup, getInviteLinks, updateGroupType } from 'services/chat/groups';
import { setInviteLinks } from 'store/redux/chatSlice';
import type { RootState } from 'store/redux/reelDataSlice';
import { useChat } from 'hooks/useChat';
import { RadioOption, RadioOptionItem } from 'components/chat/atoms/radio-option-item';
import HorizontalThreeDotsIcon from 'assets/svgs/horizontal-menu.svg';
import { ForwardScreen } from 'components/chat/organisms/forward-screen';
import { useShareableContacts } from 'hooks/useShareableContacts';

type Props = RootStackScreenProps<'GroupType'>;

const GROUP_TYPE_OPTIONS: RadioOption[] = [
  { label: 'Public', value: 'public' },
  { label: 'Private', value: 'private' },
];

function GroupTypeScreen({ route, navigation }: Props) {
  const { groupId, chatId } = route.params || {};
  const activeGroupId = groupId || chatId || '';
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const { updateChat } = useChat();

  const storeLinks = useSelector((state: RootState) =>
    activeGroupId ? state.chat?.inviteLinksByGroup?.[activeGroupId] ?? [] : []
  );

  const [isPublic, setIsPublic] = useState<boolean | null>(null);
  const [restrictSavingContent, setRestrictSavingContent] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isShareModalVisible, setIsShareModalVisible] = useState(false);
  const { contacts: shareableContacts, loading: shareableLoading, ensureLoaded: ensureShareableLoaded } = useShareableContacts();

  useEffect(() => {
    if (isShareModalVisible) ensureShareableLoaded();
  }, [isShareModalVisible, ensureShareableLoaded]);

  const selectedValue = isPublic === true ? 'public' : 'private';

  const primaryLinkItem = useMemo(() => {
    return (
      storeLinks.find(l => l.is_default && l.is_active && !l.revoked_at) ||
      storeLinks.find(l => l.is_active && !l.revoked_at) ||
      null
    );
  }, [storeLinks]);

  const primaryLink = useMemo(
    () => primaryLinkItem?.invite_url || primaryLinkItem?.invite_code || '',
    [primaryLinkItem]
  );

  const loadInviteLinks = useCallback(
    async (force?: boolean) => {
      if (!activeGroupId) return;
      if (!force && storeLinks.length > 0) return;

      try {
        const response = await getInviteLinks(activeGroupId);
        if (response.success && response.links) {
          dispatch(setInviteLinks({ groupId: activeGroupId, links: response.links }));
        }
      } catch (error: any) {
        if (error?.response?.status !== 403) {
          Alert.alert('Error', error?.response?.data?.message || 'Failed to load invite links.');
        }
      }
    },
    [activeGroupId, dispatch, storeLinks.length]
  );

  const handleManageInviteLinks = useCallback(() => {
    navigation.navigate('InviteLinks', { groupId, chatId });
  }, [navigation, groupId, chatId]);

  useEffect(() => {
    if (!activeGroupId) return;

    let isMounted = true;

    const load = async () => {
      setIsLoading(true);
      try {
        const [groupRes] = await Promise.all([
          getGroup(activeGroupId),
          loadInviteLinks(false),
        ]);

        if (!isMounted) return;

        if (groupRes.success && groupRes.group) {
          const g: any = groupRes.group;

          setIsPublic(Boolean(g.is_public));
          setRestrictSavingContent(Boolean(g.restrict_saving_content));

          updateChat(activeGroupId, {
            isPublic: Boolean(g.is_public),
            restrictSavingContent: Boolean(g.restrict_saving_content),
            requiresApproval: Boolean(g.requires_approval),
            slug: g.slug,
          });
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, [activeGroupId, updateChat, loadInviteLinks]);

  const handleBack = () => navigation.goBack();

  const handleSelect = useCallback(
    async (value: 'public' | 'private') => {
      if (!activeGroupId) return;

      const nextIsPublic = value === 'public';
      if (nextIsPublic === isPublic) return;

      setIsSaving(true);
      try {
        const res = await updateGroupType(activeGroupId, {
          is_public: nextIsPublic,
          restrict_saving_content: restrictSavingContent,
        });

        if (!res.success) {
          Alert.alert('Error', res.message || 'Failed to update group type.');
          return;
        }

        setIsPublic(nextIsPublic);
        updateChat(activeGroupId, { isPublic: nextIsPublic });
      } catch (e: any) {
        Alert.alert('Error', e?.message || 'Failed to update group type.');
      } finally {
        setIsSaving(false);
      }
    },
    [activeGroupId, isPublic, restrictSavingContent, updateChat]
  );

  const handleToggleRestrictSaving = useCallback(
    async (value: boolean) => {
      if (!activeGroupId || value === restrictSavingContent) return;

      setIsSaving(true);
      try {
        const res = await updateGroupType(activeGroupId, {
          is_public: isPublic ?? false,
          restrict_saving_content: value,
        });

        if (!res.success) {
          Alert.alert('Error', res.message || 'Failed to update setting.');
          return;
        }

        setRestrictSavingContent(value);
        updateChat(activeGroupId, { restrictSavingContent: value });
      } catch (e: any) {
        Alert.alert('Error', e?.message || 'Failed to update setting.');
      } finally {
        setIsSaving(false);
      }
    },
    [activeGroupId, isPublic, restrictSavingContent, updateChat]
  );

  const handleShareLink = () => {
    if (!primaryLink) {
      Alert.alert('No invite link', 'Create an invite link first.');
      return;
    }
    Share.share({ message: primaryLink });
  };


  const handleOpenLinkOptions = useCallback(() => {
    // setLinkOptionsModalVisible(true);
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bottomSheetBg }} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bottomSheetBg} />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <IconButton onPress={handleBack}>
            <ArrowLeftIcon color="white" width={22} height={22} />
          </IconButton>
          <TextPrimary style={styles.headerTitle}>Group Type</TextPrimary>
          <View style={{ width: 40 }} />
        </View>

        <TextSecondary style={styles.sectionLabel}>GROUP TYPE</TextSecondary>

        <View style={{
          borderRadius: 16,
          backgroundColor: '#181A2A',
          overflow: 'hidden',
        }}>
          {GROUP_TYPE_OPTIONS.map((option, i) => (
            <RadioOptionItem
              key={option.value}
              option={option}
              checked={selectedValue === option.value}
              onPress={() => handleSelect(option.value as 'public' | 'private')}
              showDivider={i < GROUP_TYPE_OPTIONS.length - 1}
              disabled={isLoading || isSaving}
            />
          ))}
        </View>

        <TextSecondary style={styles.helperText}>
          Private groups can only be joined if you were invited or have an invite link.
        </TextSecondary>


        {/* Invite Link Section */} <TextSecondary style={[styles.sectionLabel, { marginTop: 32 }]}>INVITE LINK</TextSecondary>
        <View style={styles.card}>

          <View style={styles.linkDetailLinkContainer}>
            <View style={styles.inviteLinkRow}>
              <TextPrimary style={primaryLink ? styles.inviteLinkText : styles.inviteLinkPlaceholder} numberOfLines={1} >
                {primaryLink || 'No invite link yet'} </TextPrimary>
            </View>
              <TouchableOpacity
                onPress={handleOpenLinkOptions}
                activeOpacity={0.7}
                style={styles.linkDetailOptionsButton}
              >
                <HorizontalThreeDotsIcon width={20} height={20} color={COLORS.white} />
              </TouchableOpacity>

          </View>



         
          <TouchableOpacity style={styles.shareButton} activeOpacity={0.7} onPress={handleShareLink} >
            <TextPrimary style={styles.shareButtonText}>Share Link</TextPrimary>
          </TouchableOpacity>
          <TextSecondary style={styles.joinedText}>
            {primaryLink ? 'No one joined yet' : 'Create an invite link to start inviting people.'} </TextSecondary>
        </View>
        <TextSecondary style={styles.helperText}>
          People can join your group by following this link. You can revoke the link at any time.
        </TextSecondary>

        <View style={[styles.card, { marginTop: 24 }]}> <TouchableOpacity style={styles.manageRow} activeOpacity={0.7} onPress={handleManageInviteLinks} > 
          <View style={styles.manageIconContainer}>
             <LinkIcon width={20} height={20} color={COLORS.white} /> 
             </View> 
             <TextPrimary style={styles.manageTitle}>Manage Invite Links</TextPrimary> 
             </TouchableOpacity>
              </View>

              <TextSecondary style={styles.infoText}>
          You can create additional invite links that are limited by time, number of users, or require a paid subscription.
        </TextSecondary>

        <TextSecondary style={[styles.sectionLabel, { marginTop: 32 }]}>
          FORWARDING FROM THIS GROUP
        </TextSecondary>

        <View style={styles.card}>
          <View style={styles.restrictRow}>
            <View style={{ flex: 1 }}>
              <TextPrimary style={styles.restrictTitle}>Restrict Saving Content</TextPrimary>
              <TextSecondary style={styles.restrictSubtitle}>
                Members will not be able to copy or forward content.
              </TextSecondary>
            </View>
            <Switch
              value={restrictSavingContent}
              onValueChange={handleToggleRestrictSaving}
              trackColor={{ false: '#444', true: COLORS.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>
      </ScrollView>

      <ForwardScreen
        visible={isShareModalVisible}
        onClose={() => setIsShareModalVisible(false)}
        onSend={(ids) => {
          console.log('[GroupType] Share link to contacts:', ids);
          setIsShareModalVisible(false);
        }}
        title="Share"
        showExternalShareRow
        shareUrl={primaryLink}
        contacts={shareableLoading ? null : (shareableContacts ?? [])}
      />

      <Modal visible={isLoading || isSaving} transparent animationType="fade">
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="large" color={COLORS.white} />
          <TextPrimary style={styles.loaderOverlayText}>
            {isLoading ? 'Loading group type…' : 'Saving changes…'}
          </TextPrimary>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default GroupTypeScreen;

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
  },
  sectionLabel: {
    marginTop: 16,
    marginBottom: 8,
    fontSize: 12,
    color: '#FFFFFF99',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: '#181A2A',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#FFFFFF0D',
    marginVertical: 8,
  },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.white,
  },
  typeDescription: {
    marginTop: 4,
    fontSize: 13,
    color: '#FFFFFF99',
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFFFFF66',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  radioInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.primary,
  },
  helperText: {
    marginTop: 2,
    fontSize: 13,
    color: '#FFFFFF66',
    marginHorizontal: 6
  },
  linkDetailLinkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#181A2A',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FFFFFF1A',
  },
  inviteLinkRow: {
    flex: 1,
    fontSize: 16,
    color: COLORS.white,
    fontFamily: 'Inter',
    padding: 0,
    margin: 0,
  },

  linkDetailOptionsButton: {
    padding: 4,
    marginLeft: 8,
  },

  inviteLinkText: {
    color: COLORS.white,
    fontSize: 14,
  },
  inviteLinkPlaceholder: {
    color: '#FFFFFF66',
    fontSize: 14,
  },
  shareButton: {
    borderRadius: 12,
    backgroundColor: '#FFFFFF0D',
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 8,
  },
  shareButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '500',
  },
  joinedText: {
    marginTop: 4,
    fontSize: 13,
    color: '#FFFFFF66',
    textAlign: 'center',
  },
  manageRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  manageIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  manageTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.white,
  },
  infoText: {
    fontSize: 13,
    color: '#FFFFFF66',
    lineHeight: 18,
    marginTop: 3,
    marginHorizontal: 6
  },
  restrictRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  restrictTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.white,
  },
  restrictSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: '#FFFFFF99',
  },
  loaderOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderOverlayText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.white,
  },
});

