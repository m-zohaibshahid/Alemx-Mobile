import React, { useState, useEffect, useCallback } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import type { RootStackScreenProps } from 'types/navigation';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import IconButton from 'components/icon-button';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import { RadioOptionItem, type RadioOption } from 'components/chat/atoms/radio-option-item';
import { useDispatch } from 'react-redux';
import { updateChatHistory, getGroup } from 'services/chat/groups';
import useUser from 'store/user';
import { chatWebSocket } from 'services/chat';
import { showSuccessToast } from 'lib/utils/toast';
import { updateChat } from 'store/redux/chatSlice';

const CHAT_HISTORY_OPTIONS: RadioOption[] = [
  { label: 'Visible', value: 'visible' },
  { label: 'Hidden', value: 'hidden' },
];

function ChatHistoryScreen({
  route,
  navigation,
}: RootStackScreenProps<'ChatHistory'>) {
  const { groupId, chatId } = route.params || {};
  const activeGroupId = groupId || chatId || '';
  const dispatch = useDispatch();
  const user = useUser(state => state.user);
  const [selectedValue, setSelectedValue] = useState<string>('visible');
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const fetchGroupData = async () => {
      if (!groupId) return;
      
      setIsLoading(true);
      try {
        const response = await getGroup(groupId);
        if (response.success && response.group) {
          const currentUserId = user?.id?.toString();
          const isOwner = response.group.owner_id === currentUserId;
          const isAdmin = response.group.admin_ids?.some(id => id.toString() === currentUserId) || false;
          
          if (!isOwner && !isAdmin) {
            Alert.alert('Access Denied', 'Only admins and creators can update chat history settings.');
            navigation.goBack();
            return;
          }

          if ((response.group as any).chat_history_visible !== undefined) {
            const visible = (response.group as any).chat_history_visible;
            setSelectedValue(visible ? 'visible' : 'hidden');
            dispatch(updateChat({ id: activeGroupId, chat_history_visible: visible }));
          }
        }
      } catch (error) {
        console.error('Failed to fetch group data:', error);
        Alert.alert('Error', 'Failed to load group settings.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchGroupData();
  }, [groupId, activeGroupId, user?.id, navigation, dispatch]);

  // When chat history visibility is updated (e.g. by another admin), sync UI
  useEffect(() => {
    if (!groupId) return;
    const unsubscribe = chatWebSocket.on('chat_history_updated', (event: any) => {
      if (event.type === 'chat_history_updated' && event.group_id === groupId) {
        setSelectedValue(event.chat_history_visible ? 'visible' : 'hidden');
      }
    });
    return () => unsubscribe();
  }, [groupId]);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleSelect = useCallback(async (value: string) => {
    if (!groupId || isUpdating) return;

    if (value === selectedValue) return;

    setIsUpdating(true);
    try {
      const chatHistoryVisible = value === 'visible';
      const response = await updateChatHistory(groupId, {
        chat_history_visible: chatHistoryVisible,
      });

      if (response.success) {
        setSelectedValue(value);
        dispatch(updateChat({ id: activeGroupId, chat_history_visible: chatHistoryVisible }));
        showSuccessToast('Chat history updated successfully');
      } else {
        Alert.alert('Error', 'Failed to update chat history setting.');
      }
    } catch (error: any) {
      console.error('Error updating chat history:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to update chat history setting.';
      Alert.alert('Error', errorMessage);
    } finally {
      setIsUpdating(false);
    }
  }, [groupId, activeGroupId, selectedValue, isUpdating, dispatch]);

  const getDescriptionText = () => {
    if (selectedValue === 'visible') {
      return 'New members will see messages that were sent before they joined.';
    } else {
      return 'New members won\'t see earlier messages.';
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bottomSheetBg }} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bottomSheetBg} />

      <View style={styles.header}>
        <View className="flex-row items-center justify-between px-5 pt-5">
          <View className="flex-row items-center flex-1">
            <IconButton onPress={handleBack}>
              <ArrowLeftIcon color="white" width={22} height={22} />
            </IconButton>
            <View style={styles.headerTitle}>
              <TextPrimary style={{ fontSize: 18, fontWeight: '600' }} className="text-white">
                Chat History
              </TextPrimary>
            </View>
          </View>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        <TextSecondary style={styles.sectionHeading}>
          CHAT HISTORY FOR NEW MEMBERS
        </TextSecondary>

        <View style={styles.radioContainer}>
          <View style={styles.radioOptionsWrapper}>
            {CHAT_HISTORY_OPTIONS.map((option, index) => (
              <RadioOptionItem
                key={option.value}
                option={option}
                checked={selectedValue === option.value}
                onPress={handleSelect}
                showDivider={index < CHAT_HISTORY_OPTIONS.length - 1}
                disabled={isLoading || isUpdating}
              />
            ))}
          </View>
        </View>

        <TextSecondary style={styles.descriptionText}>
          {getDescriptionText()}
        </TextSecondary>
      </ScrollView>
    </SafeAreaView>
  );
}

export default ChatHistoryScreen;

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
  },
  sectionHeading: {
    fontSize: 13,
    color: '#FFFFFFCC',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  radioContainer: {
    marginBottom: 16,
  },
  radioOptionsWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#181A2A',
  },
  descriptionText: {
    fontSize: 13,
    color: '#FFFFFF66',
    lineHeight: 18,
  },
});
