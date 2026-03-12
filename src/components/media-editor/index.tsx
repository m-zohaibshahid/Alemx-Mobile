import React, { FC, useState, useEffect, useRef, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  ActivityIndicator,
  Alert,
  PanResponder
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import RNFS from 'react-native-fs';
import {
  PESDK,
  Configuration as PhotoConfig,
  ImageFormat
} from 'react-native-photoeditorsdk';
import {
  VESDK,
  Configuration as VideoConfig
} from 'react-native-videoeditorsdk';
import Swiper from 'react-native-swiper';
import EnhanceIcon from 'assets/svgs/enhanceImgIcon.svg';
import CropIcon from 'assets/svgs/cropImgIcon.svg';
import FilterIcon from 'assets/svgs/filterImgIcon.svg';
import TextIcon from 'assets/svgs/textImgIcon.svg';
import ArrowUp from 'assets/svgs/arrow-line.svg';
import BtnPlusIcon from 'assets/svgs/btnPlus.svg';
import TextSecondary from 'components/typography/text-secondary';
import { COLORS } from 'lib/colors';
import { MessageTextInput } from 'components/chat/organisms/edit-media-msg-input-bar';
import Video from 'react-native-video';


const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export interface MediaItem {
  id: string;
  uri: string;
  mediaType: 'photo' | 'video';
  width?: number;
  height?: number;
  fileName?: string | null;
  fileSize?: number | null;
  duration?: number;
  type?: string | null;
  source?: 'camera' | 'gallery';
}

interface MediaEditorProps {
  visible: boolean;
  onClose: () => void;
  onSave: (editedMedia: MediaItem | MediaItem[]) => void;
  mediaItem: MediaItem | null;
  mediaItems?: MediaItem[];
  currentIndex?: number;
  onNext?: () => void;
  onPrevious?: () => void;
  fromChatGallery?: boolean;
  source?: 'camera' | 'gallery';
  onOpenCamera?: () => void;
}

const MediaEditor: FC<MediaEditorProps> = ({
  visible,
  onClose,
  mediaItem,
  onSave,
  mediaItems = [],
  currentIndex = 0,
  onNext,
  onPrevious,
  fromChatGallery,
  onOpenCamera,
  source,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [editedItems, setEditedItems] = useState<MediaItem[]>([]);
  const [isEditingDone, setIsEditingDone] = useState(false);
  const [showInput, setShowInput] = useState(false);

  const itemsToShow = editedItems.length > 0 ? editedItems : mediaItems;

  console.log('source---------->', source)

  // Reset edited items when modal opens/closes or media items change
  useEffect(() => {
    if (visible) {
      setEditedItems([...mediaItems]);
    } else {
      setEditedItems([]);
    }
  }, [visible, mediaItems.length]);

  // Helper functions for navigation
  const isFirstItem = currentIndex === 0;
  const isLastItem = currentIndex === mediaItems.length - 1;
  const hasMultipleItems = mediaItems.length > 1;
  const canGoNext = !isLastItem && onNext;
  const canGoPrevious = !isFirstItem && onPrevious;

  // Ref to track latest values for any gesture handlers if needed
  const stateRef = useRef({ canGoNext, canGoPrevious, onNext, onPrevious, currentIndex, total: mediaItems.length });
  useEffect(() => {
    stateRef.current = { canGoNext, canGoPrevious, onNext, onPrevious, currentIndex, total: mediaItems.length };
  }, [canGoNext, canGoPrevious, onNext, onPrevious, currentIndex, mediaItems.length]);

  const handleIndexChanged = useCallback((index: number) => {
    if (index === currentIndex) return;
    
    if (index > currentIndex) {
      const diff = index - currentIndex;
      for (let i = 0; i < diff; i++) {
        onNext?.();
      }
    } else if (index < currentIndex) {
      const diff = currentIndex - index;
      for (let i = 0; i < diff; i++) {
        onPrevious?.();
      }
    }
  }, [currentIndex, onNext, onPrevious]);

  // Get current media item from the edited items array, or fall back to original
  const getCurrentMediaItem = () => {
    if (editedItems.length > 0 && currentIndex < editedItems.length) {
      return editedItems[currentIndex];
    }
    if (mediaItems.length > 0 && currentIndex < mediaItems.length) {
      return mediaItems[currentIndex];
    }
    return mediaItem;
  };

  const currentMediaItem = getCurrentMediaItem();

  const handleEnhance = () => {
    if (currentMediaItem && !isLoading) {
      setIsLoading(true);
      openEditor();
    }
  };

  const handleCrop = () => {
    if (currentMediaItem && !isLoading) {
      setIsLoading(true);
      openEditor();
    }
  };

  const handleFilters = () => {
    if (currentMediaItem && !isLoading) {
      setIsLoading(true);
      openEditor();
    }
  };

  const handleText = () => {
    if (currentMediaItem && !isLoading) {
      setIsLoading(true);
      openEditor();
    }
  };

  const openEditor = () => {
    if (!currentMediaItem) return;

    if (currentMediaItem.mediaType === 'photo') {
      openPhotoEditor();
    } else {
      openVideoEditor();
    }
  };

  const openPhotoEditor = async () => {
    if (!currentMediaItem) return;

    const configuration: PhotoConfig = {
      export: {
        image: {
          format: ImageFormat.JPEG,
          quality: 0.8,
        },
      },
    };

    try {
      const result = await PESDK.openEditor(currentMediaItem.uri, configuration);
      setIsLoading(false);

      if (result) {
        // Get updated metadata for the edited image
        let width = currentMediaItem.width || 0;
        let height = currentMediaItem.height || 0;
        let fileSize = 0;

        try {
          // Get file size of edited image
          const filePath = result.image.replace('file://', '');
          const fileStats = await RNFS.stat(filePath);
          fileSize = fileStats.size || 0;

          // Get dimensions of edited image
          const dimensions = await new Promise<{ width: number; height: number }>((resolve, reject) => {
            Image.getSize(
              result.image,
              (w, h) => resolve({ width: w, height: h }),
              reject
            );
          });
          width = dimensions.width;
          height = dimensions.height;
        } catch (error) {
          console.warn('Failed to get metadata for edited image:', error);
          // Keep original dimensions if we can't get new ones
        }

        const editedMedia: MediaItem = {
          ...currentMediaItem,
          uri: result.image,
          width,
          height,
          fileSize: fileSize > 0 ? fileSize : currentMediaItem?.fileSize || 0,
        };

        if (hasMultipleItems || fromChatGallery) {
          const updatedItems = [...editedItems];
          updatedItems[currentIndex] = editedMedia;
          setEditedItems(updatedItems);
          setIsEditingDone(true);
          // Don't close - allow user to continue editing other items
        } else {
          // Single item & not from chat gallery - save immediately
          onSave(editedMedia);
        }
      }
    } catch (error) {
      setIsLoading(false);
      console.error('Photo editor error:', error);
      Alert.alert('Error', 'Failed to open photo editor');
    }
  };

  const openVideoEditor = async () => {
    if (!currentMediaItem) return;

    const configuration: VideoConfig = {
      export: {
        video: {
          quality: 0.8,
        },
      },
    };

    try {
      const result = await VESDK.openEditor(currentMediaItem.uri, configuration);
      setIsLoading(false);

      if (result) {
        // Get updated file size for the edited video
        let fileSize = 0;

        try {
          const filePath = result.video.replace('file://', '');
          const fileStats = await RNFS.stat(filePath);
          fileSize = fileStats.size || 0;
        } catch (error) {
          console.warn('Failed to get file size for edited video:', error);
        }

        const editedMedia: MediaItem = {
          ...currentMediaItem,
          uri: result.video,
          fileSize: fileSize > 0 ? fileSize : currentMediaItem?.fileSize || 0,
        };

        // Update the edited items array instead of calling onSave immediately
        if (hasMultipleItems || fromChatGallery) {
          const updatedItems = [...editedItems];
          updatedItems[currentIndex] = editedMedia;
          setEditedItems(updatedItems);
          // Don't close - allow user to continue editing other items
        } else {
          // Single item - save immediately
          // onSave will handle closing the editor
          onSave(editedMedia);
        }
      }
    } catch (error) {
      setIsLoading(false);
      console.error('Video editor error:', error);
      Alert.alert('Error', 'Failed to open video editor');
    }
  };

  const handleClose = () => {
    setShowInput(false);
    onClose();
  };

  const handleSave = () => {
    console.log('✅ [MEDIA_EDITOR] handleSave called');
    console.log('✅ [MEDIA_EDITOR] editedItems.length:', editedItems.length);
    console.log('✅ [MEDIA_EDITOR] mediaItems.length:', mediaItems.length);
    console.log('✅ [MEDIA_EDITOR] fromChatGallery:', fromChatGallery);
    console.log('✅ [MEDIA_EDITOR] onSave exists:', !!onSave);
    
    const itemsToSave = editedItems.length > 0 ? editedItems : mediaItems;
    console.log('✅ [MEDIA_EDITOR] itemsToSave.length:', itemsToSave.length);
    
    if (itemsToSave.length > 0 && onSave) {
      console.log('✅ [MEDIA_EDITOR] Calling onSave with', itemsToSave.length, 'items');
      onSave(itemsToSave);
      console.log('✅ [MEDIA_EDITOR] onSave called successfully');
    } else {
      console.warn('⚠️ [MEDIA_EDITOR] Cannot save - itemsToSave:', itemsToSave.length, 'onSave:', !!onSave);
    }
    
    if(fromChatGallery) {
      setShowInput(false);
    }
  };

  if (!visible || !currentMediaItem) return null;

  return (
    <Modal visible={visible} transparent={true} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            {/* <TouchableOpacity onPress={onClose} style={styles.headerButton}>
              <CloseIcon width={24} height={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>
              New Post / {currentMediaItem?.mediaType === 'photo' ? 'Photo' : 'Video'} Editor
            </Text> */}
            {hasMultipleItems && !fromChatGallery && (
              <View style={styles.itemCounter}>
                <Text style={styles.counterText}>
                  {currentIndex + 1}/{mediaItems.length || itemsToShow.length}
                </Text>
              </View>
            )}
          </View>

          {fromChatGallery === true ? (
            <View style={styles.imagePreviewContainer}>
              <View style={styles.topHeader}>
                {showInput && (
                  <View style={styles.headerContainer}>
                    <ArrowUp width={13} height={16} color={'rgba(255, 255, 255, 0.40)'} />
                    <TextSecondary style={styles.textSecondary}>Mason Rivera</TextSecondary>
                  </View>
                )}
                {!showInput && fromChatGallery && (
                  <View />
                )}
                {hasMultipleItems && (
                  <View style={styles.imageCounter}>
                    <Text style={styles.imgCounterText}>{currentIndex + 1}</Text>
                  </View>
                )}
              </View>
              <Swiper
                index={currentIndex}
                loop={false}
                onIndexChanged={handleIndexChanged}
                showsPagination={false}
                containerStyle={{ flex: 1 }}
              >
                {itemsToShow.map((item, index) => {
                  const isActive = index === currentIndex;

                  return (
                    <View
                      key={item.id}
                      style={{
                        width: screenWidth,
                        height: 540,
                        justifyContent: 'center',
                        alignItems: 'center',
                        position: 'relative',
                      }}
                    >
                      {item.mediaType === 'photo' ? (
                        <Image
                          source={{ uri: item.uri }}
                          style={{
                            width: screenWidth,
                            height: screenHeight * 0.7,
                          }}
                          resizeMode="cover"
                        />
                      ) : (
                        <Video
                          source={{ uri: item.uri }}
                          style={{
                            width: screenWidth,
                            height: screenHeight * 0.7,
                          }}
                          resizeMode="cover"
                          paused={!isActive}
                          repeat
                        />
                      )}

                      {/* BtnPlusIcon for camera source */}
                      {source === 'camera' && (
                        <TouchableOpacity
                          style={styles.plusIcon}
                          onPress={() => {
                            onClose();
                            onOpenCamera?.();
                          }}
                        >
                          <BtnPlusIcon width={50} height={50} color={'white'} />
                        </TouchableOpacity>
                      )}

                    </View>
                  );
                })}

              </Swiper>
            </View>
          ) : (
            <View style={styles.previewContainer}>
              <Swiper
                index={currentIndex}
                loop={false}
                onIndexChanged={handleIndexChanged}
                showsPagination={false}
                containerStyle={{ flex: 1 }}
                scrollEnabled={itemsToShow.length > 1}
              >
                {itemsToShow.map((item, index) => {
                  const isActive = index === currentIndex;

                  return (
                    <View
                      key={item.id}
                      style={{
                        flex: 1,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      {item.mediaType === 'photo' ? (
                        <Image source={{ uri: item.uri }} style={styles.previewImage} resizeMode="cover" />
                      ) : (
                        <Video
                          source={{ uri: item.uri }}
                          style={styles.previewImage}
                          resizeMode="cover"
                          paused={!isActive}
                          repeat
                          muted
                        />
                      )}
                    </View>
                  );
                })}
              </Swiper>

              {/* Video Timeline (placeholder) */}
              {currentMediaItem?.mediaType === 'video' && (
                <View style={styles.videoTimeline}>
                  <View style={styles.timelineBar} />
                  <View style={styles.timelineHandle} />
                </View>
              )}
            </View>
          )}

          {/* Editing Tools */}
          <View style={[
            styles.toolsContainer,
            fromChatGallery && { borderTopWidth: 0, marginBottom: 86 }
          ]}>
            {/* Enhance Tool */}
            <TouchableOpacity
              style={[styles.toolButton, isLoading && styles.disabledToolButton]}
              onPress={handleEnhance}
              disabled={isLoading}
            >
              <EnhanceIcon width={17} height={17} color={isLoading ? "#666666" : "#FFFFFF"} />
              <Text style={[styles.toolText, isLoading && styles.disabledToolText]}>Enhance</Text>
            </TouchableOpacity>

            {/* Crop Tool */}
            <TouchableOpacity
              style={[styles.toolButton, isLoading && styles.disabledToolButton]}
              onPress={handleCrop}
              disabled={isLoading}
            >
              <CropIcon width={17} height={17} color={isLoading ? "#666666" : "#FFFFFF"} />
              <Text style={[styles.toolText, isLoading && styles.disabledToolText]}>Crop</Text>
            </TouchableOpacity>

            {/* Filters Tool */}
            <TouchableOpacity
              style={[styles.toolButton, isLoading && styles.disabledToolButton]}
              onPress={handleFilters}
              disabled={isLoading}
            >
              <FilterIcon width={17} height={17} color={isLoading ? "#666666" : "#FFFFFF"} />
              <Text style={[styles.toolText, isLoading && styles.disabledToolText]}>Filters</Text>
            </TouchableOpacity>

            {/* Text Tool */}
            <TouchableOpacity
              style={[styles.toolButton, isLoading && styles.disabledToolButton]}
              onPress={handleText}
              disabled={isLoading}
            >
              <TextIcon width={17} height={17} color={isLoading ? "#666666" : "#FFFFFF"} />
              <Text style={[styles.toolText, isLoading && styles.disabledToolText]}>Text</Text>
            </TouchableOpacity>
          </View>

          {/* Loading State */}
          {!fromChatGallery && isLoading && (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Opening editor...</Text>
            </View>
          )}

          {fromChatGallery && isLoading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color="red" />
            </View>
          )}

          {/* Action Buttons */}
          {fromChatGallery ? (
            !showInput ? (
              <View style={styles.chatActionButtons}>
                <TouchableOpacity onPress={handleClose}>
                  <Text style={styles.chatCancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setShowInput(true)} // Show MessageTextInput
                >
                  <Text style={styles.chatDoneButtonText}>Done</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.bottomInputWrapper}>
                <MessageTextInput
                  value={""}
                  onChangeText={() => {}}
                  onEmojiPress={() => { }}
                  onClose={handleClose}
                  handleSave={handleSave}
                />
              </View>
            )
          ) : (
            <View style={[styles.actionButtons, fromChatGallery && { borderTopWidth: 0 }]}>
              <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.doneButton, (!canGoNext && !isLastItem) && styles.disabledButton]}
                onPress={() => {
                  console.log('✅ [MEDIA_EDITOR] Done/Next button pressed');
                  console.log('✅ [MEDIA_EDITOR] canGoNext:', canGoNext);
                  console.log('✅ [MEDIA_EDITOR] isLastItem:', isLastItem);
                  if (canGoNext && onNext) {
                    console.log('✅ [MEDIA_EDITOR] Calling onNext');
                    onNext();
                  } else {
                    console.log('✅ [MEDIA_EDITOR] Calling handleSave');
                    handleSave();
                  }
                }}
                disabled={!canGoNext && !isLastItem}
              >
                <Text style={styles.doneButtonText}>
                  {isLastItem ? 'Done' : 'Next'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal >
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#0B0C13',
  },
  container: {
    flex: 1,
    backgroundColor: '#0B0C13',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerButton: {
    padding: 8,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  itemCounter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageCounter: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '500',
  },
  imgCounterText: {
    color: '#000000',
    fontSize: 18,
    fontWeight: '600',
  },
  previewContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  previewImage: {
    width: screenWidth,
    height: (screenHeight) * 0.6,
    borderRadius: 12,
  },
  videoTimeline: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
  },
  timelineBar: {
    flex: 1,
    backgroundColor: '#8B5CF6',
    borderRadius: 2,
  },
  timelineHandle: {
    position: 'absolute',
    top: -6,
    right: 0,
    width: 16,
    height: 16,
    backgroundColor: '#8B5CF6',
    borderRadius: 8,
  },
  toolsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#333333',
    gap: 12,
  },
  toolsList: {
    paddingHorizontal: 20,
  },
  toolButton: {
    width: 74,
    height: 74,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  activeToolButton: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
  },
  toolText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  activeToolText: {
    color: '#8B5CF6',
  },
  filtersContainer: {
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  filtersTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 15,
    paddingHorizontal: 20,
  },
  filtersList: {
    paddingHorizontal: 20,
  },
  filterButton: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 15,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  activeFilterButton: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
  },
  filterColor: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginBottom: 8,
  },
  filterText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  activeFilterText: {
    color: '#8B5CF6',
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  chatActionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
    paddingHorizontal: 20,
    marginTop: -50,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
  },
  chatCancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  chatCancelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginTop: -30,
  },
  doneButton: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 10,
    borderRadius: 8,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  chatDoneButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginTop: -30,
  },
  enhanceContainer: {
    backgroundColor: '#2C2C2E',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  enhanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  enhanceButton: {
    padding: 8,
  },
  enhanceTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderTrack: {
    flex: 1,
    height: 4,
    backgroundColor: '#333333',
    borderRadius: 2,
    marginRight: 15,
    position: 'relative',
  },
  sliderProgress: {
    height: 4,
    backgroundColor: '#007AFF',
    borderRadius: 2,
  },
  sliderThumb: {
    position: 'absolute',
    top: -8,
    width: 20,
    height: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#007AFF',
    transform: [{ translateX: -10 }],
  },
  sliderValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    minWidth: 30,
    textAlign: 'center',
  },
  valueButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  valueButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  activeValueButton: {
    backgroundColor: '#007AFF',
  },
  valueButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  activeValueButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  loadingContainer: {
    backgroundColor: '#2C2C2E',
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  disabledToolButton: {
    opacity: 0.5,
  },
  disabledToolText: {
    color: '#666666',
  },
  disabledButton: {
    backgroundColor: '#666666',
  },
  imagePreviewContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textSecondary: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.40)',
    fontWeight: '500',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 18,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bottomInputWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 10,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: screenWidth,
    height: screenHeight,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  plusIcon: {
    position: 'absolute',
    bottom: -16,
    right: 16,
    zIndex: 10,
  }
});

export default MediaEditor;
