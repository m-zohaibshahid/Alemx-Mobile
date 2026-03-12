import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import {
    View,
    TouchableOpacity,
    StyleSheet,
    FlatList,
    Image,
    Dimensions,
    Platform,
    SectionList,
    Alert,
    ActivityIndicator,
    Text,
    Easing,
    Animated,
    ScrollView,
    BackHandler,
} from 'react-native';
import BottomSheet, { BottomSheetBackdropProps, useBottomSheetScrollableCreator } from '@gorhom/bottom-sheet';
import SheetBackrop from 'components/bottom-sheets/sheet-backdrop';
import { useSelector } from 'react-redux';
import type { RootState } from 'store/redux/reelDataSlice';
import { launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';
import CameraIcon from 'assets/svgs/camera.svg';
import CloseIcon from 'assets/svgs/close.svg';
import CameraCapture from '../camera-capture';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { COLORS } from 'lib/colors';
import { requestStoragePermission } from 'lib/utils/permissions';
import { RESULTS } from 'react-native-permissions';
import GalleryIcon from 'assets/svgs/gallery-story.svg';
import FileIcon from 'assets/svgs/file.svg';
import WalletIcon from 'assets/svgs/wallet.svg';
import LocationIcon from 'assets/svgs/location.svg';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { dummyContacts, type Contact } from 'navigation/screens/new-message/dummy-contacts';
import * as DocumentPicker from '@react-native-documents/picker';
import compressionService from 'services/compression/compressionService';
import { formatFileSize } from 'lib/utils/compression';
import { getVideoMetaData } from 'react-native-compressor';

// Image/Video Editor SDKs
import {
    PESDK,
    Configuration as PhotoConfig,
    ImageFormat,
    Tool as PhotoTool
} from 'react-native-photoeditorsdk';
import {
    VESDK,
    Configuration as VideoConfig,
    Tool as VideoTool
} from 'react-native-videoeditorsdk';
import { WalletFlowContainer, type WalletSubView } from './wallet';
import { FilesTabContent } from './organisms/files-tab-content';
import { ContactsTabContent, type ContactSection } from './organisms/contacts-tab-content';
import { MediaPickerHeader } from './organisms/media-picker-header';
import { GalleryPreviewModal } from './organisms/gallery-preview-modal';
import type { RecentFileItemShape } from './molecules/recent-file-row';
import { FlashList } from '@shopify/flash-list';
import { useCrossmintWallets, useWalletBalancesApi } from 'services/wallet';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getMentionedUserIds } from 'lib/utils/mentions';

const { width: screenWidth, } = Dimensions.get('window');
const imageSize = (screenWidth - 30) / 3;

export interface MediaItem {
    id: string;
    uri: string;
    mediaType: 'photo' | 'video';
    width?: number;
    height?: number;
    fileName?: string;
    fileSize?: number;
    duration?: number;
    type?: string;
}

export type MediaPickerTab = 'Gallery' | 'Files' | 'Wallet' | 'Contacts' | 'Location';

interface GallerySelectorProps {
    visible: boolean;
    onClose: () => void;
    /** Called with selected media, optional caption, and optional mentioned user IDs (group chat only). */
    onSelect: (selectedItems: MediaItem[], caption?: string, mentionedUserIds?: string[]) => void;
    /** When provided, selections made while the Files tab is active are passed here. Caption and mentionedUserIds (group chat) are passed when user sends from preview. */
    onSelectFiles?: (selectedItems: MediaItem[], caption?: string, mentionedUserIds?: string[]) => void;
    maxSelection?: number;
    allowMultiple?: boolean;
    mediaType?: 'photo' | 'video' | 'mixed';
    preSelectedItems?: MediaItem[];
    onCameraCapture?: (uri: string, type: 'photo' | 'video') => void;
    onEditMedia?: (mediaItems: MediaItem[]) => void;
    chatName?: string;
    chatId?: string;
    unreadCount?: number;
    canSendPhotos?: boolean;
    canSendVideos?: boolean;
    canSendFiles?: boolean;
    /** When true, Wallet tab is hidden (direct chat only). */
    isGroupChat?: boolean;
    /** Group members for @ mention in caption (group chat only). When provided, caption input shows mention list on @. */
    groupMembers?: Array<{ user_id: string; username: string; name?: string }>;
    bottomSheetRef?: any;
}

export interface MediaPickerHandle {
    present: () => void;
    dismiss: () => void;
}



const SelectedImagesBar = ({
    visible,
    selectedItems,
    onDeselect,
    onDone,
    CloseIcon,
    TextPrimary,
}) => {
    const translateY = useRef(new Animated.Value(120)).current;

    useEffect(() => {
        Animated.timing(translateY, {
            toValue: visible ? 0 : 120,
            duration: 280,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
        }).start();
    }, [visible]);

    if (!visible && selectedItems.length === 0) return null;

    return (
        <>
            <View
                style={styles.selectedImagesContainer}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.selectedImagesScroll}
                >
                    {selectedItems.map((item) => {
                        const isPhUri = item.uri?.startsWith('ph://');

                        return (
                            <View key={item.id} style={styles.selectedImageItem}>
                                {isPhUri ? (
                                    <Image
                                        source={{ uri: item.uri }}
                                        style={styles.selectedImage}
                                        resizeMode="cover"
                                    />
                                ) : (
                                    <FastImage
                                        source={{
                                            uri: item.uri,
                                            priority: FastImage.priority.high,
                                            cache: FastImage.cacheControl.immutable,
                                        }}
                                        style={styles.selectedImage}
                                        resizeMode={FastImage.resizeMode.cover}
                                    />
                                )}

                                <TouchableOpacity
                                    style={styles.deselectButton}
                                    onPress={() => onDeselect(item.id)}
                                >
                                    <CloseIcon width={20} height={20} color="#FFFFFF" />
                                </TouchableOpacity>
                            </View>
                        );
                    })}
                </ScrollView>
            </View>

            <View style={styles.bottomContainer}>
                <TouchableOpacity
                    onPress={onDone}
                    style={styles.addButton}
                    activeOpacity={0.7}
                >
                    <TextPrimary style={styles.addButtonText}>Add</TextPrimary>
                    <View style={styles.countBadge}>
                        <Text style={styles.countText}>{selectedItems.length}</Text>
                    </View>
                </TouchableOpacity>
            </View>
        </>
    );
};



