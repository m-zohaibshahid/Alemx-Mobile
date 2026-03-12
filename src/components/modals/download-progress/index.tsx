import React, { memo } from 'react';
import { View, Text, Modal, Image, TouchableOpacity } from 'react-native';
import CloseIcon from 'assets/svgs/close.svg';

export interface DownloadProgressModalProps {
  visible: boolean;
  progress: number;
  fileName?: string;
  thumbnailUrl?: string;
  onCancel?: () => void;
}
const DownloadProgressModal = memo(({ visible, progress, fileName, thumbnailUrl, onCancel }: DownloadProgressModalProps) => {
  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: 20,
        }}
      >
        <View
          style={{
            width: '100%',
            height: 44,
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            borderRadius: 16,
            flexDirection: 'row',
            alignItems: 'center',
            overflow: 'hidden',
            paddingTop: 4,
            paddingBottom: 4,
            paddingLeft: 4,
            paddingRight: 2,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.1)',
          }}
        >
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              bottom: 0,
              width: `${progress}%`,
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
            }}
          />

          {thumbnailUrl ? (
            <Image
              source={{ uri: thumbnailUrl }}
              style={{ width: 36, height: 36, borderRadius: 12, marginRight: 12, backgroundColor: '#333' }}
              resizeMode="cover"
            />
          ) : (
            <View style={{ width: 36, height: 36, borderRadius: 12, marginRight: 12, backgroundColor: '#444' }} />
          )}

          <View style={{ flex: 1, justifyContent: 'center' }}>
            <Text style={{ color: 'white', fontSize: 13, fontWeight: '500' }}>
              Downloading...
            </Text>
          </View>

          <TouchableOpacity onPress={onCancel} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} style={{ padding: 4 }}>
            <CloseIcon width={16} height={16} color="rgba(255, 255, 255, 0.6)" />
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
});

DownloadProgressModal.displayName = 'DownloadProgressModal';

export default DownloadProgressModal;
