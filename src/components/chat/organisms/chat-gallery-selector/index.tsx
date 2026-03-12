import React, { useRef, useMemo, forwardRef, useImperativeHandle, useCallback, useState, useEffect } from 'react';
import { View, Text, StyleSheet, PermissionsAndroid, Modal } from 'react-native';
import { BottomSheetBackdropProps, BottomSheetFlatList, BottomSheetModal } from '@gorhom/bottom-sheet';
import { COLORS } from 'lib/colors';
import SheetBackrop from 'components/bottom-sheets/sheet-backdrop';
import { ChatMediaEditorHeader } from 'components/chat/molecules/media-editor-header';
import { CameraRoll, PhotoIdentifier } from '@react-native-camera-roll/camera-roll';
import { MediaItem } from 'navigation/screens/story-gallary';
import { Platform } from 'react-native';
import { TouchableOpacity } from 'react-native';
import { Image } from 'react-native';
import CameraIcon from "assets/svgs/camera.svg";
import { Dimensions } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import { FlatList } from 'react-native';
import Close from "assets/svgs/close.svg";
import IconButton from 'components/icon-button';
import MediaEditor from 'components/media-editor';
import RNFS from 'react-native-fs';
import { Camera } from 'react-native-vision-camera';
import ChatCamera from 'components/chat/organisms/chat-camera';
import * as DocumentPicker from '@react-native-documents/picker';
import useCompression from 'hooks/useCompression';
import { showErrorToast } from 'lib/utils/toast';

type BottomSheetListHandle = {
    open: () => void;
    onSendMedia?: (media: MediaItem[]) => void;
};

const { width } = Dimensions.get('window');
const NUM_COLUMNS = 3;
const GAP = 6;
const ITEM_SIZE = width / NUM_COLUMNS;

