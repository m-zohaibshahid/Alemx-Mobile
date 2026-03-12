import React, { useState, useCallback, useMemo } from 'react';
import { View, TextInput, ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchCamera, launchImageLibrary, type Asset, type CameraOptions } from 'react-native-image-picker';
import { RESULTS, openSettings } from 'react-native-permissions';
import Toast from 'react-native-toast-message';
import { useSelector } from 'react-redux';

import { COLORS } from 'lib/colors';
import { GroupDetailsHeader } from 'components/chat/organisms/group-details-header';
import { GroupPhotoPicker } from 'components/chat/molecules/group-photo-picker';
import { AutoDeleteSection } from 'components/chat/molecules/auto-delete-section';
import { ParticipantsList } from 'components/chat/molecules/participants-list';
import { PhotoPickerActionSheet } from 'components/chat/molecules/photo-picker-action-sheet';
import { requestCameraPermission } from 'lib/utils/camera';
import { requestStoragePermission } from 'lib/utils/permissions';
import { IS_ANDROID } from 'lib/constants/platform';
import type { ChatsStackScreenProps } from 'types/navigation';
import type { RootState } from 'store/redux/reelDataSlice';
import type { Contact } from '../new-message/dummy-contacts';
import { useGroupChat } from 'hooks/useGroupChat';
import { useChatSync } from 'hooks/useChatSync';
import uploadMedia from 'services/upload/uploadMedia';

