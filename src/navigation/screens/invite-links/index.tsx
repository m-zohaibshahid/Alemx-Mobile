import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Share,
  Platform,
  Modal,
  Pressable,
  Switch,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import Slider from '@react-native-community/slider';
import type { RootStackScreenProps } from 'types/navigation';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import IconButton from 'components/icon-button';
import { Avatar } from 'components/chat/atoms/avatar';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import HorizontalThreeDotsIcon from 'assets/svgs/horizontal-menu.svg';
import PlusIcon from 'assets/svgs/plus.svg';
import DeleteIcon from 'assets/svgs/deleteAccountIcon.svg';
import LinkIcon from 'assets/svgs/link-icon.svg';
import Clipboard from '@react-native-clipboard/clipboard';
import { createInviteLink, getInviteLinks, revokeInviteLink } from 'services/chat/groups';
import type { InviteLinkItem } from 'services/chat/groups';
import { setInviteLinks, addInviteLink } from 'store/redux/chatSlice';
import type { RootState } from 'store/redux/reelDataSlice';
import { ForwardScreen } from 'components/chat/organisms/forward-screen';
import { useShareableContacts } from 'hooks/useShareableContacts';

interface RevokedLink {
  id: string;
  link: string;
  subtitle: string;
  createdBy?: {
    name: string;
    avatar?: string;
  };
  createdAt?: string;
}

function mapInviteLinkToRevoked(item: InviteLinkItem): RevokedLink {
  const displayLink = item.invite_url || item.invite_code || '';
  return {
    id: item.id,
    link: displayLink,
    subtitle: item.revoked_at ? 'Revoked' : 'Active',
    createdAt: item.created_at
      ? new Date(item.created_at).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
      : undefined,
  };
}