const formatDuration = (seconds: number = 0) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const ChatGallerySelector = forwardRef<BottomSheetListHandle, { onSendMedia?: (media: MediaItem[]) => void }>(
    ({ onSendMedia }, ref) => {
        const [photos, setPhotos] = useState<PhotoIdentifier[]>([]);
        const [selectedPhotos, setSelectedPhotos] = useState<PhotoIdentifier[]>([]);
        const [gallerySelectedItems, setGallerySelectedItems] = useState<MediaItem[]>([]);
        const [selectedMediaItem, setSelectedMediaItem] = useState<MediaItem | null>(null);
        const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
        const [isMediaEditorVisible, setIsMediaEditorVisible] = useState(false);
        const [isCameraVisible, setIsCameraVisible] = useState(false);


        const { compressMultipleMedia } = useCompression();
        const bottomSheetRef = useRef<BottomSheetModal>(null);
        const snapPoints = useMemo(() => ['90%'], []);

        const requestMediaPermissions = useCallback(async () => {
            let cameraGranted = false;
            let micGranted = false;
            let galleryGranted = false;

            // CAMERA + MIC
            if (Platform.OS === 'android') {
                cameraGranted =
                    (await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.CAMERA
                    )) === PermissionsAndroid.RESULTS.GRANTED;

                micGranted =
                    (await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO
                    )) === PermissionsAndroid.RESULTS.GRANTED;
            } else {
                cameraGranted =
                    (await Camera.requestCameraPermission()) === 'granted';

                micGranted =
                    (await Camera.requestMicrophonePermission()) === 'granted';
            }

            // GALLERY
            if (Platform.OS === 'android') {
                if (Platform.Version >= 34) {
                    const res = await PermissionsAndroid.requestMultiple([
                        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
                        PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
                        PermissionsAndroid.PERMISSIONS.READ_MEDIA_VISUAL_USER_SELECTED,
                    ]);
                    galleryGranted = Object.values(res).some(v => v === 'granted');
                } else if (Platform.Version >= 33) {
                    const res = await PermissionsAndroid.requestMultiple([
                        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
                        PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
                    ]);
                    galleryGranted = Object.values(res).some(v => v === 'granted');
                } else {
                    galleryGranted =
                        (await PermissionsAndroid.request(
                            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
                        )) === PermissionsAndroid.RESULTS.GRANTED;
                }
            } else {
                galleryGranted = true;
            }

            console.log('Camera:', cameraGranted);
            console.log('Mic:', micGranted);
            console.log('Gallery:', galleryGranted);

            if (galleryGranted) {
                const res = await CameraRoll.getPhotos({
                    first: 60,
                    assetType: 'All',
                });
                setPhotos(res.edges);
            } else {
                showErrorToast?.('Gallery permission denied');
            }

            return {
                cameraGranted,
                micGranted,
                galleryGranted,
            };
        }, []);

        useEffect(() => {
            requestMediaPermissions();
        }, [requestMediaPermissions]);


        useImperativeHandle(ref, () => ({
            open: () => {
                bottomSheetRef.current?.present();
            },
        }));

        const renderBackdrop = useCallback(
            (props: BottomSheetBackdropProps) => <SheetBackrop {...props} />,
            []
        );

        const handleCloseSheet = () => {
            bottomSheetRef.current?.dismiss();
        }

        const handleDismiss = () => {
            setSelectedPhotos([]);
        }

        const toggleSelect = (photo: PhotoIdentifier) => {
            const uri = photo.node.image.uri;
            setSelectedPhotos((prev) =>
                prev.some(p => p.node.image.uri === uri)
                    ? prev.filter(p => p.node.image.uri !== uri)
                    : [...prev, photo]
            );
        };

        const handleAdd = async () => {
            if (selectedPhotos.length === 0) return;

            const convertPhToFileUri = async (
                uri: string,
                isVideo: boolean
            ): Promise<string> => {
                if (Platform.OS !== 'ios' || !uri.startsWith('ph://')) {
                    return uri;
                }

                try {
                    const ext = isVideo ? 'mp4' : 'jpg';
                    const dest = `${RNFS.TemporaryDirectoryPath}/${Date.now()}.${ext}`;

                    if (isVideo) {
                        await RNFS.copyAssetsVideoIOS(uri, dest);
                    } else {
                        await RNFS.copyAssetsFileIOS(uri, dest, 0, 0);
                    }

                    return `file://${dest}`;
                } catch (err) {
                    console.warn('Failed to convert iOS asset:', uri, err);
                    return uri;
                }
            };

            const converted: MediaItem[] = [];

            for (let index = 0; index < selectedPhotos.length; index++) {
                const p = selectedPhotos[index];
                const isVideo = p.node.type?.startsWith('video');
                const originalUri = p.node.image.uri;

                const finalUri = await convertPhToFileUri(originalUri, isVideo);

                converted.push({
                    id: `${finalUri}_${Date.now()}_${index}`,
                    uri: finalUri,
                    mediaType: isVideo ? 'video' : 'photo',
                    width: p.node.image.width,
                    height: p.node.image.height,
                    fileName: p.node.image.filename,
                    fileSize: p.node.image.fileSize,
                    duration: p.node.image.playableDuration,
                    type: p.node.type,
                    source: 'gallery',
                });

            }
            setGallerySelectedItems(converted);
            setSelectedMediaItem(converted[0]);
            setCurrentMediaIndex(0);
            setIsMediaEditorVisible(true);
            setSelectedPhotos([]);
        };

        useEffect(() => {
            console.log('Editor visible:', isMediaEditorVisible);
        }, [isMediaEditorVisible]);

        const handleNextMedia = () => {
            if (currentMediaIndex < gallerySelectedItems.length - 1) {
                const next = currentMediaIndex + 1;
                setCurrentMediaIndex(next);
                setSelectedMediaItem(gallerySelectedItems[next]);
            }
        };

        const handlePreviousMedia = () => {
            if (currentMediaIndex > 0) {
                const prev = currentMediaIndex - 1;
                setCurrentMediaIndex(prev);
                setSelectedMediaItem(gallerySelectedItems[prev]);
            }
        };

        const handleSaveEditedMedia = (edited: MediaItem | MediaItem[]) => {
            const editedItems = Array.isArray(edited) ? edited : [edited];

            if (onSendMedia) {
                onSendMedia(editedItems);
            }

            setIsMediaEditorVisible(false);
            bottomSheetRef.current?.dismiss();
            setGallerySelectedItems([]);
            setSelectedPhotos([]);
            setSelectedMediaItem(null);
        };

        const handleCameraMediaCaptured = useCallback(async (cameraMedia: {
            uri: string;
            type: 'photo' | 'video';
            width: number;
            height: number;
            fileName: string;
            fileSize: number;
            duration?: number;
        }) => {
            try {
                const mediaItem: MediaItem = {
                    id: `${cameraMedia.uri}_${Date.now()}`,
                    uri: cameraMedia.uri,
                    mediaType: cameraMedia.type,
                    width: cameraMedia.width,
                    height: cameraMedia.height,
                    fileName: cameraMedia.fileName,
                    fileSize: cameraMedia.fileSize,
                    type: cameraMedia.type === 'photo' ? 'image/jpeg' : 'video/mp4',
                    duration: cameraMedia.duration,
                    source: 'camera',
                };

                // Only pass the captured media to editor, not previous camera items
                setGallerySelectedItems([mediaItem]); // <-- reset to only this item
                setSelectedMediaItem(mediaItem);
                setCurrentMediaIndex(0);

                setIsCameraVisible(false);
                setIsMediaEditorVisible(true);
            } catch (error) {
                console.error('Error processing camera media:', error);
            }
        }, []);

        const handleOpenGallery = useCallback(async () => {
            try {
                // Pick files from gallery
                const picked = await DocumentPicker.pick({
                    type: [DocumentPicker.types.images, DocumentPicker.types.video],
                    allowMultiSelection: true,
                    copyTo: 'documentDirectory',
                });

                const pickedArray = Array.isArray(picked) ? picked : [picked];
                if (pickedArray.length === 0) return;

                // Validation rules
                const allowedImageTypes = [
                    'image/jpeg',
                    'image/jpg',
                    'image/png',
                    'image/gif',
                    'image/webp',
                ];

                const allowedVideoExtensions = ['mp4', 'mov', 'mkv', 'avi'];

                const validPicked = pickedArray.filter((asset: any) => {
                    const isImage = (asset.type ?? '').startsWith('image');
                    const isVideo = (asset.type ?? '').startsWith('video');
                    const fileSizeMB = (asset.size ?? 0) / (1024 * 1024);
                    const duration = asset.duration ?? 0;

                    if (isImage) {
                        if (!allowedImageTypes.includes(asset.type ?? '')) {
                            showErrorToast?.(`Unsupported image type: ${asset.type}`);
                            return false;
                        }
                        if (fileSizeMB > 30) {
                            showErrorToast?.('Maximum photo size — 30MB');
                            return false;
                        }
                    }

                    if (isVideo) {
                        const ext = asset.name?.split('.').pop()?.toLowerCase() ?? '';
                        if (!allowedVideoExtensions.includes(ext)) {
                            showErrorToast?.(`Unsupported video format: .${ext.toUpperCase()}`);
                            return false;
                        }
                        if (fileSizeMB > 4096) {
                            showErrorToast?.('Maximum video size — 4GB');
                            return false;
                        }
                        if (duration > 60) {
                            showErrorToast?.('Maximum video duration — 60 seconds');
                            return false;
                        }
                    }

                    return true;
                });

                if (validPicked.length === 0) return;

                const convertPhToFileUri = async (
                    uri: string,
                    isVideo: boolean,
                    fileName: string
                ): Promise<string> => {
                    if (Platform.OS !== 'ios' || !uri.startsWith('ph://')) return uri;

                    const ext = isVideo ? 'mp4' : 'jpg';
                    const dest = `${RNFS.TemporaryDirectoryPath}/${Date.now()}_${fileName}.${ext}`;

                    try {
                        if (isVideo) {
                            await RNFS.copyAssetsVideoIOS(uri, dest);
                        } else {
                            await RNFS.copyAssetsFileIOS(uri, dest, 0, 0);
                        }
                        return `file://${dest}`;
                    } catch (err) {
                        console.warn('iOS asset conversion failed:', err);
                        return uri;
                    }
                };

                const mediaFiles: MediaItem[] = [];

                for (let i = 0; i < validPicked.length; i++) {
                    const asset: any = validPicked[i];
                    const isVideo = asset.type?.startsWith('video');

                    const finalUri = await convertPhToFileUri(
                        asset.uri,
                        !!isVideo,
                        asset.name ?? `file_${Date.now()}`
                    );

                    mediaFiles.push({
                        id: `${finalUri}_${Date.now()}_${i}`,
                        uri: finalUri,
                        mediaType: isVideo ? 'video' : 'photo',
                        width: asset.width ?? 0,
                        height: asset.height ?? 0,
                        fileName: asset.name ?? `file_${Date.now()}`,
                        fileSize: asset.size ?? 0,
                        duration: asset.duration ?? 0,
                        type: asset.type ?? '',
                        source: 'gallery',
                    });
                }

                const compressed = await compressMultipleMedia(mediaFiles, {
                    thresholdMB: 3,
                    mediaType: 'chatStory',
                });

                const mappedMedia: MediaItem[] = compressed.map((m: any, index: number) => ({
                    id: `${m.uri}_${Date.now()}_${index}`,
                    uri: m.uri,
                    mediaType: m.type?.startsWith('video') ? 'video' : 'photo',
                    width: m.width ?? 0,
                    height: m.height ?? 0,
                    fileName: m.fileName ?? `file_${Date.now()}`,
                    fileSize: m.compressedSize ?? m.fileSize ?? 0,
                    duration: m.duration ?? 0,
                    type: m.type ?? '',
                    source: 'gallery',
                }));

                // Open Media Editor
                setGallerySelectedItems(mappedMedia);
                setSelectedMediaItem(mappedMedia[0]);
                setCurrentMediaIndex(0);
                setIsMediaEditorVisible(true);

            } catch (error: any) {
                if (
                    error?.code === 'DOCUMENT_PICKER_CANCELED' ||
                    error?.message?.toLowerCase().includes('cancel')
                ) {
                    return;
                }

                console.error('Chat gallery error:', error);
                showErrorToast?.('Failed to open gallery.');
            }
        }, []);



        const renderItem = ({ item, index }: { item: any; index: number }) => {
            if (item.isCamera || index === 0) {
                return (
                    <TouchableOpacity
                        style={{
                            width: ITEM_SIZE,
                            height: ITEM_SIZE,
                            justifyContent: "center",
                            alignItems: "center",
                            backgroundColor: "#0B0C13",
                            // marginBottom: GAP,
                        }}
                        onPress={() => {
                            setIsCameraVisible(true);
                        }}
                    >
                        <CameraIcon width={28} height={28} color="#fff" />
                    </TouchableOpacity>
                );
            }

            const uri = item.node.image.uri;
            const isSelected = selectedPhotos.some(p => p.node.image.uri === uri);
            const isVideo = item.node.type?.startsWith('video');
            const duration = item.node.image.playableDuration;

            return (
                <TouchableOpacity
                    onPress={() => toggleSelect(item)}
                    style={styles.item}
                    activeOpacity={0.6}
                >
                    <Image source={{ uri }} style={styles.image} />

                    <View style={styles.emptyCircle}>
                        {isSelected && (
                            <View style={styles.filledCircle}>
                                <Text style={styles.circleText}>
                                    {selectedPhotos.findIndex(p => p.node.image.uri === uri) + 1}
                                </Text>
                            </View>
                        )}
                    </View>

                    {isVideo && (
                        <View style={styles.videoBadge}>
                            <Text style={styles.videoText}>
                                {formatDuration(duration)}
                            </Text>
                        </View>
                    )}
                </TouchableOpacity>
            );
        };

        return (
            <>
                <BottomSheetModal
                    ref={bottomSheetRef}
                    index={0}
                    snapPoints={snapPoints}
                    handleComponent={null}
                    backdropComponent={renderBackdrop}
                    backgroundStyle={styles.sheetBgColor}
                    onDismiss={handleDismiss}
                >
                    <ChatMediaEditorHeader
                        handleCloseSheet={handleCloseSheet}
                        onRequestPermissions={requestMediaPermissions}
                    />

                    <BottomSheetFlatList
                        data={[{ isCamera: true }, ...photos]}
                        numColumns={3}
                        renderItem={renderItem}
                        keyExtractor={(_: unknown, index: number) => index.toString()}
                        contentContainerStyle={styles.list}
                    />

                    <View>

                    </View>

                    {selectedPhotos.length > 0 && (
                        <View style={styles.footerContainer}>
                            <FlatList
                                data={selectedPhotos}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                keyExtractor={(item) => item.node.image.uri}
                                contentContainerStyle={styles.flatListContent}
                                renderItem={({ item }) => (
                                    <View style={styles.selectedPhotoWrapper}>
                                        <Image
                                            source={{ uri: item.node.image.uri }}
                                            style={styles.selectedPhoto}
                                        />
                                        <IconButton
                                            style={styles.closeIconWrapper}
                                            onPress={() => toggleSelect(item)}
                                        >
                                            <Close width={18} height={18} />
                                        </IconButton>
                                    </View>
                                )}
                            />

                            <View style={styles.addButtonContainer}>
                                <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
                                    <TextPrimary style={styles.addText}>
                                        Add
                                    </TextPrimary>
                                    <View style={styles.selectedImageLength}>
                                        <TextPrimary style={styles.imageLength}>{selectedPhotos.length}</TextPrimary>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}

                </BottomSheetModal>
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
                    fromChatGallery={true}
                    source={selectedMediaItem?.source}
                    onOpenCamera={() => { setIsCameraVisible(true) }}
                />

                <ChatCamera
                    visible={isCameraVisible}
                    onClose={() => setIsCameraVisible(false)}
                    onMediaCaptured={handleCameraMediaCaptured}
                    onOpenGallery={handleOpenGallery}
                />
            </>
        );
    });