function NewGroupDetailsScreen({
  route,
  navigation
}: ChatsStackScreenProps<'NewGroupDetails'>) {
  const { selectedContactIds } = route.params;
  const { isSynced } = useChatSync();
  const { createGroup } = useGroupChat();
  const cachedUsers = useSelector((state: RootState) => state.chat.newMessageUsers.users);
  const [groupName, setGroupName] = useState('');
  const [groupPhoto, setGroupPhoto] = useState<Asset | string | undefined>();
  const [autoDeleteValue, setAutoDeleteValue] = useState('off');
  const [isActionSheetVisible, setIsActionSheetVisible] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const participants = useMemo(() => {
    if (!selectedContactIds || !Array.isArray(selectedContactIds)) {
      return [];
    }
    const byId = new Map<string, Contact>();
    for (const user of cachedUsers) {
      byId.set(String(user.id), {
        id: String(user.id),
        name: user.name || 'Unknown User',
        avatar: user.avatar || '',
        status: user.status || 'offline',
        lastSeen: user.lastSeen
      });
    }

    return selectedContactIds.map(id => {
      return (
        byId.get(String(id)) ?? {
          id: String(id),
          name: 'Unknown User',
          avatar: '',
          status: 'offline' as const,
          lastSeen: undefined
        }
      );
    });
  }, [selectedContactIds, cachedUsers]);

  function handleBack() {
    navigation.goBack();
  }

  async function handleCreate() {
    if (!groupName.trim() || !isSynced || isCreating) return;

    setIsCreating(true);
    try {
      let avatarUrl: string | undefined;

      // Upload group photo if provided
      if (groupPhoto) {
        try {
          if (typeof groupPhoto === 'string') {
            // If it's already a URL, use it directly
            avatarUrl = groupPhoto;
          } else if (groupPhoto.uri) {
            // Upload using the app's common uploader (presigned URL + register)
            const response = await uploadMedia(
              {
                uri: groupPhoto.uri,
                fileName: groupPhoto.fileName || 'group-photo.jpg',
                fileSize: groupPhoto.fileSize || 0,
                type: groupPhoto.type || 'image/jpeg',
                width: groupPhoto.width,
                height: groupPhoto.height
              },
              'posts',
              false,
              {}
            );

            avatarUrl = response?.url;
          }
        } catch (error) {
          console.error('Failed to upload group photo:', error);
          // Continue without photo
        }
      }

      // Create group via API (this will send:
      // { type: "GROUP", name, avatar, member_ids }
      // and also add the new chat to Redux via GroupChatFlow)
      const chat = await createGroup(
        groupName.trim(),
        selectedContactIds,
        avatarUrl || '',
        '',
        'GROUP'
      );

      const memberCount =
        chat.members && Array.isArray(chat.members) && chat.members.length > 0
          ? chat.members.length
          : selectedContactIds.length + 1;

      navigation.replace('Messages', {
        groupId: chat.id,
        groupName: chat.name,
        groupAvatar: chat.avatar || avatarUrl,
        memberCount
      });
    } catch (error) {
      console.error('❌ Failed to create group:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to create group',
        text2: error instanceof Error ? error.message : 'Please try again'
      });
    } finally {
      setIsCreating(false);
    }
  }

  const handlePhotoPickerPress = useCallback(() => {
    setIsActionSheetVisible(true);
  }, []);

  const handlePhotoSelect = useCallback(async (type: 'camera' | 'gallery' | 'delete') => {
    if (type === 'delete') {
      setGroupPhoto(undefined);
      return;
    }

    try {
      // Request camera permission for camera
      if (type === 'camera' && IS_ANDROID) {
        await requestCameraPermission();
      }

      // Request storage/photo library permission for gallery
      if (type === 'gallery') {
        const permissionResult = await requestStoragePermission();
        if (permissionResult && permissionResult !== RESULTS.GRANTED) {
          if (permissionResult === RESULTS.BLOCKED) {
            Alert.alert(
              'Permission Required',
              'Photo library permission is blocked. Please enable it in Settings to select images.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: () => openSettings() }
              ]
            );
          } else {
            Toast.show({
              type: 'error',
              text1: 'Photo library permission is required to select images'
            });
          }
          return;
        }
      }

      const launchFunc = type === 'camera' ? launchCamera : launchImageLibrary;

      const result = await launchFunc({
        mediaType: 'photo',
        presentationStyle: 'fullScreen',
        quality: 0.8,
        maxWidth: 1024,
        maxHeight: 1024
      } as CameraOptions);

      if (result.didCancel) {
        return;
      }

      if (result.errorCode) {
        Toast.show({
          type: 'error',
          text1: result.errorMessage || 'Failed to pick image'
        });
        return;
      }

      const firstFile = result?.assets?.[0];
      if (firstFile) {
        setGroupPhoto(firstFile);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to pick image'
      });
    }
  }, []);

  function handleAutoDeletePress() {
    navigation.navigate('AutoDeleteOptions', {
      currentValue: autoDeleteValue,
      onSelect: (value: string) => {
        setAutoDeleteValue(value);
      }
    });
  }

  const canCreate = groupName.trim().length > 0 && !isCreating && isSynced;

  return (
    <>
      <SafeAreaView
        className='flex-1'
        style={{ backgroundColor: COLORS.bottomSheetBg }}
        edges={['top']}>
        <GroupDetailsHeader
          onBack={handleBack}
          onCreate={handleCreate}
          canCreate={canCreate}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className='flex-1'>
          <View className='flex-1 relative'>
            <ScrollView
              className='flex-1'
              contentContainerStyle={{ paddingBottom: 20 }}
              showsVerticalScrollIndicator={false}>
              {/* Group Photo */}
              <View className='items-center py-6'>
                <GroupPhotoPicker
                  photo={groupPhoto}
                  onPress={handlePhotoPickerPress}
                />
              </View>

              <View className='px-4 mb-4'>
                <TextInput
                  value={groupName}
                  onChangeText={setGroupName}
                  placeholder='Group name'
                  placeholderTextColor={COLORS.gray50}
                  className='text-base font-inter font-regular text-white px-4 py-3 rounded-xl'
                  style={{
                    backgroundColor: COLORS.searchInputBg,
                    borderWidth: 1,
                    borderColor: groupName.trim() ? '#2869C3' : '#2B2E43'
                  }}
                  autoFocus
                />
              </View>

              <AutoDeleteSection
                value={autoDeleteValue}
                onPress={handleAutoDeletePress}
              />

              <ParticipantsList participants={participants} />
            </ScrollView>
            {isCreating && (
              <View style={styles.creationOverlay}>
                <ActivityIndicator size="large" color={COLORS.primary} />
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <PhotoPickerActionSheet
        visible={isActionSheetVisible}
        onClose={() => setIsActionSheetVisible(false)}
        onSelect={handlePhotoSelect}
        showDelete={!!groupPhoto}
      />
    </>
  );
}

const styles = StyleSheet.create({
  creationOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center'
  }
});

export default NewGroupDetailsScreen;