function InviteLinksScreen({ route, navigation }: RootStackScreenProps<'InviteLinks'>) {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const { groupId, chatId } = route.params || {};
  const activeGroupId = groupId || chatId;

  const storeLinks = useSelector((state: RootState) =>
    activeGroupId ? state.chat?.inviteLinksByGroup?.[activeGroupId] ?? [] : []
  );

  const [isLoadingLinks, setIsLoadingLinks] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [revokedLinkToDelete, setRevokedLinkToDelete] = useState<RevokedLink | null>(null);
  const [linkDetailModalVisible, setLinkDetailModalVisible] = useState(false);
  const [linkOptionsModalVisible, setLinkOptionsModalVisible] = useState(false);
  const [selectedLink, setSelectedLink] = useState<RevokedLink | null>(null);
  const [selectedLinkItem, setSelectedLinkItem] = useState<InviteLinkItem | null>(null);
  const [editingLink, setEditingLink] = useState<InviteLinkItem | null>(null);
  const [createLinkModalVisible, setCreateLinkModalVisible] = useState(false);
  const [isRevokingLink, setIsRevokingLink] = useState(false);
  const [isCreatingLink, setIsCreatingLink] = useState(false);
  const [isShareModalVisible, setIsShareModalVisible] = useState(false);

  // Create Link Form State
  const [linkName, setLinkName] = useState('');
  const [requestAdminApproval, setRequestAdminApproval] = useState(false);
  const [timeLimitIndex, setTimeLimitIndex] = useState(3); // 0: 1 hour, 1: 1 day, 2: 1 week, 3: No limit
  const [userLimitIndex, setUserLimitIndex] = useState(3); // 0: 1, 1: 10, 2: 100, 3: No limit

  const primaryLinkItem = storeLinks.find(l => l.is_default && l.is_active && !l.revoked_at)
    || storeLinks.find(l => l.is_active && !l.revoked_at);
  const primaryLink = primaryLinkItem?.invite_url || primaryLinkItem?.invite_code || '';

  const revokedLinks: RevokedLink[] = useMemo(
    () =>
      storeLinks
        .filter(l => l.revoked_at != null)
        .map(mapInviteLinkToRevoked),
    [storeLinks]
  );

  const additionalLinks = useMemo(
    () =>
      storeLinks.filter(
        l => !l.is_default && l.is_active && !l.revoked_at
      ),
    [storeLinks]
  );

  const { contacts: shareableContacts, loading: shareableLoading, ensureLoaded: ensureShareableLoaded } = useShareableContacts();

  useEffect(() => {
    if (isShareModalVisible) ensureShareableLoaded();
  }, [isShareModalVisible, ensureShareableLoaded]);

  const fetchInviteLinks = useCallback(async () => {
    if (!activeGroupId) return;
    setIsLoadingLinks(true);
    try {
      const response = await getInviteLinks(activeGroupId);
      if (response.success && response.links) {
        dispatch(setInviteLinks({ groupId: activeGroupId, links: response.links }));
      }
    } catch (error: any) {
      if (error?.response?.status !== 403) {
        Alert.alert('Error', error?.response?.data?.message || 'Failed to load invite links.');
      }
    } finally {
      setIsLoadingLinks(false);
    }
  }, [activeGroupId, dispatch]);

  useFocusEffect(
    useCallback(() => {
      if (activeGroupId) {
        fetchInviteLinks();
      }
    }, [activeGroupId, fetchInviteLinks])
  );

  const handleShareLink = useCallback(async () => {
    if (!primaryLink) return;
    try {
      const shareUrl = primaryLink.startsWith('http')
        ? primaryLink
        : `https://${primaryLink}`;
      if (Platform.OS === 'ios' || Platform.OS === 'android') {
        await Share.share({
          message: shareUrl,
          title: 'Invite link',
          url: Platform.OS === 'ios' ? shareUrl : undefined,
        });
      }
    } catch (error) {
      if ((error as { message?: string })?.message !== 'User did not share') {
        console.warn('Share failed:', error);
      }
    }
  }, [primaryLink]);

  const handleCreateNewLink = useCallback(() => {
    setEditingLink(null);
    setCreateLinkModalVisible(true);
  }, []);

  const openCreateModalForEdit = useCallback((link: InviteLinkItem) => {
    setLinkDetailModalVisible(false);
    setEditingLink(link);
    setCreateLinkModalVisible(true);
  }, []);

  const applyEditingLinkToForm = useCallback((link: InviteLinkItem) => {
    if (link.expires_at) {
      const exp = new Date(link.expires_at);
      const now = new Date();
      const diffMs = exp.getTime() - now.getTime();
      const oneHour = 60 * 60 * 1000;
      const oneDay = 24 * oneHour;
      const oneWeek = 7 * oneDay;
      if (diffMs <= oneHour + 60000) setTimeLimitIndex(0);
      else if (diffMs <= oneDay + 60000) setTimeLimitIndex(1);
      else if (diffMs <= oneWeek + 60000) setTimeLimitIndex(2);
      else setTimeLimitIndex(3);
    } else {
      setTimeLimitIndex(3);
    }
    if (link.max_uses === 0) setUserLimitIndex(3);
    else if (link.max_uses === 1) setUserLimitIndex(0);
    else if (link.max_uses === 10) setUserLimitIndex(1);
    else if (link.max_uses === 100) setUserLimitIndex(2);
    else setUserLimitIndex(3);
  }, []);

  useEffect(() => {
    if (createLinkModalVisible && editingLink) {
      applyEditingLinkToForm(editingLink);
    }
    if (!createLinkModalVisible) {
      setEditingLink(null);
    }
  }, [createLinkModalVisible, editingLink, applyEditingLinkToForm]);

  const handleCreateLink = useCallback(async () => {
    if (!activeGroupId) {
      Alert.alert('Error', 'Group not found. Please go back and try again.');
      return;
    }

    // Build expires_at: 0=1h, 1=1d, 2=1w, 3=no limit (null)
    let expires_at: string | null = null;
    if (timeLimitIndex !== 3) {
      const now = new Date();
      if (timeLimitIndex === 0) {
        now.setHours(now.getHours() + 1);
      } else if (timeLimitIndex === 1) {
        now.setDate(now.getDate() + 1);
      } else {
        now.setDate(now.getDate() + 7);
      }
      expires_at = now.toISOString();
    }

    // max_uses: 0 = unlimited; 1, 10, 100 for userLimitIndex 0, 1, 2
    const max_uses = userLimitIndex === 3 ? 0 : [1, 10, 100][userLimitIndex];

    setIsCreatingLink(true);
    try {
      const response = await createInviteLink(activeGroupId, {
        expires_at,
        max_uses,
        is_default: false,
      });
      if (response.success) {
        const newLink = response.invite_link || response.link;
        if (newLink && typeof newLink === 'object' && 'id' in newLink) {
          dispatch(
            addInviteLink({
              groupId: activeGroupId,
              link: newLink as InviteLinkItem,
            })
          );
        } else {
          await fetchInviteLinks();
        }
        setCreateLinkModalVisible(false);
        setEditingLink(null);
        setLinkName('');
        setRequestAdminApproval(false);
        setTimeLimitIndex(3);
        setUserLimitIndex(3);
        Alert.alert('Success', editingLink ? 'Link updated.' : 'Invite link created successfully.');
      } else {
        Alert.alert('Error', response.message || 'Failed to create invite link.');
      }
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        'Failed to create invite link. Please try again.';
      Alert.alert('Error', message);
    } finally {
      setIsCreatingLink(false);
    }
  }, [
    activeGroupId,
    timeLimitIndex,
    userLimitIndex,
    dispatch,
    fetchInviteLinks,
    editingLink,
  ]);

  const handleDeleteAllRevoked = useCallback(() => {
    setRevokedLinkToDelete(null);
    setDeleteModalVisible(true);
  }, []);

  const handleRevokedLinkPress = useCallback((item: RevokedLink) => {
    setRevokedLinkToDelete(item);
    setDeleteModalVisible(true);
  }, []);

  const handleConfirmDeleteAll = useCallback(() => {
    if (revokedLinkToDelete) {
      // Single revoked link delete – use same DELETE API
      (async () => {
        if (!activeGroupId || !revokedLinkToDelete.id) return;
        try {
          const response = await revokeInviteLink(activeGroupId, revokedLinkToDelete.id);
          if (response.success) {
            setDeleteModalVisible(false);
            setRevokedLinkToDelete(null);
            await fetchInviteLinks();
            Alert.alert('Success', 'Revoked link deleted.');
          } else {
            Alert.alert('Error', response.message ?? 'Failed to delete link.');
          }
        } catch (error: any) {
          const msg =
            error?.response?.data?.message ??
            error?.response?.data?.error ??
            error?.message ??
            'Failed to delete link.';
          Alert.alert('Error', msg);
        }
      })();
    } else {
      // TODO: Call API to delete all revoked links
      console.log('Delete all revoked links');
      setDeleteModalVisible(false);
    }
  }, [activeGroupId, revokedLinkToDelete, fetchInviteLinks]);

  const handleLinkPress = useCallback((link: RevokedLink, fullItem?: InviteLinkItem | null) => {
    setSelectedLink(link);
    setSelectedLinkItem(fullItem ?? storeLinks.find(l => l.id === link.id) ?? null);
    setLinkDetailModalVisible(true);
  }, [storeLinks]);

  const handleShareLinkFromDetail = useCallback(async () => {
    if (!selectedLink) return;
    try {
      const shareUrl = selectedLink.link.startsWith('http')
        ? selectedLink.link
        : `https://${selectedLink.link}`;
      if (Platform.OS === 'ios' || Platform.OS === 'android') {
        await Share.share({
          message: shareUrl,
          title: 'Invite link',
          url: Platform.OS === 'ios' ? shareUrl : undefined,
        });
      }
    } catch (error) {
      if ((error as { message?: string })?.message !== 'User did not share') {
        console.warn('Share failed:', error);
      }
    }
  }, [selectedLink]);

  const handleOpenLinkOptions = useCallback(() => {
    setLinkOptionsModalVisible(true);
  }, []);

  const handleCopyLink = useCallback(() => {
    const link = selectedLink?.link ?? '';
    if (link) {
      Clipboard.setString(link.startsWith('http') ? link : `https://${link}`);
    }
    setLinkOptionsModalVisible(false);
    Alert.alert('Copied', 'Link copied to clipboard.');
  }, [selectedLink?.link]);

  const handlePrimaryLinkOptions = useCallback(() => {
    if (primaryLinkItem) {
      setSelectedLink(mapInviteLinkToRevoked(primaryLinkItem));
      setSelectedLinkItem(primaryLinkItem);
      setLinkDetailModalVisible(true);
    }
  }, [primaryLinkItem]);

  const handleRevokeLink = useCallback(async () => {
    if (!activeGroupId || !selectedLink?.id) return;
    setIsRevokingLink(true);
    setLinkOptionsModalVisible(false);
    try {
      const response = await revokeInviteLink(activeGroupId, selectedLink.id);
      if (response.success) {
        setLinkDetailModalVisible(false);
        setSelectedLink(null);
        setSelectedLinkItem(null);
        await fetchInviteLinks();
        Alert.alert('Success', 'Invite link revoked.');
      } else {
        Alert.alert('Error', response.message ?? 'Failed to revoke link.');
      }
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ??
        error?.response?.data?.error ??
        error?.message ??
        'Failed to revoke link.';
      Alert.alert('Error', msg);
    } finally {
      setIsRevokingLink(false);
    }
  }, [activeGroupId, selectedLink?.id, fetchInviteLinks]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bottomSheetBg }} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bottomSheetBg} />

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}

      >

        <View style={styles.header}>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1">
              <IconButton onPress={navigation.goBack}>
                <ArrowLeftIcon color="white" width={22} height={22} />
              </IconButton>
              <View style={styles.headerTitle}>
                <TextPrimary style={{ fontSize: 18, fontWeight: '600' }} className="text-white">
                  Invite links
                </TextPrimary>
              </View>
            </View>
          </View>
        </View>

        <TextSecondary style={styles.sectionHeading}>INVITE LINK</TextSecondary>

        {isLoadingLinks && storeLinks.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={COLORS.white} />
            <TextSecondary style={styles.loadingText}>Loading invite links…</TextSecondary>
          </View>
        ) : (
          <View style={styles.inviteLinkContainer}>
            <View style={styles.linkContainer}>
              <TextInput
                style={styles.linkInput}
                value={primaryLink}
                placeholder={storeLinks.length === 0 ? 'No link yet — create one below' : ''}
                placeholderTextColor="#FFFFFF66"
                editable={false}
                selectTextOnFocus={false}
                pointerEvents="none"
              />
              <TouchableOpacity
                onPress={handlePrimaryLinkOptions}
                activeOpacity={0.7}
                style={styles.optionsButton}
              >
                <HorizontalThreeDotsIcon width={20} height={20} color={COLORS.white} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.shareButton}
              onPress={handleShareLink}
              activeOpacity={0.7}
            >
              <TextPrimary style={{ fontSize: 16 }} className="text-white">
                Share Link
              </TextPrimary>
            </TouchableOpacity>

            <TextSecondary style={styles.noOneJoinedText}>
              {primaryLinkItem && primaryLinkItem.current_uses === 0
                ? 'No one joined yet'
                : primaryLinkItem
                  ? `${primaryLinkItem.current_uses} joined`
                  : 'Create a link to invite people'}
            </TextSecondary>
          </View>
        )}

        <TextSecondary style={styles.infoText}>
          People can join your group by following this link. You can revoke the link at any time.
        </TextSecondary>

        <TextSecondary style={[styles.sectionHeading, styles.sectionSpacing]}>
          ADDITIONAL LINKS
        </TextSecondary>

        <View style={styles.additionalLinksContainer}>
          <TouchableOpacity
            style={styles.additionalLinkRow}
            onPress={handleCreateNewLink}
            activeOpacity={0.7}
          >
            <PlusIcon width={16} height={20} color={COLORS.white} />
            <TextPrimary style={{ fontSize: 16, marginLeft: 12 }} className="text-white">
              Create a New Link
            </TextPrimary>
          </TouchableOpacity>

          {additionalLinks.length > 0 && <View style={styles.additionalLinksDivider} />}

          {additionalLinks.map((link, index) => (
            <React.Fragment key={link.id}>
              <TouchableOpacity
                style={styles.additionalLinkRow}
                onPress={() => handleLinkPress(mapInviteLinkToRevoked(link), link)}
                activeOpacity={0.7}
              >
                <LinkIcon width={20} height={20} color={COLORS.white} />
                <View style={styles.additionalLinkContent}>
                  <TextPrimary style={styles.additionalLinkUrl} className="text-white">
                    {link.invite_url || link.invite_code}
                  </TextPrimary>
                  <TextSecondary style={styles.additionalLinkStatus}>
                    {link.current_uses === 0
                      ? 'no one joined yet'
                      : `${link.current_uses} joined`}
                  </TextSecondary>
                </View>
              </TouchableOpacity>
              {index < additionalLinks.length - 1 && (
                <View style={styles.additionalLinksDivider} />
              )}
            </React.Fragment>
          ))}
        </View>

        <TextSecondary style={styles.infoText}>
          You can create additional invite links that are limited by time, number of users, or require a paid subscription.
        </TextSecondary>

        <TextSecondary style={[styles.sectionHeading, styles.sectionSpacing]}>
          REVOKED LINKS
        </TextSecondary>

        <View style={styles.revokedLinksContainer}>
          <TouchableOpacity
            style={styles.deleteAllButton}
            onPress={handleDeleteAllRevoked}
            activeOpacity={0.7}
          >
            <DeleteIcon width={20} height={20} color="#FF8000" />
            <TextPrimary style={{ fontSize: 16, color: '#FF8000', marginLeft: 12 }}>
              Delete All Revoked Links
            </TextPrimary>
          </TouchableOpacity>

          {revokedLinks.length > 0 && <View style={styles.revokedLinksDivider} />}

          {revokedLinks.map((item, index) => (
            <View key={item.id}>
              <TouchableOpacity
                style={styles.revokedLinkItem}
                activeOpacity={0.7}
                onPress={() => handleRevokedLinkPress(item)}
              >
                <LinkIcon width={20} height={20} color={COLORS.white} />
                <View style={styles.revokedLinkContent}>
                  <TextPrimary style={{ fontSize: 16 }} className="text-white">
                    {item.link}
                  </TextPrimary>
                  <TextSecondary style={{ fontSize: 13, color: '#FFFFFF66' }}>
                    {item.subtitle}
                  </TextSecondary>
                </View>
              </TouchableOpacity>
              {index < revokedLinks.length - 1 && (
                <View style={styles.revokedLinksDivider} />
              )}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Delete Revoked Link(s) Modal */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setDeleteModalVisible(false);
          setRevokedLinkToDelete(null);
        }}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => {
            setDeleteModalVisible(false);
            setRevokedLinkToDelete(null);
          }}
        >
          <View style={[styles.modalContainer, { paddingBottom: insets.bottom }]}>
            <View style={styles.modalOptionsGroup}>
              <TextSecondary style={styles.modalWarningText}>
                {revokedLinkToDelete
                  ? 'This will delete this revoked link.'
                  : 'This will delete all revoked links.'}
              </TextSecondary>
              <View style={styles.modalDivider} />
              <TouchableOpacity
                style={styles.modalDeleteButton}
                onPress={handleConfirmDeleteAll}
                activeOpacity={0.7}
              >
                <TextPrimary style={styles.modalDeleteButtonText}>
                  {revokedLinkToDelete ? 'Delete' : 'Delete All'}
                </TextPrimary>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.modalCancelButton}
              onPress={() => {
                setDeleteModalVisible(false);
                setRevokedLinkToDelete(null);
              }}
              activeOpacity={0.7}
            >
              <TextPrimary style={styles.modalCancelButtonText}>Cancel</TextPrimary>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      {/* Link Detail Modal */}
      <Modal
        visible={linkDetailModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setLinkDetailModalVisible(false)}
      >
        <SafeAreaView style={styles.linkDetailModalContainer} edges={['top']}>
          <View style={styles.linkDetailModalContent}>
            {/* Header */}
            <View style={styles.linkDetailHeader}>
              <IconButton onPress={() => setLinkDetailModalVisible(false)}>
                <ArrowLeftIcon color="white" width={22} height={22} />
              </IconButton>
              <View style={styles.linkDetailHeaderTitle}>
                <TextPrimary style={styles.linkDetailHeaderTitleText} className="text-white">
                  {selectedLink?.subtitle || 'Link Detail'}
                </TextPrimary>
              </View>
              <TouchableOpacity
                onPress={() => {
                  const item = selectedLinkItem ?? (selectedLink ? storeLinks.find(l => l.id === selectedLink.id) ?? null : null);
                  if (item) openCreateModalForEdit(item);
                }}
                activeOpacity={0.7}
              >
                <TextPrimary style={styles.linkDetailEditButton} className="text-white">
                  Edit
                </TextPrimary>
              </TouchableOpacity>
            </View>

            {/* Link Display */}
            <View style={styles.linkDetailLinkContainer}>
              <TextInput
                style={styles.linkDetailLinkInput}
                value={selectedLink?.link || ''}
                editable={false}
                selectTextOnFocus={false}
                pointerEvents="none"
              />
              <TouchableOpacity
                onPress={handleOpenLinkOptions}
                activeOpacity={0.7}
                style={styles.linkDetailOptionsButton}
              >
                <HorizontalThreeDotsIcon width={20} height={20} color={COLORS.white} />
              </TouchableOpacity>
            </View>

            {/* Share Link Button */}
            <TouchableOpacity
              style={styles.linkDetailShareButton}
              onPress={handleShareLinkFromDetail}
              activeOpacity={0.7}
            >
              <TextPrimary style={styles.linkDetailShareButtonText} className="text-white">
                Share Link
              </TextPrimary>
            </TouchableOpacity>

            {/* Link Creator Info */}
            {selectedLink?.createdBy && (
              <>
                <TextSecondary style={styles.linkDetailCreatorLabel}>
                  LINK CREATED BY
                </TextSecondary>
                <View style={styles.linkDetailCreatorContainer}>
                  <Avatar
                    uri={selectedLink.createdBy.avatar}
                    size={32}
                    name={selectedLink.createdBy.name}
                  />
                  <View style={styles.linkDetailCreatorInfo}>
                    <TextPrimary
                      style={styles.linkDetailCreatorName}
                      className="text-white"
                    >
                      {selectedLink.createdBy.name}
                    </TextPrimary>
                    {selectedLink.createdAt && (
                      <TextSecondary style={styles.linkDetailCreatorDate}>
                        {selectedLink.createdAt}
                      </TextSecondary>
                    )}
                  </View>
                </View>
              </>
            )}

            {/* Link options overlay (Copy / Revoke) – inside this modal so it shows on top */}
            {linkOptionsModalVisible && (
              <Pressable
                style={[StyleSheet.absoluteFillObject, styles.linkOptionsOverlay]}
                onPress={() => setLinkOptionsModalVisible(false)}
              >
                <View style={[styles.linkOptionsOverlayContent, { paddingBottom: insets.bottom }]}>
                  <Pressable onPress={() => { }} style={styles.linkOptionsPanel}>
                    <View style={styles.modalOptionsGroup}>
                      <TouchableOpacity
                        style={styles.linkOptionRow}
                        onPress={handleCopyLink}
                        activeOpacity={0.7}
                      >
                        <TextPrimary style={styles.linkOptionRowText} className="text-white">
                          Copy
                        </TextPrimary>
                      </TouchableOpacity>
                      <View style={styles.modalDivider} />
                      <TouchableOpacity
                        style={styles.linkOptionRow}
                        onPress={handleRevokeLink}
                        activeOpacity={0.7}
                        disabled={isRevokingLink}
                      >
                        {isRevokingLink ? (
                          <ActivityIndicator size="small" color="#FF8000" />
                        ) : (
                          <TextPrimary style={styles.linkOptionRevokeText}>
                            Revoke
                          </TextPrimary>
                        )}
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity
                      style={styles.modalCancelButton}
                      onPress={() => setLinkOptionsModalVisible(false)}
                      activeOpacity={0.7}
                    >
                      <TextPrimary style={styles.modalCancelButtonText}>Cancel</TextPrimary>
                    </TouchableOpacity>
                  </Pressable>
                </View>
              </Pressable>
            )}
          </View>
        </SafeAreaView>
      </Modal>

      {/* Create New Link Modal */}
      <ForwardScreen
        visible={isShareModalVisible}
        onClose={() => setIsShareModalVisible(false)}
        onSend={(ids) => {
          console.log('[InviteLinks] Share link to contacts:', ids, 'link:', selectedLink);
          setIsShareModalVisible(false);
        }}
        title="Share"
        showExternalShareRow
        contacts={shareableLoading ? null : (shareableContacts ?? [])}
      />
      <Modal
        visible={createLinkModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCreateLinkModalVisible(false)}
      >
        <SafeAreaView style={styles.createLinkModalContainer} edges={['top']}>
          <View style={[styles.createLinkModalContent, { height: Dimensions.get('window').height * 0.9 }]}>
            {/* Header */}
            <View style={styles.createLinkHeader}>
              <IconButton onPress={() => setCreateLinkModalVisible(false)}>
                <ArrowLeftIcon color="white" width={22} height={22} />
              </IconButton>
              <View style={styles.createLinkHeaderTitle}>
                <TextPrimary style={styles.createLinkHeaderTitleText} className="text-white">
                  {editingLink ? 'Edit link' : 'New link'}
                </TextPrimary>
              </View>
              <TouchableOpacity
                onPress={handleCreateLink}
                activeOpacity={0.7}
                disabled={isCreatingLink}
              >
                {isCreatingLink ? (
                  <ActivityIndicator size="small" color={COLORS.white} />
                ) : (
                  <TextPrimary style={styles.createLinkHeaderButton} className="text-white">
                    {editingLink ? 'Save' : 'Create'}
                  </TextPrimary>
                )}
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.createLinkScrollView}
              contentContainerStyle={styles.createLinkScrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* INVITE LINK Section */}
              <TextSecondary style={styles.createLinkSectionHeading}>
                INVITE LINK
              </TextSecondary>

              <TextInput
                style={styles.createLinkNameInput}
                placeholder="Link name (Optional)"
                placeholderTextColor="#FFFFFF66"
                value={linkName}
                onChangeText={setLinkName}
                className="text-white"
              />

              <TextSecondary style={styles.createLinkInfoText}>
                Only admins will see this name.
              </TextSecondary>

              <View style={styles.createLinkToggleContainer}>
                <View style={styles.createLinkToggleContent}>
                  <TextPrimary style={styles.createLinkToggleLabel} className="text-white">
                    Request Admin Approval
                  </TextPrimary>
                  <View>
                    <Switch
                      value={requestAdminApproval}
                      onValueChange={setRequestAdminApproval}
                      trackColor={{ false: '#FFFFFF1A', true: COLORS.primary }}
                      thumbColor={requestAdminApproval ? COLORS.white : '#FFFFFF66'}
                    />
                  </View>
                </View>
                <TextSecondary style={styles.createLinkToggleDescription}>
                  Turn this on if you want users to join only after they are approved by an admin.
                </TextSecondary>
              </View>

              {/* LIMIT BY TIME PERIOD Section */}
              <TextSecondary style={[styles.createLinkSectionHeading, styles.createLinkSectionSpacing]}>
                LIMIT BY TIME PERIOD
              </TextSecondary>

              <View style={styles.createLinkSliderPanel}>
                <View style={styles.createLinkSliderLabels}>
                  <TextSecondary style={styles.createLinkSliderLabel}>1 hour</TextSecondary>
                  <TextSecondary style={styles.createLinkSliderLabel}>1 day</TextSecondary>
                  <TextSecondary style={styles.createLinkSliderLabel}>1 week</TextSecondary>
                  <TextSecondary style={styles.createLinkSliderLabel}>No limit</TextSecondary>
                </View>
                <View style={styles.createLinkSliderTrackContainer}>
                  <View style={styles.createLinkSliderTrack}>
                    {/* Tick marks at positions 1, 2, 3 (33%, 67%, 100%) */}
                    <View style={[styles.createLinkSliderTick, { left: '34%' }]} />
                    <View style={[styles.createLinkSliderTick, { left: '64%' }]} />
                    <View style={[styles.createLinkSliderTick, { left: '95%', marginLeft: -1 }]} />
                    <Slider
                      style={styles.createLinkSlider}
                      minimumValue={0}
                      maximumValue={3}
                      step={1}
                      value={timeLimitIndex}
                      onValueChange={(value) => setTimeLimitIndex(Math.round(value))}
                      minimumTrackTintColor="#D6334E"
                      maximumTrackTintColor="#D6334E"
                      thumbTintColor={COLORS.white}
                    />
                  </View>
                </View>
                <View style={styles.createLinkValueRow}>
                  <TextSecondary style={styles.createLinkValueLabel}>Expiry date</TextSecondary>
                  <TextPrimary style={styles.createLinkValueText} className="text-white">
                    {timeLimitIndex === 3 ? 'Never' : 'Set date'}
                  </TextPrimary>
                </View>
              </View>

              <TextSecondary style={styles.createLinkInfoText}>
                You can make the link expire after a certain time.
              </TextSecondary>

              {/* LIMIT BY NUMBER OF USERS Section */}
              <TextSecondary style={[styles.createLinkSectionHeading, styles.createLinkSectionSpacing]}>
                LIMIT BY NUMBER OF USERS
              </TextSecondary>

              <View style={styles.createLinkSliderPanel}>
                <View style={[styles.createLinkSliderLabels, {
                  left: 10,

                }]}>
                  <TextSecondary style={styles.createLinkSliderLabel}>1</TextSecondary>
                  <TextSecondary style={styles.createLinkSliderLabel}>10</TextSecondary>
                  <TextSecondary style={styles.createLinkSliderLabel}>100</TextSecondary>
                  <TextSecondary style={styles.createLinkSliderLabel}>No limit</TextSecondary>
                </View>
                <View style={styles.createLinkSliderTrackContainer}>
                  <View style={styles.createLinkSliderTrack}>
                    {/* Tick marks at positions 1, 2, 3 (33%, 67%, 100%) */}
                    <View style={[styles.createLinkSliderTick, { left: '34%' }]} />
                    <View style={[styles.createLinkSliderTick, { left: '64%' }]} />
                    <View style={[styles.createLinkSliderTick, { left: '95%', marginLeft: -1 }]} />
                    <Slider
                      style={styles.createLinkSlider}
                      minimumValue={0}
                      maximumValue={3}
                      step={1}
                      value={userLimitIndex}
                      onValueChange={(value) => setUserLimitIndex(Math.round(value))}
                      minimumTrackTintColor="#D6334E"
                      maximumTrackTintColor="#D6334E"
                      thumbTintColor={COLORS.white}
                    />
                  </View>
                </View>
                <View style={styles.createLinkValueRow}>
                  <TextSecondary style={styles.createLinkValueLabel}>Number of users</TextSecondary>
                  <TextPrimary style={styles.createLinkValueText} className="text-white">
                    {userLimitIndex === 3 ? 'Unlimited' : ['1', '10', '100'][userLimitIndex]}
                  </TextPrimary>
                </View>
              </View>

              <TextSecondary style={styles.createLinkInfoText}>
                You can make the link work only for a certain number of users.
              </TextSecondary>
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