const MediaPicker = forwardRef<MediaPickerHandle, GallerySelectorProps>(function GallerySelector(
    {
        bottomSheetRef,
        onClose,
        onSelect,
        onSelectFiles,
        maxSelection = 10,
        allowMultiple = true,
        mediaType: mediaTypeProp = 'mixed',
        preSelectedItems = [],
        onEditMedia,
        chatName,
        chatId,
        canSendPhotos = true,
        canSendVideos = true,
        canSendFiles = true,
        isGroupChat = false,
        groupMembers,
        visible
    }) {
    const recentlySentFiles = useSelector((state: RootState) => {
        if (!chatId) return [];
        const chat = state?.chat;
        const byChat = chat?.recentlySentFilesByChat;
        if (byChat && typeof byChat === 'object' && chatId in byChat) {
            const list = byChat[chatId];
            return Array.isArray(list) ? list : [];
        }
        return [];
    });
    const BottomSheetScrollable = useBottomSheetScrollableCreator();
    const { height: SCREEN_HEIGHT } = Dimensions.get('window');

    const insets = useSafeAreaInsets();

    const [media, setMedia] = useState<MediaItem[]>([]);
    const [selected, setSelected] = useState<MediaItem[]>(preSelectedItems);
    const [loading, setLoading] = useState(false);
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);
    const [isCameraVisible, setIsCameraVisible] = useState(false);
    const [capturedMedia, setCapturedMedia] = useState<MediaItem | null>(null);
    const selectionRef = useRef<MediaItem[]>(preSelectedItems);
    const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const showGalleryTab = canSendPhotos || canSendVideos;
    const showFilesTab = canSendFiles;
    const visibleTabs: MediaPickerTab[] = [
        ...(showGalleryTab ? (['Gallery'] as const) : []),
        ...(showFilesTab ? (['Files'] as const) : []),
        ...(!isGroupChat ? (['Wallet'] as const) : []),
        'Location',
    ];
    const defaultTab = visibleTabs[0] ?? 'Gallery';
    const effectiveMediaType: 'photo' | 'video' | 'mixed' =
        canSendPhotos && canSendVideos ? 'mixed' : canSendPhotos ? 'photo' : 'video';

    const [selectedTab, setSelectedTab] = useState<MediaPickerTab>(defaultTab);
    const contactsListRef = useRef<SectionList<ContactSection['data'][0], ContactSection>>(null);
    const snapPoints = useMemo(() => ['70%', '92%'], []);

    const [isSearchVisible, setIsSearchVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [previewVisible, setPreviewVisible] = useState(false);
    const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);
    const [previewIndex, setPreviewIndex] = useState(0);
    const [previewFileItems, setPreviewFileItems] = useState<MediaItem[] | null>(null);
    const [caption, setCaption] = useState('');
    const previewFlatListRef = useRef<FlatList>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editedMedia, setEditedMedia] = useState<Map<string, MediaItem>>(new Map());
    const [isFromCameraCapture, setIsFromCameraCapture] = useState(false);
    const [isSinglePreviewMode, setIsSinglePreviewMode] = useState(false);
    const [endCursor, setEndCursor] = useState<string | null>(null);
    const [hasNextPage, setHasNextPage] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasLineBreak, setHasLineBreak] = useState(false);
    const [walletSubView, setWalletSubView] = useState<WalletSubView>('main');
    const [currentIndex, setCurrentIndex] = useState(-1);

    const { data: crossmintWalletsData } = useCrossmintWallets();
    const { data: walletBalancesData } = useWalletBalancesApi();

    const baseHeight =
        selectionRef.current.length > 0
            ? currentIndex === 0
                ? SCREEN_HEIGHT * 0.5
                : SCREEN_HEIGHT * 0.71
            : currentIndex === 0
                ? SCREEN_HEIGHT * 0.57
                : SCREEN_HEIGHT * 0.79;

    const adjustedBottomInset =
        Platform.OS === 'android'
            ? selectionRef.current.length > 0
                ? currentIndex === 0
                    ? insets.bottom + 30
                    : insets.bottom + 20
                : insets.bottom+20
            : insets.bottom;

    const containerHeight = baseHeight - adjustedBottomInset;


    const filteredRecentFiles = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return q
            ? recentlySentFiles.filter((f) => (f.fileName ?? '').toLowerCase().includes(q))
            : recentlySentFiles;
    }, [recentlySentFiles, searchQuery]);

    const contactSections = useMemo(() => {
        const grouped = dummyContacts.reduce((acc, contact) => {
            const firstLetter = contact.name.charAt(0).toUpperCase();
            if (!acc[firstLetter]) acc[firstLetter] = [];
            acc[firstLetter].push(contact);
            return acc;
        }, {} as Record<string, Contact[]>);
        return Object.keys(grouped)
            .sort()
            .map((letter) => ({
                title: letter,
                data: grouped[letter].sort((a, b) => a.name.localeCompare(b.name)),
            }));
    }, []);

    const handleRecentFilePress = useCallback(
        (file: RecentFileItemShape) => {
            const isVideo =
                file.type === 'video' ||
                (file.fileName ?? '').toLowerCase().match(/\.(mp4|mov|webm|mkv)$/);
            const mediaType = isVideo ? 'video' : 'photo';
            const type =
                file.mimeType ||
                (isVideo
                    ? 'video/mp4'
                    : (file.fileName ?? '').toLowerCase().endsWith('.png')
                        ? 'image/png'
                        : (file.fileName ?? '').toLowerCase().endsWith('.gif')
                            ? 'image/gif'
                            : 'image/jpeg');
            const mediaItem: MediaItem = {
                id: file.id,
                uri: file.fileUrl ?? '',
                fileName: file.fileName,
                fileSize: file.fileSize,
                mediaType,
                type,
                ...(file.mediaId != null && file.mediaId !== '' && { mediaId: file.mediaId }),
            };
            setPreviewFileItems([mediaItem]);
            setPreviewVisible(true);
        },
        []
    );

    useEffect(() => {
        if (visible) {
            setSelectedTab(defaultTab);
        }
    }, [visible, defaultTab]);

    useEffect(() => {
        setIsSearchVisible(false);
        setSearchQuery('');
    }, [selectedTab]);

    useEffect(() => {
        if (selectedTab !== 'Wallet') setWalletSubView('main');
    }, [selectedTab]);

    useEffect(() => {
        if (previewVisible && selectionRef.current.length > 1 && previewFlatListRef.current) {
            setTimeout(() => {
                try {
                    previewFlatListRef.current?.scrollToIndex({
                        index: previewIndex,
                        animated: false,
                    });
                } catch (error) {
                    // Fallback to scrollToOffset if scrollToIndex fails
                    previewFlatListRef.current?.scrollToOffset({
                        offset: previewIndex * screenWidth,
                        animated: false,
                    });
                }
            }, 100);
        }
    }, [previewVisible, previewIndex]);

    useEffect(() => {
        const loadMedia = async () => {
            try {
                setLoading(true);

                const permissionResult = await requestStoragePermission();

                if (
                    permissionResult !== RESULTS.GRANTED &&
                    permissionResult !== RESULTS.LIMITED
                ) {
                    console.warn('Storage permission not granted:', permissionResult);
                    setHasPermission(false);
                    setLoading(false);
                    return;
                }

                const assetType =
                    effectiveMediaType === 'mixed'
                        ? 'All'
                        : effectiveMediaType === 'photo'
                            ? 'Photos'
                            : 'Videos';

                const res = await CameraRoll.getPhotos({
                    first: 20,
                    assetType,
                    include: ['fileSize', 'imageSize', 'playableDuration'],
                });

                if (!res?.edges?.length) {
                    setMedia([]);
                    setEndCursor(null);
                    setHasNextPage(false);
                    setHasPermission(true);
                    setLoading(false);
                    return;
                }

                const DEFAULT_WIDTH = 1080;
                const DEFAULT_HEIGHT = 1920;

                const formatted: MediaItem[] = res.edges
                    .filter(edge => edge?.node?.image?.uri)
                    .map((edge, index) => {
                        const isVideo = edge.node.type?.includes('video');

                        return {
                            id: `media_${Date.now()}_${index}_${Math.random()
                                .toString(36)
                                .slice(2, 8)}`,
                            uri: edge.node.image.uri,
                            mediaType: (isVideo ? 'video' : 'photo') as 'photo' | 'video',
                            duration: edge.node.image.playableDuration ?? 0,
                            size: edge.node.image.fileSize ?? 0,
                            type:
                                edge.node.type ||
                                (isVideo ? 'video/mp4' : 'image/jpeg'),
                            width:
                                edge.node.image.width && edge.node.image.width > 0
                                    ? edge.node.image.width
                                    : DEFAULT_WIDTH,
                            height:
                                edge.node.image.height && edge.node.image.height > 0
                                    ? edge.node.image.height
                                    : DEFAULT_HEIGHT,
                        };
                    })
                    .filter(
                        item =>
                            (item.mediaType === 'photo' && canSendPhotos) ||
                            (item.mediaType === 'video' && canSendVideos),
                    );

                // 🔥 Fix Android fileSize + duration properly
                const formattedWithExtras: MediaItem[] = await Promise.all(
                    formatted.map(async item => {
                        let updatedItem = { ...item };

                        // ✅ ANDROID FIX: Resolve file size manually if 0
                        if (
                            Platform.OS === 'android' &&
                            (!updatedItem.size || updatedItem.size === 0)
                        ) {
                            try {
                                const stat = await RNFS.stat(updatedItem.uri);
                                updatedItem.size = Number(stat.size);
                            } catch (e) {
                                console.warn(
                                    'Failed to resolve Android file size:',
                                    updatedItem.uri,
                                );
                                updatedItem.size = 0;
                            }
                        }

                        // ✅ Fallback duration for videos
                        if (
                            updatedItem.mediaType === 'video' &&
                            (!updatedItem.duration || updatedItem.duration <= 0)
                        ) {
                            try {
                                const meta = await getVideoMetaData(updatedItem.uri);
                                updatedItem.duration = meta?.duration ?? 0;
                            } catch (e) {
                                console.warn(
                                    'Failed to resolve video duration:',
                                    updatedItem.uri,
                                );
                                updatedItem.duration = 0;
                            }
                        }

                        return updatedItem;
                    }),
                );

                setMedia(formattedWithExtras);
                setEndCursor(res.page_info?.end_cursor ?? null);
                setHasNextPage(res.page_info?.has_next_page ?? false);
                setHasPermission(true);
                setLoading(false);
            } catch (error) {
                console.error('Error loading media from CameraRoll:', error);
                setHasPermission(false);
                setMedia([]);
                setLoading(false);
            }
        };

        if (visible) {
            if (preSelectedItems.length > 0) {
                setMedia(preSelectedItems);
                setSelected(preSelectedItems);
                setHasPermission(true);
                setLoading(false);
            } else {
                loadMedia();
            }
        } else {
            setMedia([]);
            setSelected([]);
            selectionRef.current = [];
            setHasPermission(null);
            setLoading(false);
            setEndCursor(null);
            setHasNextPage(false);
            setLoadingMore(false);
            setPreviewVisible(false);
            setPreviewItem(null);
            setPreviewIndex(0);
            setCaption('');
            setEditedMedia(new Map());
            setIsSinglePreviewMode(false);
            if (loadingTimeoutRef.current) {
                clearTimeout(loadingTimeoutRef.current);
                loadingTimeoutRef.current = null;
            }
            FastImage.clearMemoryCache();
        }
    }, [visible, effectiveMediaType, canSendPhotos, canSendVideos]);

    const loadMoreMedia = useCallback(async () => {
        if (loadingMore || !hasNextPage || !endCursor) return;
        if (preSelectedItems.length > 0) return; // don't paginate when showing pre-selected
        try {
            setLoadingMore(true);
            const assetType = effectiveMediaType === 'mixed' ? 'All' : effectiveMediaType === 'photo' ? 'Photos' : 'Videos';
            const res = await CameraRoll.getPhotos({
                first: 20,
                after: endCursor,
                assetType,
                include: ['fileSize', 'imageSize']
            });
            if (!res?.edges?.length) {
                setHasNextPage(false);
                setLoadingMore(false);
                return;
            }
            const DEFAULT_WIDTH = 1080;
            const DEFAULT_HEIGHT = 1920;
            const baseId = Date.now();
            const formatted: MediaItem[] = res.edges
                .filter(edge => edge?.node?.image?.uri)
                .map((edge, index) => {
                    const w = edge.node.image.width;
                    const h = edge.node.image.height;
                    const size = edge.node.image.fileSize;

                    const isVideo = edge.node.type?.includes('video');
                    return {
                        id: `media_${baseId}_${index}_${Math.random()}`,
                        uri: edge.node.image.uri,
                        mediaType: (isVideo ? 'video' : 'photo') as 'photo' | 'video',
                        duration: edge.node.image.playableDuration ?? undefined,
                        type: edge.node.type || (isVideo ? 'video/mp4' : 'image/jpeg'),
                        width: (w && w > 0) ? w : DEFAULT_WIDTH,
                        height: (h && h > 0) ? h : DEFAULT_HEIGHT,
                        size,
                    };
                })
                .filter(item => (item.mediaType === 'photo' && canSendPhotos) || (item.mediaType === 'video' && canSendVideos));

            const formattedWithDuration: MediaItem[] = await Promise.all(
                formatted.map(async (item) => {
                    if (item.mediaType !== 'video' || (item.duration != null && item.duration > 0)) {
                        return item;
                    }
                    try {
                        const meta = await getVideoMetaData(item.uri);
                        return { ...item, duration: meta?.duration ?? 0 };
                    } catch (e) {
                        console.warn('Could not get video duration from file:', item.uri, e);
                        return { ...item, duration: 0 };
                    }
                })
            );

            setMedia(prev => [...prev, ...formattedWithDuration]);
            setEndCursor(res.page_info?.end_cursor ?? null);
            setHasNextPage(res.page_info?.has_next_page ?? false);
        } catch (err) {
            console.error('Error loading more media:', err);
        } finally {
            setLoadingMore(false);
        }
    }, [loadingMore, hasNextPage, endCursor, effectiveMediaType, canSendPhotos, canSendVideos, preSelectedItems.length]);

    useEffect(() => {
        if (visible && preSelectedItems.length > 0) {
            setMedia(preSelectedItems);
            if (selectionRef.current.length === 0 || preSelectedItems.length !== selectionRef.current.length) {
                setSelected(preSelectedItems);
                selectionRef.current = preSelectedItems;
            }
        }
    }, [preSelectedItems, visible]);


    useFocusEffect(
        useCallback(() => {
            const onBackPress = () => {
                console.log('Back pressed on this screen');
                onClose()
                return true;
            };

            const subscription = BackHandler.addEventListener(
                'hardwareBackPress',
                onBackPress
            );

            return () => subscription.remove();
        }, [])
    );

    const handleOpenImagePicker = () => {
        setLoading(true);
        if (loadingTimeoutRef.current) {
            clearTimeout(loadingTimeoutRef.current);
        }
        loadingTimeoutRef.current = setTimeout(() => {
            if (Platform.OS === 'ios') {
                console.warn('[GallerySelector] Image picker timeout – resetting loading state');
                setLoading(false);
                if (media.length === 0) {
                    setHasPermission(false);
                }
            } else {
                setLoading(false);
            }
            loadingTimeoutRef.current = null;
        }, 10000);

        const options = {
            mediaType: effectiveMediaType === 'mixed' ? 'mixed' as const : effectiveMediaType,
            selectionLimit: allowMultiple ? 0 : 1,
            includeBase64: false,
        };

        launchImageLibrary(options, response => {
            if (loadingTimeoutRef.current) {
                clearTimeout(loadingTimeoutRef.current);
                loadingTimeoutRef.current = null;
            }

            if (response.didCancel) {
                setLoading(false);
                onClose();
            } else if (response.errorCode) {
                console.error('Image picker error:', response.errorMessage);
                setLoading(false);
                setHasPermission(false);
            } else if (response.assets && response.assets.length > 0) {
                const mediaItems: MediaItem[] = response.assets
                    .filter(asset => {
                        if (effectiveMediaType === 'photo' && !asset.type?.startsWith('image')) return false;
                        // Comment out video support - only show photos
                        if (effectiveMediaType === 'video' && !asset.type?.startsWith('video')) return false;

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
                        mediaType: (asset.type?.startsWith('video') ? 'video' : 'photo') as 'photo' | 'video',
                        width: asset.width,
                        height: asset.height,
                        fileName: asset.fileName,
                        fileSize: asset.fileSize,
                        duration: asset.duration,
                        type: asset.type,
                    }))
                    // Comment out video support - only show photos
                    .filter(item => (item.mediaType === 'photo' && canSendPhotos) || (item.mediaType === 'video' && canSendVideos));

                setMedia(mediaItems);
                setHasPermission(true);
                setLoading(false);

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
            setSelected(newSelection);
            selectionRef.current = newSelection;

            if (item.uri) {
                FastImage.preload([{ uri: item.uri, priority: FastImage.priority.high }]);
            }
            return;
        }

        const isSelected = selectionRef.current.some(selectedItem => selectedItem.id === item.id);

        if (isSelected) {
            const newSelection = selectionRef.current.filter(selectedItem => selectedItem.id !== item.id);
            setSelected(newSelection);
            selectionRef.current = newSelection;
        } else {
            if (selectionRef.current.length >= maxSelection) {
                console.log(`Maximum ${maxSelection} items can be selected`);
                return;
            }
            const newSelection = [...selectionRef.current, item];
            setSelected(newSelection);
            selectionRef.current = newSelection;

            if (item.uri) {
                FastImage.preload([{ uri: item.uri, priority: FastImage.priority.high }]);
            }
        }
    };

    const handleItemPress = (item: MediaItem, index: number) => {
        if (index === 0 && media.length === 0) {
            handleOpenCamera();
        } else {
            // When pressing directly on an image, just open preview without adding to selection
            // The checkmark button is used to add items to the selection list
            setPreviewItem(item);
            setPreviewIndex(0); // Single item preview, index is 0
            setIsFromCameraCapture(false); // From gallery selection
            setIsSinglePreviewMode(true); // Single item quick preview
            setPreviewVisible(true);
        }
    };

    const handleSelectionCirclePress = (item: MediaItem, event: any) => {
        // Stop event propagation to prevent opening preview
        if (event) {
            event.stopPropagation();
        }
        toggleSelect(item);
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
        const normalizeUri = (path: string) => {
            if (!path) return path;
            if (path.startsWith('file://') || path.startsWith('content://') || path.startsWith('http')) {
                return path;
            }
            return `file://${path}`;
        };

        const normalizedUri = normalizeUri(uri);

        let width = metadata?.width || 0;
        let height = metadata?.height || 0;
        let fileSize = metadata?.fileSize || 0;
        let duration = metadata?.duration;

        try {
            if (!fileSize || !width || !height) {
                const filePath = normalizedUri.replace('file://', '');
                const fileStats = await RNFS.stat(filePath);
                fileSize = fileSize || fileStats.size || 0;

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
                        width = width || 1080;
                        height = height || 1920;
                    }
                } else if (type === 'video' && (!width || !height)) {
                    width = width || 1080;
                    height = height || 1920;
                }
            }

            if (type === 'video' && !duration) {
                duration = 0;
            }
        } catch (error) {
            console.warn('Failed to get file metadata:', error);
            if (!width || !height) {
                width = width || 1080;
                height = height || 1920;
            }
        }

        let finalUri = normalizedUri;
        let finalFileSize = fileSize;
        let finalWidth = width;
        let finalHeight = height;
        let finalFileName = metadata?.fileName || `camera_${Date.now()}.${type === 'photo' ? 'jpg' : 'mp4'}`;

        if (type === 'photo') {
            try {
                const MAX_IMAGE_SIZE_MB = 5;
                const sizeMB = fileSize / (1024 * 1024);

                if (sizeMB > MAX_IMAGE_SIZE_MB) {
                    console.log(`⚠️ Image exceeds ${MAX_IMAGE_SIZE_MB}MB, compressing...`);
                }

                // Compress the image
                const compressedResult = await compressionService.compressMedia(
                    {
                        uri: normalizedUri,
                        fileName: finalFileName,
                        fileSize: fileSize,
                        type: 'image/jpeg',
                        width,
                        height,
                    },
                    {
                        thresholdMB: MAX_IMAGE_SIZE_MB,
                        mediaType: 'photo',
                        forceCompression: false,
                        maxWidth: 1920,
                        maxHeight: 1920,
                        quality: 0.85,
                    }
                );

                finalUri = compressedResult.uri;
                finalFileSize = compressedResult.compressedSize;
                finalWidth = compressedResult.width || width;
                finalHeight = compressedResult.height || height;
                finalFileName = compressedResult.fileName;

                console.log(`✅ Camera image compressed: ${formatFileSize(compressedResult.originalSize)} → ${formatFileSize(compressedResult.compressedSize)} (${compressedResult.compressionRatio.toFixed(1)}% reduction)`);
            } catch (error) {
                console.error('❌ Camera image compression failed, using original:', error);
                // Use original if compression fails
            }
        }

        const newMediaItem: MediaItem = {
            id: `${Date.now()}_${Math.random()}`,
            uri: finalUri,
            mediaType: type,
            width,
            height,
            fileName: metadata?.fileName || `camera_${Date.now()}.${type === 'photo' ? 'jpg' : 'mp4'}`,
            fileSize,
            duration: type === 'video' ? (duration || 0) : undefined,
            type: type === 'photo' ? 'image/jpeg' : 'video/mp4'
        };


        setCapturedMedia(newMediaItem);

        const existingIndex = media.findIndex(item => item.uri === normalizedUri);
        if (existingIndex === -1) {
            setMedia(prev => [newMediaItem, ...prev]);
            setSelected(prev => {
                const isAlreadySelected = prev.some(item => item.uri === normalizedUri);
                if (!isAlreadySelected) {
                    return [newMediaItem, ...prev];
                }
                return prev;
            });
            selectionRef.current = selectionRef.current.filter(item => item.uri !== normalizedUri);
            selectionRef.current = [newMediaItem, ...selectionRef.current];
        } else {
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

        setIsCameraVisible(false);

        // Find the index of the new item in the selection
        const selectedItems = selectionRef.current;
        const itemIndex = selectedItems.findIndex(item => item.id === newMediaItem.id);
        setPreviewIndex(itemIndex >= 0 ? itemIndex : selectedItems.length - 1);
        setPreviewItem(newMediaItem);
        setIsFromCameraCapture(true); // From camera capture
        setIsSinglePreviewMode(false); // Camera captures go to selection list
        setPreviewVisible(true);
    };

    // Add more photos/videos from camera while in preview mode
    const handleAddMoreFromCamera = () => {
        // Keep preview visible state but close preview temporarily to show camera
        setPreviewVisible(false);
        setIsCameraVisible(true);
    };

    const handleDone = () => {
        console.log('Done pressed with selected items:', selectionRef.current);
        if (selectionRef.current.length > 0) {
            setPreviewItem(selectionRef.current[0]);
            setPreviewIndex(0);
            setIsFromCameraCapture(false);
            setIsSinglePreviewMode(false);
            setPreviewVisible(true);
        }
    };

    const handleDeselectItem = (itemId: string) => {
        const newSelection = selectionRef.current.filter(item => item.id !== itemId);
        setSelected(newSelection);
        selectionRef.current = newSelection;
    };

    // Get the current media item (edited version if available)
    const getCurrentMediaItem = (): MediaItem | null => {
        if (!previewItem) return null;
        return editedMedia.get(previewItem.id) || previewItem;
    };

    // Update edited media and sync with selection
    const updateEditedMedia = (originalItem: MediaItem, editedItem: MediaItem) => {
        // Update the edited media map
        const newEditedMedia = new Map(editedMedia);
        newEditedMedia.set(originalItem.id, editedItem);
        setEditedMedia(newEditedMedia);

        // Update the selection ref with the edited item
        const selectionIndex = selectionRef.current.findIndex(item => item.id === originalItem.id);
        if (selectionIndex >= 0) {
            const updatedSelection = [...selectionRef.current];
            updatedSelection[selectionIndex] = editedItem;
            selectionRef.current = updatedSelection;
            setSelected(updatedSelection);
        }

        // Update preview item
        setPreviewItem(editedItem);
    };

    // Open Photo Editor with specific tool
    const openPhotoEditor = async (tool?: PhotoTool) => {
        const currentItem = getCurrentMediaItem();
        if (!currentItem || currentItem.mediaType !== 'photo') return;

        setIsEditing(true);

        const configuration: PhotoConfig = {
            export: {
                image: {
                    format: ImageFormat.JPEG,
                    quality: 0.9,
                },
            },
            // If a specific tool is provided, configure the editor to focus on it
            ...(tool && {
                tools: [tool],
            }),
        };

        try {
            const result = await PESDK.openEditor(currentItem.uri, configuration);
            setIsEditing(false);

            if (result && result.image) {
                // Get updated metadata for the edited image
                let width = currentItem.width || 0;
                let height = currentItem.height || 0;
                let fileSize = 0;

                try {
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
                }

                const editedItem: MediaItem = {
                    ...currentItem,
                    uri: result.image,
                    width,
                    height,
                    fileSize: fileSize > 0 ? fileSize : currentItem.fileSize || 0,
                };

                updateEditedMedia(previewItem!, editedItem);
            }
        } catch (error) {
            setIsEditing(false);
            console.error('Photo editor error:', error);
            Alert.alert('Error', 'Failed to open photo editor. Please try again.');
        }
    };

    // Open Video Editor with specific tool
    const openVideoEditor = async (tool?: VideoTool) => {
        const currentItem = getCurrentMediaItem();
        if (!currentItem || currentItem.mediaType !== 'video') return;

        setIsEditing(true);

        const configuration: VideoConfig = {
            export: {
                video: {
                    quality: 0.9,
                },
            },
            ...(tool && {
                tools: [tool],
            }),
        };

        try {
            const result = await VESDK.openEditor(currentItem.uri, configuration);
            setIsEditing(false);

            if (result && result.video) {
                let fileSize = 0;

                try {
                    const filePath = result.video.replace('file://', '');
                    const fileStats = await RNFS.stat(filePath);
                    fileSize = fileStats.size || 0;
                } catch (error) {
                    console.warn('Failed to get file size for edited video:', error);
                }

                const editedItem: MediaItem = {
                    ...currentItem,
                    uri: result.video,
                    fileSize: fileSize > 0 ? fileSize : currentItem.fileSize || 0,
                };

                updateEditedMedia(previewItem!, editedItem);
            }
        } catch (error) {
            setIsEditing(false);
            console.error('Video editor error:', error);
            Alert.alert('Error', 'Failed to open video editor. Please try again.');
        }
    };

    // Handler for Enhance button
    const handleEnhance = () => {
        const currentItem = getCurrentMediaItem();
        if (!currentItem || isEditing) return;

        if (currentItem.mediaType === 'photo') {
            openPhotoEditor(PhotoTool.ADJUSTMENT);
        } else {
            openVideoEditor(VideoTool.ADJUSTMENT);
        }
    };

    // Handler for Crop button
    const handleCrop = () => {
        const currentItem = getCurrentMediaItem();
        if (!currentItem || isEditing) return;

        if (currentItem.mediaType === 'photo') {
            openPhotoEditor(PhotoTool.TRANSFORM);
        } else {
            openVideoEditor(VideoTool.TRANSFORM);
        }
    };

    // Handler for Filters button
    const handleFilters = () => {
        const currentItem = getCurrentMediaItem();
        if (!currentItem || isEditing) return;

        if (currentItem.mediaType === 'photo') {
            openPhotoEditor(PhotoTool.FILTER);
        } else {
            openVideoEditor(VideoTool.FILTER);
        }
    };

    // Handler for Text button
    const handleText = () => {
        const currentItem = getCurrentMediaItem();
        if (!currentItem || isEditing) return;

        if (currentItem.mediaType === 'photo') {
            openPhotoEditor(PhotoTool.TEXT);
        } else {
            openVideoEditor(VideoTool.TEXT);
        }
    };

    const handleSelectFromGallery = () => {
        setLoading(true);
        if (loadingTimeoutRef.current) {
            clearTimeout(loadingTimeoutRef.current);
        }
        loadingTimeoutRef.current = setTimeout(() => {
            if (Platform.OS === 'ios') {
                console.warn('[GallerySelector] Image picker timeout – resetting loading state');
                setLoading(false);
            } else {
                setLoading(false);
            }
            loadingTimeoutRef.current = null;
        }, 10000);

        const options = {
            mediaType: effectiveMediaType === 'mixed' ? 'mixed' as const : effectiveMediaType,
            selectionLimit: allowMultiple ? maxSelection : 1,
            includeBase64: false,
        };

        launchImageLibrary(options, response => {
            if (loadingTimeoutRef.current) {
                clearTimeout(loadingTimeoutRef.current);
                loadingTimeoutRef.current = null;
            }

            if (response.didCancel) {
                console.log('User cancelled image picker');
                setLoading(false);
            } else if (response.errorCode) {
                console.error('Image picker error:', response.errorMessage);
                setLoading(false);
            } else if (response.assets && response.assets.length > 0) {
                const mediaItems: MediaItem[] = response.assets
                    .filter(asset => {
                        if (effectiveMediaType === 'photo' && !asset.type?.startsWith('image')) return false;
                        // Comment out video support - only show photos
                        if (effectiveMediaType === 'video' && !asset.type?.startsWith('video')) return false;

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
                        mediaType: (asset.type?.startsWith('video') ? 'video' : 'photo') as 'photo' | 'video',
                        width: asset.width,
                        height: asset.height,
                        fileName: asset.fileName,
                        fileSize: asset.fileSize,
                        duration: asset.duration,
                        type: asset.type,
                    }))
                    .filter(item => {
                        const sendAsFiles = selectedTab === 'Files' && onSelectFiles;
                        if (sendAsFiles) return true;
                        return (item.mediaType === 'photo' && canSendPhotos) || (item.mediaType === 'video' && canSendVideos);
                    });

                const remainingSlots = maxSelection - selectionRef.current.length;
                const itemsToAdd = mediaItems.slice(0, remainingSlots);

                if (itemsToAdd.length > 0) {
                    const newSelection = [...selectionRef.current, ...itemsToAdd];
                    setSelected(newSelection);
                    selectionRef.current = newSelection;

                    const sendAsFiles = selectedTab === 'Files' && onSelectFiles;
                    if (sendAsFiles) {
                        setPreviewFileItems(newSelection);
                        setPreviewVisible(true);
                        setLoading(false);
                    } else {
                        onSelect(newSelection, undefined);
                        if (!allowMultiple) {
                            onClose();
                        } else {
                            setLoading(false);
                        }
                    }
                } else if (mediaItems.length > remainingSlots) {
                    console.log(`Maximum ${maxSelection} items can be selected`);
                    setLoading(false);
                } else {
                    setLoading(false);
                }
            } else {
                setLoading(false);
            }
        });
    };

    const handleSelectFromFiles = async () => {
        try {
            const response = await DocumentPicker.pick({
                type: [
                    DocumentPicker.types.allFiles,
                    DocumentPicker.types.doc,
                    DocumentPicker.types.pdf,
                    DocumentPicker.types.xls,
                    DocumentPicker.types.ppt,
                    DocumentPicker.types.images,
                    // Comment out video support - only show photos
                    DocumentPicker.types.video
                ],
                allowMultiSelection: allowMultiple,
                copyTo: 'documentDirectory'
            });

            const pickedArray = Array.isArray(response) ? response : [response];

            if (pickedArray.length === 0) return;

            const fileItems: MediaItem[] = pickedArray.map((file: DocumentPicker.DocumentPickerResponse) => {
                const isImage = file.type?.startsWith('image') || false;
                const isVideo = file.type?.startsWith('video') || false;

                return {
                    id: `${Date.now()}_${Math.random()}`,
                    uri: file.uri || '',
                    mediaType: isVideo ? 'video' : (isImage ? 'photo' : 'photo'),
                    fileName: file.name || '',
                    fileSize: file.size || 0,
                    type: file.type || '',
                };
            });

            const remainingSlots = maxSelection - selectionRef.current.length;
            const itemsToAdd = fileItems.slice(0, remainingSlots);

            if (itemsToAdd.length > 0) {
                const newSelection = [...selectionRef.current, ...itemsToAdd];
                setSelected(newSelection);
                selectionRef.current = newSelection;

                if (onSelectFiles) {
                    setPreviewFileItems(newSelection);
                    setPreviewVisible(true);
                } else {
                    onSelect(newSelection, undefined);
                    if (!allowMultiple) {
                        onClose();
                    }
                }
            } else if (fileItems.length > remainingSlots) {
                console.log(`Maximum ${maxSelection} items can be selected`);
            }
        } catch (err: any) {
            if (err?.code === 'DOCUMENT_PICKER_CANCELED' || err?.message?.includes('cancel')) {
                console.log('User cancelled file picker');
            } else {
                console.error('File picker error:', err);
            }
        }
    };

    function handleTextChange(text: string) {
        setCaption(text);
        const hasNewlines = text.includes('\n');
        setHasLineBreak(hasNewlines);
    }

    function handleContentSizeChange(event: any) {
        const { height } = event.nativeEvent.contentSize;
        const singleLineHeight = 38;
        const maxHeight = 140;
        const newHeight = Math.min(maxHeight, Math.max(singleLineHeight, height + 4));
        if (height > singleLineHeight + 10) {
            setHasLineBreak(true);
        } else if (!caption.includes('\n')) {
            setHasLineBreak(false);
        }
    }

    const handleSendPreview = () => {
        const mentionedUserIds = isGroupChat && groupMembers?.length
            ? getMentionedUserIds(caption, groupMembers)
            : undefined;
        const captionTrimmed = caption.trim() || undefined;

        if (previewFileItems?.length && onSelectFiles) {
            onSelectFiles(previewFileItems, captionTrimmed, mentionedUserIds);
            setPreviewVisible(false);
            setPreviewFileItems(null);
            setCaption('');
            onClose();
            return;
        }
        let itemsToSend: MediaItem[] = [];
        if (isSinglePreviewMode && previewItem) {
            const editedItem = editedMedia.get(previewItem.id);
            itemsToSend = [editedItem || previewItem];
        } else if (selectionRef.current.length > 0) {
            itemsToSend = selectionRef.current.map(item =>
                editedMedia.get(item.id) || item
            );
        }
        if (itemsToSend.length > 0) {
            onSelect(itemsToSend, captionTrimmed, mentionedUserIds);
            setPreviewVisible(false);
            setPreviewItem(null);
            setPreviewIndex(0);
            setCaption('');
            setIsSinglePreviewMode(false);
            onClose();
            if (onEditMedia) {
                setTimeout(() => {
                    onEditMedia(itemsToSend);
                }, Platform.select({ ios: 300, android: 0 }));
            }
        }
    };

    const renderMediaItem = ({ item, index }: { item: MediaItem; index: number }) => {
        // Use selected state for accurate UI updates
        const isSelected = selected.some(selectedItem => selectedItem.id === item.id);
        const selectedIndex = selected.findIndex(selectedItem => selectedItem.id === item.id);

        // Use React Native Image for ph:// URIs (iOS Photo Library), FastImage for others
        const isPhUri = item.uri?.startsWith('ph://');

        return (
            <TouchableOpacity
                key={item.id}
                style={[
                    styles.mediaItem,
                ]}
                onPress={() => handleItemPress(item, index)}
                activeOpacity={0.8}
            >
                {isPhUri ? (
                    <Image
                        source={{ uri: item.uri }}
                        style={styles.mediaImage}
                        resizeMode="cover"
                    />
                ) : (
                    <FastImage
                        source={{
                            uri: item.uri,
                        }}
                        style={styles.mediaImage}
                        resizeMode={FastImage.resizeMode.cover}
                    />
                )}

                {item.mediaType === 'video' && (
                    <View style={styles.videoIndicator}>
                        <TextPrimary style={styles.videoDuration}>
                            {item.duration ? `${Math.floor(item.duration / 60)}:${Math.floor(item.duration % 60).toString().padStart(2, '0')}` : '0:00'}
                        </TextPrimary>
                    </View>
                )}

                <View style={styles.selectedOverlay} pointerEvents="box-none">
                    <TouchableOpacity
                        style={[
                            styles.selectionCircle,
                            isSelected && styles.selectedCircle
                        ]}
                        onPress={(e) => {
                            e.stopPropagation();
                            handleSelectionCirclePress(item, e);
                        }}
                        activeOpacity={0.8}
                    >
                        {isSelected && selectedIndex >= 0 && (
                            <Text style={styles.selectionNumber}>{selectedIndex + 1}</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };

    const renderCameraItem = () => (
        <TouchableOpacity
            key="camera-item"
            style={styles.cameraItem}
            onPress={handleOpenCamera}
            activeOpacity={0.8}
        >
            <CameraIcon width={32} height={32} color="#FFFFFF" />
            <TextPrimary style={styles.cameraText}>Camera</TextPrimary>
        </TouchableOpacity>
    );


    const renderBackdrop = useCallback(
        (props: BottomSheetBackdropProps) => <SheetBackrop {...props} />,
        []
    );


    const handleSheetChange = (index: number) => {
        setCurrentIndex(index);
    };

    const handleSnapPress = useCallback((index: number) => {
        bottomSheetRef.current?.snapToIndex(index);
    }, []);


    return (
        <>
            <BottomSheet
                ref={bottomSheetRef}
                onChange={handleSheetChange}
                backdropComponent={renderBackdrop}
                backgroundStyle={{
                    backgroundColor: COLORS.bottomSheetBg,
                    borderTopLeftRadius: 20,
                    borderTopRightRadius: 20,
                }}
                enableDynamicSizing={false}
                enablePanDownToClose={true}
                enableOverDrag={false}
                snapPoints={snapPoints}
                handleIndicatorStyle={{ backgroundColor: 'transparent', height: 0 }}

            >
                <MediaPickerHeader
                    visible={true}
                    setWalletSubView={setWalletSubView}
                    walletSubView={walletSubView}
                    isSearchVisible={isSearchVisible}
                    onClose={onClose}
                    searchQuery={searchQuery}
                    onSearchQueryChange={setSearchQuery}
                    onSearchDismiss={() => {
                        setIsSearchVisible(false);
                        setSearchQuery('');
                    }}
                    onSearchOpen={() => {
                        handleSnapPress(1)
                        setIsSearchVisible(true)
                    }}
                    selectedTab={selectedTab}
                />

                <View style={{ height: containerHeight }}>
                    {selectedTab === 'Gallery' && (
                        <View style={styles.instructionContainer}>
                            <TextPrimary style={styles.instructionText}>
                                You can choose which photos or videos will be accessible to the app.
                            </TextPrimary>
                        </View>
                    )}
                    {selectedTab === 'Files' ? (
                        <FilesTabContent
                            showGalleryTab={showGalleryTab}
                            showFilesTab={showFilesTab}
                            recentlySentFiles={filteredRecentFiles}
                            searchQuery={searchQuery?.trim() || undefined}
                            onSelectFromGallery={handleSelectFromGallery}
                            onSelectFromFiles={handleSelectFromFiles}
                            onRecentFilePress={handleRecentFilePress}
                        />
                    ) : selectedTab === 'Contacts' ? (
                        <ContactsTabContent
                            sections={contactSections}
                            onLetterPress={(letter) => {
                                const letters = contactSections.map((s) => s.title);
                                const sectionIndex = letters.indexOf(letter);
                                if (sectionIndex !== -1 && contactsListRef.current) {
                                    contactsListRef.current.scrollToLocation({
                                        sectionIndex,
                                        itemIndex: 0,
                                        viewOffset: 0,
                                        viewPosition: 0,
                                    });
                                }
                            }}
                        />
                    ) : selectedTab === 'Wallet' ? (
                        <View style={styles.walletTabContent}>
                            <WalletFlowContainer onClose={onClose} chatId={chatId} setWalletSubView={setWalletSubView} walletSubView={walletSubView} crossmintWalletsData={crossmintWalletsData} walletBalancesData={walletBalancesData} />
                        </View>
                    ) : selectedTab === 'Location' ? (
                        <View style={styles.placeholderContent}>
                            <TextPrimary style={styles.placeholderText}>Location content coming soon</TextPrimary>
                        </View>
                    ) : loading ? (
                        <View style={styles.loadingContainer}>
                            <TextPrimary style={styles.loadingText}>Loading media...</TextPrimary>
                        </View>
                    ) : hasPermission === false ? (
                        <View style={styles.permissionContainer}>
                            <TextPrimary style={styles.permissionText}>
                                Permission is required to access your media library.
                            </TextPrimary>
                            <TouchableOpacity onPress={handleOpenImagePicker} style={styles.permissionButton}>
                                <TextPrimary style={styles.permissionButtonText}>Grant Permission</TextPrimary>
                            </TouchableOpacity>
                        </View>
                    ) : !loading && media.length === 0 && selected.length === 0 && selectionRef.current.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <TextPrimary style={styles.emptyText}>No photos found</TextPrimary>
                        </View>
                    ) : (
                        <View style={styles.galleryContainer}>
                            <FlashList
                                data={[{ id: '__camera__', uri: '', mediaType: 'photo', isCamera: true } as MediaItem & { isCamera?: boolean }, ...media]}
                                keyExtractor={(item) => (item as MediaItem & { isCamera?: boolean }).id}
                                numColumns={3}
                                key="grid"
                                contentContainerStyle={styles.scrollContentContainer}
                                showsVerticalScrollIndicator={false}
                                renderItem={({ item, index }) =>
                                    (item as MediaItem & { isCamera?: boolean }).isCamera
                                        ? renderCameraItem()
                                        : renderMediaItem({ item: item as MediaItem, index: index - 1 })
                                }
                                onEndReached={loadMoreMedia}
                                nestedScrollEnabled={true}
                                onEndReachedThreshold={0.3}
                                ListFooterComponent={
                                    loadingMore ? (
                                        <View style={styles.loadMoreFooter}>
                                            <ActivityIndicator size="small" color={COLORS.primary} />
                                        </View>
                                    ) : null
                                }
                                renderScrollComponent={BottomSheetScrollable}
                            />
                        </View>
                    )}
                </View>
                <SelectedImagesBar
                    visible={selectionRef.current.length > 0}
                    selectedItems={selectionRef.current}
                    onDeselect={handleDeselectItem}
                    onDone={handleDone}
                    CloseIcon={CloseIcon}
                    TextPrimary={TextPrimary}
                />

                {selectionRef.current.length == 0 && (
                    <View style={styles.tabNavigator}>
                        {visibleTabs.map((tab) => {
                            const isSelected = selectedTab === tab;
                            const color = isSelected ? '#FFFFFF' : '#FFFFFF66';
                            return (
                                <TouchableOpacity
                                    key={tab}
                                    style={styles.tabItem}
                                    onPress={() => setSelectedTab(tab)}
                                    activeOpacity={0.7}
                                >
                                    {tab === 'Gallery' && <GalleryIcon width={26} height={26} color={color} />}
                                    {tab === 'Files' && <FileIcon width={26} height={26} color={color} />}
                                    {tab === 'Wallet' && <WalletIcon width={26} height={26} color={color} />}
                                    {tab === 'Location' && <LocationIcon width={26} height={26} color={color} />}
                                    {/* {tab === 'Contacts' && <ContactsIcon width={26} height={26} color={color} />} */}

                                    <TextPrimary style={[styles.tabLabel, { color }]}>
                                        {tab}
                                    </TextPrimary>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}
            </BottomSheet >
            <CameraCapture
                visible={isCameraVisible}
                onClose={handleCloseCamera}
                onCapture={handleCameraCapture}
                initialMode="photo"
            />

            <GalleryPreviewModal
                visible={previewVisible}
                onClose={() => {
                    setPreviewVisible(false);
                    setIsSinglePreviewMode(false);
                    setPreviewFileItems(null);
                }}
                chatName={chatName}
                previewFileItems={previewFileItems}
                previewItem={previewItem}
                selectionRef={selectionRef}
                previewIndex={previewIndex}
                editedMedia={editedMedia}
                isFromCameraCapture={isFromCameraCapture}
                isSinglePreviewMode={isSinglePreviewMode}
                isEditing={isEditing}
                caption={caption}
                screenWidth={screenWidth}
                previewFlatListRef={previewFlatListRef}
                onPreviewIndexChange={setPreviewIndex}
                onPreviewItemChange={setPreviewItem}
                onCaptionChange={handleTextChange}
                onCaptionContentSizeChange={handleContentSizeChange}
                hasLineBreak={hasLineBreak}
                onEnhance={handleEnhance}
                onCrop={handleCrop}
                onFilters={handleFilters}
                onText={handleText}
                onAddMoreFromCamera={handleAddMoreFromCamera}
                onSend={handleSendPreview}
                groupMembers={groupMembers}
            />

        </>
    );
});

const styles = StyleSheet.create({
    sheetContent: {
        flex: 1,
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
        flexGrow: 1,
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
    galleryContainer: {
        flexGrow: 1,
        marginTop: 10,
        marginHorizontal: 10,
        overflow: 'hidden',
    },

    scrollContentContainer: {
        paddingBottom: 20,
    },
    loadMoreFooter: {
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    mediaGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
        paddingLeft: 4,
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
        bottom: 6,
        right: 6,
        paddingHorizontal: 2,
        paddingVertical: 2,
        borderRadius: 6,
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
    },
    cameraItem: {
        width: imageSize,
        height: imageSize,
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
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 20,
        backgroundColor: COLORS.bottomSheetBg,
        paddingBottom: 16,
    },
    addButton: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        paddingVertical: Platform.select({ ios: 14, android: 12 }),
        borderRadius: 16,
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
    sendNowButton: {
        flex: 1,
        backgroundColor: COLORS.primary ?? '#8B5CF6',
    },
    sendNowButtonText: {
        color: '#FFFFFF',
        marginLeft: 8,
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
        fontSize: 15,
        marginRight: 8,
    },
    countBadge: {
        backgroundColor: '#000000',
        width: 22,
        height: 22,
        borderRadius: 11,
        justifyContent: 'center',
        alignItems: 'center',
    },
    countText: {
        color: '#FFFFFF',
        fontSize: 12,
    },
    selectedImagesContainer: {
        backgroundColor: COLORS.bottomSheetBg,
        paddingVertical: 15,
        paddingHorizontal: 20,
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
        right: 3,
        width: 20,
        height: 20,
        borderRadius: 9,
        justifyContent: 'center',
        alignItems: 'center',
    },
    tabNavigator: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: COLORS.bottomSheetBg,
        borderTopWidth: 1,
        borderTopColor: '#FFFFFF1A',
        // position: 'absolute',
        // bottom: 80,
        // left: 0,
        // right: 0,
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
    },
    tabLabel: {
        fontSize: 12,
        fontWeight: '500',
        marginTop: 4,
    },
    walletTabContent: {
        flex: 1,
    },
    placeholderContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    placeholderText: {
        color: '#8E8E93',
        fontSize: 16,
    },
    playButtonOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    previewIndexIndicator: {
        position: 'absolute',
        top: 16,
        right: 16,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 6,
        zIndex: 10,
    },
    previewIndexText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },
});

export default MediaPicker;
