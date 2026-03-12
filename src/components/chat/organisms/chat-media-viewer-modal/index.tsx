import React from 'react';
import {
  Modal,
  View,
  TouchableOpacity,
  Text,
  FlatList,
  Image,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import Video from 'react-native-video';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export interface ChatMediaViewerItem {
  id: string;
  url: string;
  type: 'image' | 'video';
}

interface ChatMediaViewerModalProps {
  visible: boolean;
  onClose: () => void;
  items: ChatMediaViewerItem[];
  initialIndex: number;
  onIndexChange: (index: number) => void;
}

function ViewerSlide({
  item,
  isPaused,
}: {
  item: ChatMediaViewerItem;
  isPaused: boolean;
}) {
  const uri = item.url?.trim() || '';
  if (!uri) {
    return null;
  }
  const isPlayableUri =
    uri &&
    (uri.startsWith('http') || uri.startsWith('https') || uri.startsWith('file://') || uri.startsWith('/')) || uri.startsWith('ph://') || uri.startsWith('content://');
  const loadingOrEmpty = (
    <View style={{ width: SCREEN_WIDTH, height: SCREEN_HEIGHT, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#fff" />
    </View>
  );
  return (
    <View
      style={{
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT,
        backgroundColor:"#000000"
      }}
      className="justify-center items-center"
    >
      {item.type === 'video' ? (
        isPlayableUri ? (
          <Video
            key={uri}
            source={{ uri }}
            style={{ width: SCREEN_WIDTH, height: SCREEN_HEIGHT }}
            resizeMode="contain"
            controls={true}
            paused={isPaused}
            repeat={false}
            onError={(e) => {
              console.warn('[ChatMediaViewer] Video error:', e);
            }}
          />
        ) : (
          loadingOrEmpty
        )
      ) : (
        <Image
          source={{ uri }}
          style={{ width: SCREEN_WIDTH, height: SCREEN_HEIGHT }}
          resizeMode="contain"
        />
      )}
    </View>
  );
}

export function ChatMediaViewerModal({
  visible,
  onClose,
  items,
  initialIndex,
  onIndexChange,
}: ChatMediaViewerModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/95">
        <TouchableOpacity
          activeOpacity={1}
          className="absolute top-14 right-5 z-10 w-9 h-9 rounded-full bg-white/20 items-center justify-center"
          onPress={onClose}
        >
          <Text className="text-white text-xl font-light">✕</Text>
        </TouchableOpacity>
        {items.length > 0 && (
          <FlatList
            data={items}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={Math.min(initialIndex, items.length - 1)}
            getItemLayout={(_, index) => ({
              length: SCREEN_WIDTH,
              offset: SCREEN_WIDTH * index,
              index,
            })}
            keyExtractor={(item) => item.id}
            onViewableItemsChanged={({ viewableItems }) => {
              const idx = viewableItems[0]?.index ?? 0;
              onIndexChange(idx);
            }}
            viewabilityConfig={{ viewAreaCoveragePercentThreshold: 80 }}
            renderItem={({ item, index }) => (
              <ViewerSlide item={item} isPaused={initialIndex !== index} />
            )}
          />
        )}
      </View>
    </Modal>
  );
}
