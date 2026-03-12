import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
  PermissionsAndroid,
  Platform,
  Dimensions,
  ScrollView,
  Alert,
} from "react-native";
import { CameraRoll, PhotoIdentifier } from "@react-native-camera-roll/camera-roll";
import { Camera, useCameraDevices } from "react-native-vision-camera";
import { SafeAreaView } from "react-native-safe-area-context";
import Close from "assets/svgs/close.svg";
import CameraIcon from "assets/svgs/camera.svg";
import CloseIcon from "assets/svgs/close.svg";
import GridIcon from "assets/svgs/grid.svg";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import SettingIcon from "assets/svgs/setting-icon.svg";
import MediaEditor from "components/media-editor";
import { StoriesContentData, StoriesData } from "../add-story";
import useCompression from "hooks/useCompression";
import RNFS from 'react-native-fs';

const { width } = Dimensions.get("window");
const GAP = 6;
const IMAGE_SIZE = (width - 32 - GAP * 2) / 3;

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
};

interface StoryContentData {
  media: MediaItem[];
  display_mode: 'grid' | 'carousel';
}

const StoryGallerySelector = () => {
  const [photos, setPhotos] = useState<PhotoIdentifier[]>([]);
  const [cameraPermission, setCameraPermission] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState<PhotoIdentifier[]>([]);
  const [gallerySelectedItems, setGallerySelectedItems] = useState<MediaItem[]>([]);
  const [isMediaEditorVisible, setIsMediaEditorVisible] = useState(false);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [selectedMediaItem, setSelectedMediaItem] = useState<MediaItem | null>(null);
  const { compressMultipleMedia } = useCompression();
  // New state for story content
  const [storyContent, setStoryContent] = useState<StoryContentData>({
    media: [],
    display_mode: 'grid'
  });

  const cameraRef = useRef<Camera>(null);
  const devices = useCameraDevices();
  const device = devices.back;

  const navigation = useNavigation();

  const requestPermissions = async () => {
    console.log("Requesting permissions");

    // CAMERA Permission
    const camera = await Camera.requestCameraPermission();

    let gallery = "denied";

    if (Platform.OS === "android") {
      try {
        // Check Android version for appropriate permissions
        const androidVersion = Platform.Version;

        if (typeof androidVersion === 'number' && androidVersion >= 33) {

          const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
          ]);

          gallery =
            granted[PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES] === PermissionsAndroid.RESULTS.GRANTED &&
              granted[PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO] === PermissionsAndroid.RESULTS.GRANTED
              ? "granted"
              : "denied";
        } else {

          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
            {
              title: "Gallery Permission",
              message: "App needs access to your gallery",
              buttonNeutral: "Ask Me Later",
              buttonNegative: "Cancel",
              buttonPositive: "OK",
            }
          );

          gallery = granted === PermissionsAndroid.RESULTS.GRANTED ? "granted" : "denied";
        }
      } catch (err) {
        console.warn("Permission error:", err);
        gallery = "denied";
      }
    } else {
      // iOS کے لیے
      gallery = "granted";
    }

    console.log("Permission Results:", { camera, gallery });

    if (camera === "granted" && gallery === "granted") {
      setCameraPermission(true);
      loadPhotos();
    } else {
      // // Permission user inform 
      // Alert.alert(
      //   "Permission Required",
      //   "Please grant camera and gallery permissions to use this feature",
      //   [{ text: "OK", onPress: () => {} }]
      // );
    }
  };

  useFocusEffect(
    useCallback(() => {
      requestPermissions();
    }, [])
  );

  const loadPhotos = async () => {
    try {
      const res: { edges: PhotoIdentifier[] } = await CameraRoll.getPhotos({
        first: 60,
        assetType: 'All', // 'All' includes both images and videos
      });

      // res.edges will contain both image and video objects
      setPhotos(res.edges);

      // Optional: separate images and videos if needed
      const images = res.edges.filter(edge => edge.node.type.startsWith('image/'));
      const videos = res.edges.filter(edge => edge.node.type.startsWith('video/'));

      console.log('Images:', images.length, 'Videos:', videos.length);

    } catch (error) {
      console.log('Error loading media:', error);
      Alert.alert("Error", "Failed to load photos from gallery");
    }
  };

  const handleNavigation = () => {
    navigation.navigate("AddStory");
  };

  const handleGoBack = () => {
    navigation.goBack();
    setGallerySelectedItems([]);
    setStoryContent({ media: [], display_mode: 'grid' });
    setSelectedPhotos([]);
  };

  const toggleSelectPhoto = (photo: PhotoIdentifier) => {
    const exists = selectedPhotos.some((p) => p.node.image.uri === photo.node.image.uri);
    if (exists) {
      setSelectedPhotos((prev) => prev.filter((p) => p.node.image.uri !== photo.node.image.uri));
    } else {
      setSelectedPhotos((prev) => [...prev, photo]);
    }
  };

  const handleAddStory = async () => {
    if (selectedPhotos.length === 0) return;

    async function getRealPathFromContentUri(contentUri: string) {
      try {
        if (Platform.OS === 'android') {
          // Android content URI real path 
          const stat = await RNFS.stat(contentUri);
          return stat.path;
        } else {
          // iOS original URI return
          return contentUri;
        }
      } catch (error) {
        console.log("Error getting file path:", error);
        return null;
      }
    }

    async function copyImageToTemp(contentUri: string, mediaType: string, fileName?: string) {
      try {
        // Determine file extension
        let extension = 'jpg';
        if (mediaType?.startsWith('video/') || mediaType === 'video') {
          // Video extensions
          if (fileName) {
            const ext = fileName.split('.').pop()?.toLowerCase();
            if (ext && ['mp4', 'mov', 'mkv', 'avi', 'm4v', '3gp'].includes(ext)) {
              extension = ext;
            } else {
              extension = 'mp4';
            }
          } else {
            extension = 'mp4';
          }
        } else if (fileName) {
          // Image extensions
          const ext = fileName.split('.').pop()?.toLowerCase();
          if (ext && ['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'heif'].includes(ext)) {
            extension = ext;
          }
        }

        const destPath = `${RNFS.TemporaryDirectoryPath}temp_${Date.now()}.${extension}`;

        if (Platform.OS === 'ios') {
          // iOS approach
          if (contentUri.startsWith('ph://')) {
            // Photos library copy 
            await RNFS.copyAssetsFileIOS(contentUri, destPath, 0, 0);
          } else if (contentUri.startsWith('assets-library://')) {
            // Assets library URI
            const realPath = await getRealPathFromContentUri(contentUri);
            if (realPath) {
              await RNFS.copyFile(realPath, destPath);
            } else {
              throw new Error("Could not resolve asset library URI");
            }
          } else {
            // Direct file path
            await RNFS.copyFile(contentUri, destPath);
          }
        } else {
          // Android
          const realPath = await getRealPathFromContentUri(contentUri);
          if (!realPath) {
            throw new Error("Could not resolve content URI");
          }
          await RNFS.copyFile(realPath, destPath);
        }

        console.log("File copied to:", destPath);
        return destPath;
      } catch (error) {
        console.log("Error copying file:", error);
        return null;
      }
    }

    // Create story ID
    const storyId = Date.now().toString();
    const contentArr: StoriesContentData[] = [];

    for (let index = 0; index < selectedPhotos.length; index++) {
      const p = selectedPhotos[index];
      let uri = p.node.image.uri || '';
      console.log("Processing media:", {
        uri,
        type: p.node.type,
        filename: p.node.image.filename,
        fileSize: p.node.image.fileSize
      });

      // Normalize type
      let normalizedType = p.node.type;
      if (normalizedType === 'image') {
        normalizedType = 'image/jpeg';
      } else if (normalizedType === 'video') {
        normalizedType = 'video/mp4';
      }

      const isVideo = normalizedType?.startsWith('video/');
      const videoDuration = p.node.image.playableDuration || 0;

      // Step 1: For iOS videos in preview, use original ph:// URI to avoid corruption
      // Only copy when needed for upload
      let finalPath;
      if (Platform.OS === 'ios' && isVideo && uri.startsWith('ph://')) {
        // Keep original ph:// URI for preview - works better on iOS
        finalPath = uri;
        console.log("Using original ph:// URI for iOS video preview:", uri);
      } else {
        // Copy file to temp location for images and non-iOS videos
        finalPath = await copyImageToTemp(uri, normalizedType, p.node.image.filename ?? undefined);
        if (!finalPath) {
          console.log("Failed to copy file, skipping...");
          continue;
        }
      }

      // Step 2: Get file info
      let fileInfo;
      let originalSize;

      if (finalPath.startsWith('ph://')) {
        // For ph:// URIs, use the original file size
        originalSize = p.node.image.fileSize || 0;
      } else {
        fileInfo = await RNFS.stat(finalPath);
        originalSize = fileInfo.size || p.node.image.fileSize || 0;
      }

      const actualWidth = p.node.image.width || 1280;
      const actualHeight = p.node.image.height || 960;

      console.log(`Processing ${isVideo ? 'video' : 'image'}:`, {
        path: finalPath,
        size: originalSize,
        isVideo,
        duration: videoDuration
      });

      let processedUri = finalPath;
      let processedWidth = actualWidth;
      let processedHeight = actualHeight;
      let processedSize = originalSize;
      let processedFileName = p.node.image.filename ?? 'file';

      // Step 3: Compression images videos 
      try {
        const mediaFiles = {
          uri: finalPath,
          width: actualWidth,
          height: actualHeight,
          fileSize: originalSize,
          fileName: p.node.image.filename ?? 'file',
          type: normalizedType,
          duration: videoDuration
        };

        console.log(`🎯 Starting compression for ${isVideo ? 'video' : 'image'}...`);

        // compression threshold set 
        const threshold = isVideo ? 50 : 3; // Videos 50MB, images 3MB

        const compressedPhotoArr = await compressMultipleMedia([mediaFiles], {
          thresholdMB: threshold,
          mediaType: 'story',
          compressVideos: true //  ensure videos compress 
        });

        if (compressedPhotoArr && compressedPhotoArr.length > 0) {
          const compressed = compressedPhotoArr[0];
          processedUri = compressed.uri || finalPath;
          processedWidth = compressed.width || actualWidth;
          processedHeight = compressed.height || actualHeight;
          processedSize = compressed.compressedSize || compressed.fileSize || processedSize;
          processedFileName = compressed.fileName || processedFileName;

          console.log(`✅ ${isVideo ? 'Video' : 'Image'} compressed successfully:`, {
            originalSize: (originalSize / (1024 * 1024)).toFixed(2) + 'MB',
            compressedSize: (processedSize / (1024 * 1024)).toFixed(2) + 'MB',
            saved: ((originalSize - processedSize) / (1024 * 1024)).toFixed(2) + 'MB'
          });
        } else {
          console.log(`⚠️ Compression returned empty array, using original file`);
        }
      } catch (compressionError) {
        console.log(`❌ Compression failed for ${isVideo ? 'video' : 'image'}:`, compressionError);
        console.log(`⚠️ Using original file without compression`);
      }

      console.log("📦 Creating content:", {
        isVideo,
        type: normalizedType,
        uri: processedUri,
        width: processedWidth,
        height: processedHeight,
        duration: videoDuration
      });

      const newContent: StoriesContentData = {
        content: {
          id: `${storyId}_${index}`,
          uri: processedUri,
          isRawPhoto: !isVideo, // FALSE for videos, TRUE for images
          height: processedHeight,
          orientation: processedHeight >= processedWidth ? 'portrait' : 'landscape',
          width: processedWidth,
          fileSize: processedSize,
          fileName: processedFileName,
          type: normalizedType,
          duration: videoDuration
        },
        text: null,
        type: 'record',
        allow_comments: true
      };

      console.log("✅ Content created:", {
        id: newContent.content.id,
        isRawPhoto: newContent.content.isRawPhoto,
        type: newContent.content.type,
        uri: newContent.content.uri.substring(0, 50) + '...'
      });

      contentArr.push(newContent);
    }

    // Create a single story containing all images
    const newStory: StoriesData = {
      id: storyId,
      content: contentArr,
      date: new Date(),
      file: null
    };

    console.log("🎯 FINAL STORY DATA:");
    console.log("Total content items:", contentArr.length);
    contentArr.forEach((item, idx) => {
      console.log(`Item ${idx}:`, {
        type: item.content.type,
        isRawPhoto: item.content.isRawPhoto,
        uri: item.content.uri,
        width: item.content.width,
        height: item.content.height,
        duration: item.content.duration,
        size: (item.content.fileSize / (1024 * 1024)).toFixed(2) + 'MB'
      });
    });

    // Send to navigation
    navigation.navigate("AddStory", {
      storiesUser: newStory,
      step: 2
    });
  };

  const handleDone = () => {
    if (selectedPhotos.length === 0) return;

    const converted: MediaItem[] = selectedPhotos.map((p, index) => ({
      id: `${p.node.image.uri}_${Date.now()}_${index}`,
      uri: p.node.image.uri,
      mediaType: p.node.type?.startsWith("video") ? "video" : "photo",
      width: p.node.image.width,
      height: p.node.image.height,
      fileName: p.node.image.filename ?? undefined,
      fileSize: p.node.image.fileSize ?? undefined,
      type: p.node.type ?? undefined,
    }));

    // Add new photos to existing gallery items
    const updatedGallery = [...gallerySelectedItems, ...converted];
    setGallerySelectedItems(updatedGallery);
    setStoryContent(prev => ({ ...prev, media: updatedGallery }));

    // Open editor with first new item
    setSelectedMediaItem(converted[0]);
    setCurrentMediaIndex(gallerySelectedItems.length); // Start from the new items
    setIsMediaEditorVisible(true);

    // Clear selection after opening editor
    setSelectedPhotos([]);
  };

  const handleNextMedia = () => {
    if (currentMediaIndex < gallerySelectedItems.length - 1) {
      const nextIndex = currentMediaIndex + 1;
      setCurrentMediaIndex(nextIndex);
      setSelectedMediaItem(gallerySelectedItems[nextIndex]);
    }
  };

  const handlePreviousMedia = () => {
    if (currentMediaIndex > 0) {
      const prevIndex = currentMediaIndex - 1;
      setCurrentMediaIndex(prevIndex);
      setSelectedMediaItem(gallerySelectedItems[prevIndex]);
    }
  };

  const handleSaveEditedMedia = (editedMedia: MediaItem | MediaItem[]) => {
    const editedItems = Array.isArray(editedMedia) ? editedMedia : [editedMedia];

    // Create a new array to preserve all items
    const updatedGallery = [...gallerySelectedItems];

    editedItems.forEach((item) => {
      const existingIndex = updatedGallery.findIndex((g) => g.id === item.id);
      if (existingIndex !== -1) {
        // Update the existing item with edited version
        updatedGallery[existingIndex] = item;
      }
    });

    setGallerySelectedItems(updatedGallery);
    setStoryContent(prev => ({ ...prev, media: updatedGallery }));

    // If we're editing multiple items, stay in editor for next item
    if (currentMediaIndex < updatedGallery.length - 1) {
      const nextIndex = currentMediaIndex + 1;
      setCurrentMediaIndex(nextIndex);
      setSelectedMediaItem(updatedGallery[nextIndex]);
    } else {
      // All items edited, close editor and show preview
      setIsMediaEditorVisible(false);
      setSelectedMediaItem(null);
    }
  };

  const handleRemoveStoryImage = (id: string) => {
    const updatedMedia = storyContent.media.filter(image => image.id !== id);
    setStoryContent(prev => ({ ...prev, media: updatedMedia }));

    // Also update gallery selected items
    const updatedGallery = gallerySelectedItems.filter(item => item.id !== id);
    setGallerySelectedItems(updatedGallery);

    // Reset current index if needed
    if (currentMediaIndex >= updatedMedia.length) {
      setCurrentMediaIndex(Math.max(0, updatedMedia.length - 1));
    }
  };

  const toggleViewImage = (mode: 'grid' | 'carousel') => {
    setStoryContent(prev => ({ ...prev, display_mode: mode }));
  };

  const handleOpenMediaEditor = (mediaItem: MediaItem) => {
    const index = storyContent.media.findIndex(item => item.id === mediaItem.id);
    setCurrentMediaIndex(index);
    setSelectedMediaItem(mediaItem);
    setIsMediaEditorVisible(true);
  };

  const handleCreateStory = () => {
    if (storyContent.media.length === 0) return;
    navigation.navigate("AddStory")
  };

  const renderMediaPreview = () => {
    if (storyContent.media.length === 0) return null;

    return (
      <View className="px-4 py-2">
        <View className="bg-gray-800 rounded-lg p-4">
          {storyContent.display_mode === 'carousel' ? (
            // Carousel View - EXACTLY LIKE POST CODE
            <View>
              {/* Main Media Display */}
              <View className="relative mb-4">
                <Image
                  source={{ uri: storyContent.media[currentMediaIndex]?.uri }}
                  className="w-full h-64 rounded-lg"
                  style={{ width: '100%', height: 256 }}
                  resizeMode="cover"
                />
                {storyContent.media[currentMediaIndex]?.type?.startsWith('video') && (
                  <View className="absolute bottom-4 right-4 bg-black bg-opacity-70 px-3 py-2 rounded">
                    <Text className="text-white text-sm">
                      {storyContent.media[currentMediaIndex]?.duration ?
                        `${Math.floor(storyContent.media[currentMediaIndex].duration / 60)}:${Math.floor(storyContent.media[currentMediaIndex].duration % 60).toString().padStart(2, '0')}` :
                        '0:00'
                      }
                    </Text>
                  </View>
                )}
                <TouchableOpacity
                  className="absolute top-2 right-2 bg-black bg-opacity-70 rounded-full p-1"
                  onPress={() => handleRemoveStoryImage(storyContent.media[currentMediaIndex]?.id || '')}
                >
                  <CloseIcon width={16} height={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              {/* Carousel Indicators */}
              {storyContent.media.length > 1 && (
                <View className="flex-row justify-center items-center mb-4">
                  <Text className="text-white text-sm mr-2">Carousel</Text>
                  <View className="flex-row">
                    {storyContent.media.map((_, index) => (
                      <View
                        key={index}
                        className={`w-2 h-2 rounded-full mx-1 ${index === currentMediaIndex ? 'bg-green-500' : 'bg-gray-500'
                          }`}
                      />
                    ))}
                  </View>
                </View>
              )}

              {/* Navigation Controls */}
              {storyContent.media.length > 1 && (
                <View className="flex-row justify-between items-center">
                  <TouchableOpacity
                    className={`px-4 py-2 rounded-lg ${currentMediaIndex === 0 ? 'bg-gray-600' : 'bg-blue-600'}`}
                    onPress={() => setCurrentMediaIndex(Math.max(0, currentMediaIndex - 1))}
                    disabled={currentMediaIndex === 0}
                  >
                    <Text className="text-white font-medium">Previous</Text>
                  </TouchableOpacity>

                  <Text className="text-white text-sm">
                    {currentMediaIndex + 1} of {storyContent.media.length}
                  </Text>

                  <TouchableOpacity
                    className={`px-4 py-2 rounded-lg ${currentMediaIndex === storyContent.media.length - 1 ? 'bg-gray-600' : 'bg-blue-600'}`}
                    onPress={() => setCurrentMediaIndex(Math.min(storyContent.media.length - 1, currentMediaIndex + 1))}
                    disabled={currentMediaIndex === storyContent.media.length - 1}
                  >
                    <Text className="text-white font-medium">Next</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ) : (
            // Grid View - EXACTLY LIKE POST CODE
            <View>
              <View className="flex-row flex-wrap justify-between">
                {storyContent.media.slice(0, 6).map((media, index) => (
                  <TouchableOpacity
                    key={media.id}
                    className={`mb-2 ${index < 2 ? 'w-[48%]' : 'w-[30%]'}`}
                    onPress={() => handleOpenMediaEditor(media)}
                  >
                    <View className="relative">
                      <Image
                        source={{ uri: media.uri }}
                        className={`${index < 2 ? 'h-32' : 'h-20'} rounded-lg`}
                        style={{ width: '100%', height: index < 2 ? 128 : 80 }}
                        resizeMode="cover"
                      />
                      {media.type?.startsWith('video') && (
                        <View className="absolute bottom-2 right-2 bg-black bg-opacity-70 px-2 py-1 rounded">
                          <Text className="text-white text-xs">
                            {media.duration ? `${Math.floor(media.duration / 60)}:${Math.floor(media.duration % 60).toString().padStart(2, '0')}` : '0:00'}
                          </Text>
                        </View>
                      )}
                      <TouchableOpacity
                        className="absolute top-2 right-2 bg-black bg-opacity-70 rounded-full p-1"
                        onPress={() => handleRemoveStoryImage(media.id)}
                      >
                        <CloseIcon width={16} height={16} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* View Toggle - EXACTLY LIKE POST CODE */}
          {storyContent.media.length > 1 && (
            <TouchableOpacity
              className="flex-row items-center mt-3"
              onPress={() => toggleViewImage(storyContent.display_mode === 'grid' ? 'carousel' : 'grid')}
            >
              <GridIcon width={16} height={16} color="#9CA3AF" />
              <Text className="text-gray-300 text-sm ml-2">
                {storyContent.display_mode === 'grid' ? 'Carousel' : 'Grid'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    if (index === 0) {
      return (
        <TouchableOpacity
          onPress={handleNavigation}
          activeOpacity={0.8}
          className="bg-[#1a1a1a] rounded-xl justify-center items-center mb-[6px]"
          style={{ width: IMAGE_SIZE, height: IMAGE_SIZE }}
        >
          <CameraIcon color="#ffffff" width={28} height={28} />
        </TouchableOpacity>
      );
    }

    const photo = item;
    const uri = item?.node?.image?.uri;
    if (!uri) return null;

    const isSelected = selectedPhotos.some((p) => p.node.image.uri === uri);
    const isVideo = item?.node?.type === 'video' || item?.node?.type?.startsWith('video/');
    const videoDuration = item?.node?.image?.playableDuration || 0;

    return (
      <TouchableOpacity
        onPress={() => toggleSelectPhoto(photo)}
        style={{
          width: IMAGE_SIZE,
          height: IMAGE_SIZE,
          marginBottom: GAP,
          borderRadius: 8,
          borderWidth: isSelected ? 3 : 0,
          borderColor: "#8B5CF6",
        }}
        activeOpacity={0.8}
      >
        <Image
          source={{ uri }}
          style={{ width: "100%", height: "100%", borderRadius: 8 }}
          resizeMode="cover"
        />

        {/* Video Play Icon Overlay */}
        {isVideo && (
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "rgba(0, 0, 0, 0.2)",
              borderRadius: 8,
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "rgba(255, 255, 255, 0.9)",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <View
                style={{
                  width: 0,
                  height: 0,
                  borderLeftWidth: 12,
                  borderTopWidth: 8,
                  borderBottomWidth: 8,
                  borderLeftColor: "#000",
                  borderTopColor: "transparent",
                  borderBottomColor: "transparent",
                  marginLeft: 3,
                }}
              />
            </View>
            {/* Video Duration */}
            {videoDuration > 0 && (
              <View
                style={{
                  position: "absolute",
                  bottom: 5,
                  right: 5,
                  backgroundColor: "rgba(0, 0, 0, 0.7)",
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 4,
                }}
              >
                <Text style={{ color: "#fff", fontSize: 10, fontWeight: "600" }}>
                  {Math.floor(videoDuration)}s
                </Text>
              </View>
            )}
          </View>
        )}

        {isSelected && (
          <View
            style={{
              position: "absolute",
              top: 5,
              right: 5,
              width: 20,
              height: 20,
              borderRadius: 10,
              backgroundColor: "#8B5CF6",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text style={{ color: "#fff", fontSize: 12 }}>
              {selectedPhotos.findIndex((p) => p.node.image.uri === uri) + 1}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#101014]">
      <View className="flex-1">
        {/* Header */}
        <View className="rounded-t-3xl px-4 pt-3">
          <View className="flex-row w-full h-14 justify-between items-center mb-2">
            <TouchableOpacity onPress={handleGoBack}>
              <Close />
            </TouchableOpacity>

            <Text className="absolute top-3 left-1/2 -translate-x-1/2 text-white text-lg font-semibold">
              Story
            </Text>

            <TouchableOpacity>
              <SettingIcon color="#FFFFFF" width={24} height={24} />
            </TouchableOpacity>
          </View>

          <View className="flex-row justify-between items-start mb-4">
            <Text className="text-gray-400 w-64 text-sm leading-5">
              You can choose which photos or videos will be accessible to the app.
            </Text>
            <TouchableOpacity onPress={requestPermissions}>
              <Text className="text-white text-sm font-medium">Change</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Edited Media Preview */}
          {renderMediaPreview()}
          {/* Gallery Grid */}
          <View className="px-4">
            <FlatList
              data={[{ id: "camera" }, ...photos]}
              numColumns={3}
              columnWrapperStyle={{ justifyContent: "space-between" }}
              keyExtractor={(_, index) => index.toString()}
              renderItem={renderItem}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 24 }}
            />
          </View>
        </ScrollView>

        <View className="px-4 pb-4 border-t border-[#333333]">
          {selectedPhotos.length > 0 ? (
            <TouchableOpacity
              onPress={handleAddStory}
              className="bg-white rounded-lg py-3 flex-row items-center justify-center"
            >
              <Text className="text-black text-base font-semibold mr-2">
                Add
              </Text>
              <View className="bg-black w-6 h-6 rounded-full justify-center items-center">
                <Text className="text-white text-xs font-bold">
                  {selectedPhotos.length}
                </Text>
              </View>
            </TouchableOpacity>
          ) : storyContent.media.length > 0 ? (
            <TouchableOpacity
              onPress={handleCreateStory}
              className="bg-purple-600 rounded-lg py-3 items-center"
            >
              <Text className="text-white text-base font-semibold">
                Create Story ({storyContent.media.length})
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <MediaEditor
        visible={isMediaEditorVisible}
        onClose={() => {
          setIsMediaEditorVisible(false);
          setSelectedMediaItem(null);
        }}
        onSave={handleSaveEditedMedia}
        mediaItem={selectedMediaItem}
        mediaItems={gallerySelectedItems}
        currentIndex={currentMediaIndex}
        onNext={handleNextMedia}
        onPrevious={handlePreviousMedia}
      />
    </SafeAreaView>
  );
};

export default StoryGallerySelector;