export default ChatGallerySelector;

const styles = StyleSheet.create({
    sheetBgColor: {
        backgroundColor: COLORS.bottomSheetBg,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
    list: {
        paddingHorizontal: -GAP / 2,
        marginBottom: 180,
    },
    item: {
        width: ITEM_SIZE,
        height: ITEM_SIZE,
        padding: GAP / 3,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    videoBadge: {
        position: 'absolute',
        bottom: 6,
        right: 6,
        paddingHorizontal: 2,
        paddingVertical: 2,
        borderRadius: 6,
    },
    videoText: {
        color: COLORS.white,
        fontSize: 15,
        fontWeight: '600',
    },
    preview: {
        height: 220,
        marginBottom: 8,
        backgroundColor: '#000',
    },
    previewImage: {
        width: 130,
        height: 130,
    },
    toggle: {
        position: 'absolute',
        top: 12,
        right: 12,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.55)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 18,
        gap: 6,
    },

    toggleText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: '600',
    },
    addBtn: {
        flexDirection: 'row',
        height: 44,
        borderRadius: 14,
        backgroundColor: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        width: '100%',
        bottom: 40,
    },
    addText: {
        color: COLORS.black95,
        fontSize: 15,
        fontWeight: '500',
    },
    emptyCircle: {
        position: 'absolute',
        top: 6,
        right: 6,
        width: 28,
        height: 28,
        borderRadius: 14,
        borderWidth: 2,
        borderColor: COLORS.white,
        backgroundColor: 'transparent',
        justifyContent: 'center',
        alignItems: 'center',
    },
    filledCircle: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: COLORS.white,
        justifyContent: 'center',
        alignItems: 'center',
    },
    circleText: {
        color: COLORS.black95,
        fontSize: 18,
        fontWeight: '500',
    },
    selectedImageLength: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.black95,
        width: 22,
        height: 22,
        borderRadius: 11,
    },
    imageLength: {
        color: COLORS.white,
        fontSize: 14,
        lineHeight: 22
    },
    footerContainer: {
        position: 'absolute',
        bottom: 60,
        left: 0,
        right: 0,
        backgroundColor: COLORS.bottomSheetBg,
        paddingVertical: 12,
    },
    flatListContent: {
        marginBottom: 60,
        left: 16,
        right: 16,
    },
    selectedPhotoWrapper: {
        marginRight: 8,
        position: 'relative',
    },
    selectedPhoto: {
        width: 60,
        height: 60,
        borderRadius: 12,
    },
    closeIconWrapper: {
        position: 'absolute',
        top: 2,
        right: 4,
        borderRadius: 12,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    addButtonContainer: {
        paddingHorizontal: 16,
    },
    previewContainer: {
        height: 100,
        marginBottom: 8,
        paddingHorizontal: 8,
    },
});
