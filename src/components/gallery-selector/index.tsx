import React, { FC, useEffect, useState, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  Dimensions,
  Platform,
  PermissionsAndroid,
  ScrollView
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import RNFS from 'react-native-fs';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';

import ArrowLeftIcon from 'assets/svgs/arrow-left.svg';
import CameraIcon from 'assets/svgs/camera.svg';
import CloseIcon from 'assets/svgs/close.svg';
import CameraCapture from '../camera-capture';

const { width: screenWidth } = Dimensions.get('window');
const imageSize = (screenWidth - 30) / 3; // 3 columns with padding

export interface MediaItem {
  id: string;
  uri: string;
  mediaType: 'photo' | 'video';
  width?: number;
  height?: number;
  fileName?: string;
  fileSize?: number;
  duration?: number;
  type?: string; // Mime type
}

interface GallerySelectorProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (selectedItems: MediaItem[]) => void;
  maxSelection?: number;
  allowMultiple?: boolean;
  mediaType?: 'photo' | 'video' | 'mixed';
  preSelectedItems?: MediaItem[];
  onCameraCapture?: (uri: string, type: 'photo' | 'video', metadata?: {
    fileSize?: number;
    duration?: number;
    width?: number;
    height?: number;
    fileName?: string;
  }) => void;
  onEditMedia?: (mediaItems: MediaItem[]) => void;
  onOpenCamera?: () => void; // ✅ Callback when user clicks camera option
}