export default InviteLinksScreen;


const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.bottomSheetBg,
    paddingTop: 16
  },
  headerTitle: {
    flex: 1,
    alignItems: 'center',
    marginRight: 22,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  sectionHeading: {
    fontSize: 13,
    color: '#FFFFFFCC',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 16,
    paddingTop: 30,

  },
  sectionSpacing: {
    marginTop: 32,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    marginBottom: 16,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#FFFFFF99',
  },
  inviteLinkContainer: {
    backgroundColor: '#181A2A',
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
  },
  linkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FFFFFF1A',
    borderRadius: 16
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
    backgroundColor: '#FFFFFF0D',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  noOneJoinedText: {
    fontSize: 13,
    color: '#FFFFFF99',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 12,
  },
  infoText: {
    fontSize: 13,
    color: '#FFFFFF66',
    lineHeight: 18,
    marginTop: 3,
    marginHorizontal: 6
  },
  additionalLinksContainer: {
    backgroundColor: '#181A2A',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  additionalLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  additionalLinksDivider: {
    height: 1,
    backgroundColor: '#FFFFFF0D',
  },
  additionalLinkContent: {
    flex: 1,
    marginLeft: 12,
  },
  additionalLinkUrl: {
    fontSize: 16,
    fontWeight: '500',
  },
  additionalLinkStatus: {
    fontSize: 13,
    color: '#FFFFFF66',
  },
  revokedLinksContainer: {
    backgroundColor: '#181A2A',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  deleteAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  revokedLinksDivider: {
    height: 1,
    backgroundColor: '#FFFFFF0D',
  },
  revokedLinkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  revokedLinkContent: {
    flex: 1,
    marginLeft: 12,
  },
  // Delete Modal Styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  modalOptionsGroup: {
    backgroundColor: '#2F3142',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 8,
  },
  modalWarningText: {
    fontSize: 14,
    color: '#FFFFFF99',
    textAlign: 'center',
    paddingTop: 20,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  modalDivider: {
    height: 1,
    backgroundColor: '#FFFFFF1A',
  },
  modalDeleteButton: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalDeleteButtonText: {
    fontSize: 20,
    fontWeight: '500',
    color: '#FF8000',
  },
  modalCancelButton: {
    backgroundColor: '#2F3142',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelButtonText: {
    fontSize: 20,
    fontWeight: '500',
    color: COLORS.white,
  },
  linkOptionRow: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkOptionRowText: {
    fontSize: 20,
    fontWeight: '500',
  },
  linkOptionRevokeText: {
    fontSize: 20,
    fontWeight: '500',
    color: '#FF8000',
  },
  // Link Detail Modal Styles
  linkDetailModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  linkDetailModalContent: {
    backgroundColor: COLORS.bottomSheetBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 16,
    paddingBottom: 32,
    paddingHorizontal: 16,
    maxHeight: '80%',
    overflow: 'hidden',
  },
  linkOptionsOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  linkOptionsOverlayContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  linkOptionsPanel: {
    paddingBottom: 16,
  },
  linkDetailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  linkDetailHeaderTitle: {
    flex: 1,
    alignItems: 'center',
  },
  linkDetailHeaderTitleText: {
    fontSize: 18,
    fontWeight: '600',
  },
  linkDetailEditButton: {
    fontSize: 16,
    fontWeight: '500',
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
  linkDetailLinkInput: {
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
  linkDetailShareButton: {
    backgroundColor: '#D6334E',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  linkDetailShareButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  linkDetailCreatorLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    color: '#FFFFFF66',
    marginBottom: 12,
  },
  linkDetailCreatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#181A2A',
    borderRadius: 12,
    padding: 12,
  },
  linkDetailCreatorInfo: {
    flex: 1,
    marginLeft: 12,
  },
  linkDetailCreatorName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  linkDetailCreatorDate: {
    fontSize: 13,
    color: '#FFFFFF66',
  },
  // Create New Link Modal Styles
  createLinkModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  createLinkModalContent: {
    backgroundColor: COLORS.bottomSheetBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 16,
    paddingBottom: 32,
    paddingHorizontal: 16,
  },
  createLinkHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  createLinkHeaderTitle: {
    flex: 1,
    alignItems: 'center',
  },
  createLinkHeaderTitleText: {
    fontSize: 18,
    fontWeight: '600',
  },
  createLinkHeaderButton: {
    fontSize: 16,
    fontWeight: '500',
  },
  createLinkScrollView: {
    flex: 1,
  },
  createLinkScrollContent: {
    paddingBottom: 20,
  },
  createLinkSectionHeading: {
    fontSize: 13,
    textTransform: 'uppercase',
    color: '#FFFFFFCC',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  createLinkSectionSpacing: {
    marginTop: 20,
  },
  createLinkNameInput: {
    backgroundColor: '#181A2A',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: COLORS.white,
    fontFamily: 'Inter',
    marginBottom: 8,
    height: 64
  },
  createLinkInfoText: {
    fontSize: 13,
    color: '#FFFFFF66',
    lineHeight: 18,
    marginBottom: 16,
  },
  createLinkToggleContainer: {
    marginBottom: 16,
  },
  createLinkToggleContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    height: 64,
    backgroundColor: '#181A2A',
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  createLinkToggleLabel: {
    fontSize: 16,
  },
  createLinkToggleDescription: {
    fontSize: 13,
    color: '#FFFFFF66',
    lineHeight: 18,
  },
  createLinkSliderPanel: {
    backgroundColor: '#181A2A',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  createLinkSliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  createLinkSliderLabel: {
    fontSize: 13,
    color: '#FFFFFF99',
  },
  createLinkSliderTrackContainer: {
    marginBottom: 12,
    position: 'relative',
  },
  createLinkSliderTrack: {
    position: 'relative',
    height: 40,
    justifyContent: 'center',
  },
  createLinkSliderTick: {
    position: 'absolute',
    width: 4,
    height: 20,
    borderRadius: 40,
    backgroundColor: '#D6334E',
    top: '35%',
    marginTop: -4,
    zIndex: 1,
  },
  createLinkSlider: {
    width: '100%',
    height: 40,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  createLinkValueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  createLinkValueLabel: {
    fontSize: 16,
    color: '#FFFFFF99',
  },
  createLinkValueText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