const GallerySelector: FC<GallerySelectorProps> = ({
  visible,
  onClose,
  onSelect,
  maxSelection = 10,
  allowMultiple = true,
  mediaType = 'mixed',
  preSelectedItems = [],
  onCameraCapture,
  onEditMedia,
  onOpenCamera
}) => {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [selected, setSelected] = useState<MediaItem[]>(preSelectedItems);
  const [loading, setLoading] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isCameraVisible, setIsCameraVisible] = useState(false);
  const [capturedMedia, setCapturedMedia] = useState<MediaItem | null>(null);
  const selectionRef = useRef<MediaItem[]>(preSelectedItems);
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (visible) {
      if (preSelectedItems.length > 0) {
        console.log('Gallery opened with pre-selected items:', preSelectedItems.length);
        setMedia(preSelectedItems);
        setSelected(preSelectedItems);
        selectionRef.current = preSelectedItems; // Sync ref
        setHasPermission(true);
        setLoading(false);
      } else {
        console.log('Gallery opened, opening native image picker...');
        handleOpenImagePicker();

      }
    } else {
      // Modal fully closed: reset internal selection so we don't carry
      // old items into the next open (which was causing removed photos
      // to still be counted in the Add button).
      setMedia([]);
      setSelected([]);
      selectionRef.current = [];
      setHasPermission(null);
      setLoading(false);
      // Clear any pending loading timeout when modal is closed
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }
      FastImage.clearMemoryCache();
    }
  }, [visible]);

  // Handle preSelectedItems changes without resetting selection
  useEffect(() => {
    if (visible && preSelectedItems.length > 0) {
      setMedia(preSelectedItems);
      // Only update selected if it's empty or if preSelectedItems has changed significantly
      if (selectionRef.current.length === 0 || preSelectedItems.length !== selectionRef.current.length) {
        setSelected(preSelectedItems);
        selectionRef.current = preSelectedItems;
      }
    }
  }, [preSelectedItems, visible]);

  const handleOpenImagePicker = () => {
    setLoading(true);
    // Safety timeout: if the native picker never responds on iOS,
    // stop showing the infinite "Loading media..." state.
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
    }
    loadingTimeoutRef.current = setTimeout(() => {
      if (Platform.OS === 'ios') {
        console.warn('[GallerySelector] Image picker timeout – resetting loading state');
        setLoading(false);
        if (media.length === 0) {
          // Show permission / empty state so user can retry
          setHasPermission(false);
        }
      } else {
        setLoading(false);
      }
      loadingTimeoutRef.current = null;
    }, 10000);

    const options = {
      mediaType: mediaType === 'mixed' ? 'mixed' as const : mediaType,
      selectionLimit: allowMultiple ? 0 : 1,
      includeBase64: false,
    };

    launchImageLibrary(options, response => {
      // Native picker responded – clear timeout
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }

      if (response.didCancel) {
        console.log('User cancelled image picker');
        setLoading(false);
        onClose();
      } else if (response.errorCode) {
        console.error('Image picker error:', response.errorMessage);
        setLoading(false);
        setHasPermission(false);
      } else if (response.assets && response.assets.length > 0) {
        const mediaItems: MediaItem[] = response.assets
          .filter(asset => {
            // Filter by media type
            if (mediaType === 'photo' && !asset.type?.startsWith('image')) return false;
            if (mediaType === 'video' && !asset.type?.startsWith('video')) return false;

            // Video size and duration validation
            if (asset.type?.startsWith('video')) {
              const MAX_VIDEO_SIZE_MB = 200;
              const MAX_VIDEO_DURATION_SEC = 5 * 60;
              const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024;

              if (asset.fileSize && asset.fileSize > MAX_VIDEO_SIZE_BYTES) return false;
              if (asset.duration && asset.duration > MAX_VIDEO_DURATION_SEC) return false;
            }

            return true;
          })
          .map(asset => ({
            id: `${Date.now()}_${Math.random()}`,
            uri: asset.uri || '',
            mediaType: asset.type?.startsWith('video') ? 'video' : 'photo',
            width: asset.width,
            height: asset.height,
            fileName: asset.fileName,
            fileSize: asset.fileSize,
            duration: asset.duration,
            type: asset.type,
          }));

        // ✅ Set media FIRST, then set loading to false to prevent "No photos found" flash
        // React batches state updates, so we set them together but media goes first
        setMedia(mediaItems);
        setHasPermission(true);
        // Set loading to false after media is set (in the same batch, React will handle it correctly)
        setLoading(false);

        // ✅ Preload all images for instant display
        const imageUris = mediaItems
          .filter(item => item.mediaType === 'photo' && item.uri)
          .slice(0, 20)
          .map(item => ({
            uri: item.uri,
            priority: FastImage.priority.normal,
            cache: FastImage.cacheControl.immutable
          }));

        if (imageUris.length > 0) {
          FastImage.preload(imageUris);
        }
      } else {
        setLoading(false);
        setHasPermission(false);
      }
    });
  };

  const toggleSelect = (item: MediaItem) => {
    if (!allowMultiple) {
      const newSelection = [item];
      // ✅ Update state immediately for instant UI feedback
      setSelected(newSelection);
      selectionRef.current = newSelection;

      // ✅ Preload image for instant display
      if (item.uri) {
        FastImage.preload([{ uri: item.uri, priority: FastImage.priority.high }]);
      }
      return;
    }

    const isSelected = selectionRef.current.some(selectedItem => selectedItem.id === item.id);

    if (isSelected) {
      const newSelection = selectionRef.current.filter(selectedItem => selectedItem.id !== item.id);
      // ✅ Update state immediately
      setSelected(newSelection);
      selectionRef.current = newSelection;
    } else {
      if (selectionRef.current.length >= maxSelection) {
        console.log(`Maximum ${maxSelection} items can be selected`);
        return;
      }
      const newSelection = [...selectionRef.current, item];
      // ✅ Update state immediately for instant UI feedback
      setSelected(newSelection);
      selectionRef.current = newSelection;

      // ✅ Preload image for instant display in selected strip
      if (item.uri) {
        FastImage.preload([{ uri: item.uri, priority: FastImage.priority.high }]);
      }
    }
  };

  const handleItemPress = (item: MediaItem, index: number) => {
    if (index === 0 && media.length === 0) {
      // Camera option - check if parent wants to handle it
      if (onOpenCamera) {
        onOpenCamera(); // ✅ Let parent handle camera opening
      } else {
        handleOpenCamera(); // Fallback to internal camera
      }
    } else {
      toggleSelect(item);
    }
  };

  const handleOpenCamera = () => {
    setIsCameraVisible(true);
  };

  const handleCloseCamera = () => {
    setIsCameraVisible(false);
  };

  const handleCameraCapture = async (
    uri: string,
    type: 'photo' | 'video',
    metadata?: {
      fileSize?: number;
      duration?: number;
      width?: number;
      height?: number;
      fileName?: string;
    }
  ) => {
    // Normalize URI for React Native Image/Video (ensure file:// scheme on VisionCamera path)
    const normalizeUri = (path: string) => {
      if (!path) return path;
      if (path.startsWith('file://') || path.startsWith('content://') || path.startsWith('http')) {
        return path;
      }
      return `file://${path}`;
    };

    const normalizedUri = normalizeUri(uri);

    // Get actual file metadata - use provided metadata if available, otherwise fetch
    let width = metadata?.width || 0;
    let height = metadata?.height || 0;
    let fileSize = metadata?.fileSize || 0;
    let duration = metadata?.duration;

    try {
      // If metadata not provided, get from file system
      if (!fileSize || !width || !height) {
        const filePath = normalizedUri.replace('file://', '');
        const fileStats = await RNFS.stat(filePath);
        fileSize = fileSize || fileStats.size || 0;

        // Get image dimensions if it's a photo and not provided
        if (type === 'photo' && (!width || !height)) {
          try {
            const dimensions = await new Promise<{ width: number; height: number }>((resolve, reject) => {
              Image.getSize(
                normalizedUri,
                (w, h) => resolve({ width: w, height: h }),
                reject
              );
            });
            width = dimensions.width;
            height = dimensions.height;
          } catch (error) {
            console.warn('Failed to get image dimensions:', error);
            // Set default dimensions if we can't get them
            width = width || 1080;
            height = height || 1920;
          }
        } else if (type === 'video' && (!width || !height)) {
          // For videos, set default dimensions if not provided
          width = width || 1080;
          height = height || 1920;
        }
      }

      // For videos, try to get duration if not provided
      if (type === 'video' && !duration) {
        // Duration is typically in seconds from the video file
        // If we can't get it, we'll leave it as 0 or undefined
        // The video player will determine actual duration
        duration = 0;
      }
    } catch (error) {
      console.warn('Failed to get file metadata:', error);
      // Set defaults if not provided
      if (!width || !height) {
        width = width || 1080;
        height = height || 1920;
      }
    }

    // Create a new MediaItem from the captured media with actual metadata
    const newMediaItem: MediaItem = {
      id: `${Date.now()}_${Math.random()}`,
      uri: normalizedUri,
      mediaType: type,
      width,
      height,
      fileName: metadata?.fileName || `camera_${Date.now()}.${type === 'photo' ? 'jpg' : 'mp4'}`,
      fileSize,
      duration: type === 'video' ? (duration || 0) : undefined,
      type: type === 'photo' ? 'image/jpeg' : 'video/mp4'
    };

    console.log('✅ Created media item with metadata:', {
      type,
      fileSize,
      duration,
      width,
      height,
      fileName: newMediaItem.fileName
    });

    // Store captured media for preview
    setCapturedMedia(newMediaItem);

    // Add to media list and select it immediately
    // Check if item already exists to prevent duplicates
    const existingIndex = media.findIndex(item => item.uri === normalizedUri);
    if (existingIndex === -1) {
      setMedia(prev => [newMediaItem, ...prev]);
      setSelected(prev => {
        // Check if already selected to prevent duplicates
        const isAlreadySelected = prev.some(item => item.uri === normalizedUri);
        if (!isAlreadySelected) {
          return [newMediaItem, ...prev];
        }
        return prev;
      });
      selectionRef.current = selectionRef.current.filter(item => item.uri !== normalizedUri);
      selectionRef.current = [newMediaItem, ...selectionRef.current];
    } else {
      // If exists, just select it
      const existingItem = media[existingIndex];
      setSelected(prev => {
        const isAlreadySelected = prev.some(item => item.id === existingItem.id);
        if (!isAlreadySelected) {
          return [existingItem, ...prev];
        }
        return prev;
      });
      const alreadyInSelection = selectionRef.current.some(item => item.id === existingItem.id);
      if (!alreadyInSelection) {
        selectionRef.current = [existingItem, ...selectionRef.current];
      }
    }

    // Close camera but keep gallery open
    setIsCameraVisible(false);

    // Don't call onCameraCapture callback here - media will be handled through onSelect/onEditMedia flow
  };

  const handleAddCapturedMedia = () => {
    // Media is already added to the list in handleCameraCapture
    // Just clear the preview state
    if (capturedMedia) {
      setCapturedMedia(null);
    }
  };

  const handleRetakePhoto = () => {
    setCapturedMedia(null);
    setIsCameraVisible(true);
  };

  const handleDone = () => {
    console.log('✅ [GALLERY] Add button pressed');
    console.log('✅ [GALLERY] State selected count:', selected.length);
    console.log('✅ [GALLERY] State selected ids:', selected.map(i => i.id));
    console.log('✅ [GALLERY] Ref selection ids:', selectionRef.current.map(i => i.id));

    const itemsToProcess = selected;

    if (itemsToProcess.length === 0) {
      console.warn('⚠️ [GALLERY] No items selected, cannot proceed');
      return;
    }

    // Keep ref in sync but treat state as source of truth
    selectionRef.current = itemsToProcess;

    try {
      onSelect(itemsToProcess);
      console.log('✅ [GALLERY] onSelect called successfully (count=', itemsToProcess.length, ')');
    } catch (error) {
      console.error('❌ [GALLERY] Error in onSelect:', error);
    }

    if (onEditMedia) {
      try {
        console.log('✅ [GALLERY] Calling onEditMedia with', itemsToProcess.length, 'items');
        onEditMedia(itemsToProcess);
        console.log('✅ [GALLERY] onEditMedia called successfully');
      } catch (error) {
        console.error('❌ [GALLERY] Error in onEditMedia:', error);
        onClose();
      }
    } else {
      console.log('✅ [GALLERY] No onEditMedia, closing gallery');
      onClose();
    }
  };

  const handleDeselectItem = (itemId: string) => {
    console.log('🖼️ [GALLERY] handleDeselectItem called for id=', itemId);
    console.log('🖼️ [GALLERY]  BEFORE deselect, selectedIds=', selected.map(s => s.id), 'refIds=', selectionRef.current.map(s => s.id));

    // Source of truth: selected state
    const newSelection = selected.filter(item => item.id !== itemId);
    setSelected(newSelection);
    selectionRef.current = newSelection;

    console.log('🖼️ [GALLERY]  AFTER deselect, selectedIds=', newSelection.map(s => s.id), 'refIds=', selectionRef.current.map(s => s.id));
  };


  const renderMediaItem = ({ item, index }: { item: MediaItem; index: number }) => {
    const isSelected = selectionRef.current.some(selectedItem => selectedItem.id === item.id);
    const selectedIndex = selectionRef.current.findIndex(selectedItem => selectedItem.id === item.id);
    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.mediaItem,
          //   isSelected && styles.selectedItem
        ]}
        onPress={() => handleItemPress(item, index)}
        activeOpacity={0.8}
      >
        {/* ✅ Use FastImage for instant loading and caching */}
        {item.mediaType === 'video' ? (
          <Video
            source={{ uri: item.uri }}
            style={styles.mediaImage}
            resizeMode="cover"
            paused={true}
            muted={true}
          />
        ) : item.uri?.startsWith('ph://') ? (
          <Image
            source={{ uri: item.uri }}
            style={styles.mediaImage}
            resizeMode="cover"
          />
        ) : (
          <FastImage
            source={{
              uri: item.uri,
              priority: isSelected ? FastImage.priority.high : FastImage.priority.normal,
              cache: FastImage.cacheControl.immutable
            }}
            style={styles.mediaImage}
            resizeMode={FastImage.resizeMode.cover}
          />
        )}

        {item.mediaType === 'video' && (
          <View style={styles.videoIndicator}>
            <Text style={styles.videoDuration}>
              {item.duration ? `${Math.floor(item.duration / 60)}:${Math.floor(item.duration % 60).toString().padStart(2, '0')}` : '0:00'}
            </Text>
          </View>
        )}

        {/* Always show circle, filled when selected */}
        <View style={styles.selectedOverlay}>
          <View style={[
            styles.selectionCircle,
            isSelected && styles.selectedCircle
          ]}>
            {isSelected && selectedIndex >= 0 && (
              <Text style={styles.selectionNumber}>{selectedIndex + 1}</Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderCameraItem = () => (
    <TouchableOpacity
      key="camera-item"
      style={styles.cameraItem}
      onPress={() => {
        if (onOpenCamera) {
          onOpenCamera(); // ✅ Let parent handle camera opening
        } else {
          handleOpenCamera(); // Fallback to internal camera
        }
      }}
      activeOpacity={0.8}
    >
      <CameraIcon width={32} height={32} color="#FFFFFF" />
      <Text style={styles.cameraText}>Camera</Text>
    </TouchableOpacity>
  );

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent={true} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.backButton}>
              <CloseIcon width={16} height={16} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Gallery</Text>
            <View style={{ width: 24, height: 24 }} />
          </View>

          {/* Instructional Text */}
          <View style={styles.instructionContainer}>
            <Text style={styles.instructionText}>
              You can choose which photos or videos will be accessible to the app.
            </Text>
          </View>

          {/* Content */}
          <View style={styles.content}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Loading media...</Text>
              </View>
            ) : capturedMedia ? (
              <View style={styles.capturedMediaContainer}>
                <Text style={styles.capturedMediaTitle}>
                  {capturedMedia.mediaType === 'video' ? 'Video Recorded!' : 'Photo Captured!'}
                </Text>
              
                <View style={styles.capturedMediaActions}>
                  <TouchableOpacity onPress={handleRetakePhoto} style={styles.retakeButton}>
                    <Text style={styles.retakeButtonText}>
                      {capturedMedia.mediaType === 'video' ? 'Re-record' : 'Retake'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleAddCapturedMedia} style={styles.addGalleryView}>
                    <Text style={styles.addButtonText}>Add to Gallery</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : hasPermission === false ? (
              <View style={styles.permissionContainer}>
                <Text style={styles.permissionText}>
                  Permission is required to access your media library.
                </Text>
                <TouchableOpacity onPress={handleOpenImagePicker} style={styles.permissionButton}>
                  <Text style={styles.permissionButtonText}>Grant Permission</Text>
                </TouchableOpacity>
              </View>
            ) : !loading && media.length === 0 && selected.length === 0 && selectionRef.current.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No photos found</Text>
                <TouchableOpacity onPress={handleOpenImagePicker} style={styles.selectButton}>
                  <Text style={styles.selectButtonText}>Select Photos</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.galleryContainer}>
                <ScrollView
                  style={styles.scrollableContent}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.scrollContentContainer}
                >
                  <View style={styles.mediaGrid}>
                    {renderCameraItem()}
                    {media.map((item, index) => renderMediaItem({ item, index }))}
                  </View>
                </ScrollView>
              </View>
            )}
          </View>

          {/* Selected Images Strip */}
          {selected.length > 0 && (
            <View style={styles.selectedImagesContainer}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.selectedImagesScroll}
              >
                {selected.map((item, index) => (
                  <View key={item.id} style={styles.selectedImageItem}>
                    {/* ✅ Use different renderers for photo vs video to avoid blank thumbnails on iOS */}
                    {item.mediaType === 'video' ? (
                      <Video
                        source={{ uri: item.uri }}
                        style={styles.selectedImage}
                        resizeMode="cover"
                        paused
                        muted
                      />
                    ) : (
                      <FastImage
                        source={{
                          uri: item.uri,
                          priority: FastImage.priority.high,
                          cache: FastImage.cacheControl.immutable
                        }}
                        style={styles.selectedImage}
                        resizeMode={FastImage.resizeMode.cover}
                      />
                    )}

                    <TouchableOpacity
                      style={styles.deselectButton}
                      onPress={() => handleDeselectItem(item.id)}
                    >
                      <CloseIcon width={12} height={12} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Add Button */}
          {selected.length > 0 && (
            <View style={styles.bottomContainer}>
              <TouchableOpacity
                onPress={handleDone}
                style={styles.addButton}
                activeOpacity={0.7}
                disabled={false}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text
                  style={[
                    styles.addButtonText,
                    Platform.select({
                      ios: { fontFamily: 'System' }
                    })
                  ]}
                >
                  Add
                </Text>
                <View style={styles.countBadge}>
                  <Text style={styles.countText}>
                    {selected.length}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </SafeAreaView>

      {/* Camera Component */}
      <CameraCapture
        visible={isCameraVisible}
        onClose={handleCloseCamera}
        onCapture={handleCameraCapture}
        initialMode="photo"
      />

    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  backButton: {
    backgroundColor:'#FFFFFF0D' ,
    padding:8,
    borderRadius:100,
    justifyContent:'center',
    alignItems:'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  cancelButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  instructionContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  instructionText: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'left',
    opacity: 0.8,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  permissionText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  permissionButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 20,
  },
  selectButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  selectButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  galleryContainer: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: 10,
    overflow: 'hidden',
  },
  scrollableContent: {
    flex: 1,
  },
  scrollContentContainer: {
    paddingBottom: 20,
  },
  mediaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    paddingLeft: 4,
    // overflow: 'hidden',
  },
  mediaItem: {
    width: imageSize,
    height: imageSize,
    margin: 2,
    position: 'relative',
  },
  selectedItem: {
    borderWidth: 3,
    borderColor: '#8B5CF6',
  },
  mediaImage: {
    width: '100%',
    height: '100%',
  },
  videoIndicator: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  videoDuration: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  selectedOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  selectionCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedCircle: {
    backgroundColor: '#FFFFFF',
  },
  selectionNumber: {
    color: '#000000',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cameraItem: {
    width: imageSize,
    height: imageSize,
    // margin: 2,
    borderRadius: 0,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 5,
    fontWeight: '500',
  },
  capturedMediaContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  capturedMediaTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
  },
  capturedMediaPreview: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginBottom: 30,
    backgroundColor: '#2a2a2a',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  videoPreview: {
    width: '100%',
    height: '100%',
  },
  videoDurationOverlay: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  videoPreviewDuration: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  capturedMediaActions: {
    flexDirection: 'row',
    gap: 20,
  },
  retakeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retakeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#333333',
    zIndex: 10,
  },
  addButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: Platform.select({ ios: 14, android: 12 }),
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  addGalleryView: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  addButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  countBadge: {
    backgroundColor: '#000000',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  selectedImagesContainer: {
    backgroundColor: '#2a2a2a',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  selectedImagesScroll: {
    paddingRight: 20,
  },
  selectedImageItem: {
    width: 60,
    height: 60,
    marginRight: 10,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  selectedImage: {
    width: '100%',
    height: '100%',
  },
  deselectButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default GallerySelector;