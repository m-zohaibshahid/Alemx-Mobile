import React, { FC, useMemo } from 'react';
import {
    Modal,
    View,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Pressable,
    FlatList,
    Image,
    ActivityIndicator,
    StyleSheet,
    Dimensions,
    Platform,
} from 'react-native';
import { MentionList } from 'components/chat/organisms/message-input-bar/components/MentionList';
import type { GroupMember } from 'components/chat/organisms/message-input-bar/types';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';

import ArrowUpIcon from 'assets/svgs/arrow-up-tiny.svg';
import FileIcon from 'assets/svgs/file.svg';
import EnhanceIcon from 'assets/svgs/enhanceImgIcon.svg';
import CropIcon from 'assets/svgs/cropImgIcon.svg';
import FilterIcon from 'assets/svgs/filterImgIcon.svg';
import SendIcon from 'assets/svgs/send.svg';
import BackArrowIcon from 'assets/svgs/backArrowIcon.svg';
import PlusIcon from 'assets/svgs/plus.svg';
import EmojiIcon from 'assets/svgs/emoji-smile.svg';
import TextPrimary from 'components/typography/text-primary';
import type { MediaItem } from '../../types';

const { width: screenWidth } = Dimensions.get('window');

const styles = StyleSheet.create({
    previewModalContainer: {
        flex: 1,
        backgroundColor: '#0b0d13',
    },
    previewHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: Platform.OS === 'ios' ? 50 : 20,
        paddingBottom: 12,
        backgroundColor: '#0b0d13',
    },
    previewBackButton: {
        padding: 8,
    },
    previewHeaderTitle: {
        fontSize: 16,
        fontWeight: '400',
        color: '#FFFFFF66',
        flex: 1,
        textAlign: 'left',
        marginLeft: 8,
    },
    previewHeaderSpacer: {
        width: 24,
    },
    previewUnreadBadge: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        minWidth: 24,
    },
    previewUnreadText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#000000',
    },
    previewFileListContainer: {
        flex: 1,
    },
    previewFileListContent: {
        padding: 16,
        paddingBottom: 24,
    },
    previewFileListItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
    },
    previewFileListItemBorder: {
        borderBottomWidth: 1,
        borderBottomColor: '#FFFFFF0D',
    },
    previewFileListInfo: {
        flex: 1,
        marginLeft: 16,
    },
    previewFileListName: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '500',
    },
    previewFileListSize: {
        color: '#8E8E93',
        fontSize: 13,
        marginTop: 4,
    },
    previewImageContainer: {
        flex: 1,
        backgroundColor: '#131420',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    previewImageWrapper: {
        width: screenWidth,
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    previewImage: {
        width: '100%',
        height: '100%',
    },
    previewAddMoreButton: {
        position: 'absolute',
        bottom: 16,
        right: 16,
        borderRadius: 100,
        borderWidth: 1,
        borderColor: '#FFFFFF',
        paddingHorizontal: 4,
        paddingVertical: 4,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    editingOptionsBar: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingVertical: 20,
        paddingHorizontal: 20,
        backgroundColor: '#0b0d13',
    },
    editingOption: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFFFFF0D',
        borderRadius: 16,
        height: 76,
        width: 76,
    },
    editingOptionDisabled: {
        opacity: 0.5,
    },
    editingOptionText: {
        fontSize: 12,
        fontWeight: '400',
        color: '#FFFFFF',
    },
    editingOptionTextDisabled: {
        color: '#666666',
    },
    editingLoadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 999,
    },
    editingLoadingText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '500',
        marginTop: 16,
    },
    previewFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingBottom: Platform.OS === 'ios' ? 34 : 16,
        paddingTop: 12,
        backgroundColor: '#0b0d13',
    },
    previewFooterBackButton: {
        width: 38,
        height: 38,
        borderRadius: 22,
        backgroundColor: '#FFFFFF0D',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        alignSelf: 'flex-end',
    },
    captionInputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF1A',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#FFFFFF0D',
        paddingHorizontal: 16,
        paddingVertical: 6,
        marginRight: 12,
        minHeight: 44,
        maxHeight: 140,
    },
    captionInput: {
        flex: 1,
        color: '#FFFFFF',
        fontSize: 16,
        paddingVertical: 0,
        marginRight: 8,
    },
    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#E63855',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'flex-end',
    },
});

export interface GalleryPreviewModalProps {
    visible: boolean;
    onClose: () => void;
    chatName?: string;
    previewFileItems: MediaItem[] | null;
    previewItem: MediaItem | null;
    selectionRef: React.MutableRefObject<MediaItem[]>;
    previewIndex: number;
    editedMedia: Map<string, MediaItem>;
    isFromCameraCapture: boolean;
    isSinglePreviewMode: boolean;
    isEditing: boolean;
    caption: string;
    screenWidth: number;
    previewFlatListRef: React.RefObject<FlatList<MediaItem> | null>;
    onPreviewIndexChange: (index: number) => void;
    onPreviewItemChange: (item: MediaItem) => void;
    onCaptionChange: (text: string) => void;
    onCaptionContentSizeChange: (event: { nativeEvent: { contentSize: { height: number } } }) => void;
    hasLineBreak: boolean;
    onEnhance: () => void;
    onCrop: () => void;
    onFilters: () => void;
    onText: () => void;
    onAddMoreFromCamera: () => void;
    onSend: () => void;
    /** Group members for @ mention in caption (group chat only). When provided, caption shows mention list on @. */
    groupMembers?: Array<{ user_id: string; username: string; name?: string }>;
}

export const GalleryPreviewModal: FC<GalleryPreviewModalProps> = ({
    visible,
    onClose,
    chatName,
    previewFileItems,
    previewItem,
    selectionRef,
    previewIndex,
    editedMedia,
    isFromCameraCapture,
    isSinglePreviewMode,
    isEditing,
    caption,
    screenWidth: screenWidthProp,
    previewFlatListRef,
    onPreviewIndexChange,
    onPreviewItemChange,
    onCaptionChange,
    onCaptionContentSizeChange,
    hasLineBreak,
    onEnhance,
    onCrop,
    onFilters,
    onText,
    onAddMoreFromCamera,
    onSend,
    groupMembers,
}) => {
    const selection = selectionRef.current;
    const widthForLayout = screenWidthProp;

    const lastAtIndex = caption.lastIndexOf('@');
    const mentionFilter = lastAtIndex >= 0 ? caption.slice(lastAtIndex + 1) : '';
    // Hide list after a completed mention (text after @ ends with space) to avoid "No members found"
    const isCompletedMention = mentionFilter.endsWith(' ');
    const showMentionList =
      (groupMembers?.length ?? 0) > 0 && caption.length > 0 && lastAtIndex >= 0 && !isCompletedMention;

    const filteredMentionMembers = useMemo(() => {
        if (!groupMembers?.length) return [];
        if (!mentionFilter.trim()) return groupMembers as GroupMember[];
        const q = mentionFilter.toLowerCase();
        return groupMembers.filter((m) => {
            const nameMatch = (m.name ?? '').trim().length > 0 &&
                ((m.name ?? '').toLowerCase().includes(q) || (m.name ?? '').toLowerCase().startsWith(q));
            const usernameMatch = (m.username ?? '').toLowerCase().startsWith(q);
            return nameMatch || usernameMatch;
        }) as GroupMember[];
    }, [groupMembers, mentionFilter]);

    const handleSelectMention = (member: GroupMember) => {
        const at = caption.lastIndexOf('@');
        if (at < 0) return;
        const displayName = (member.name && member.name.trim()) ? member.name.trim() : (member.username ?? '');
        const newCaption = caption.slice(0, at) + '@' + displayName + ' ';
        onCaptionChange(newCaption);
    };

    return (
        <Modal
            visible={visible}
            transparent={false}
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.previewModalContainer}>
                <View style={styles.previewHeader}>
                    <Pressable style={styles.previewBackButton} onPress={onClose}>
                        <ArrowUpIcon width={20} height={20} color="#FFFFFF66" />
                    </Pressable>
                    <TextPrimary style={styles.previewHeaderTitle}>{chatName || 'Chat'}</TextPrimary>
                    {previewFileItems?.length ? (
                        previewFileItems.length > 1 ? (
                            <View style={styles.previewUnreadBadge}>
                                <TextPrimary style={styles.previewUnreadText}>{previewFileItems.length}</TextPrimary>
                            </View>
                        ) : (
                            <View style={styles.previewHeaderSpacer} />
                        )
                    ) : !isSinglePreviewMode && selection.length > 1 ? (
                        <View style={styles.previewUnreadBadge}>
                            <TextPrimary style={styles.previewUnreadText}>{previewIndex + 1}</TextPrimary>
                        </View>
                    ) : (
                        <View style={styles.previewHeaderSpacer} />
                    )}
                </View>

                {previewFileItems && previewFileItems.length > 0 && (
                    <ScrollView style={styles.previewFileListContainer} contentContainerStyle={styles.previewFileListContent}>
                        {previewFileItems.map((file, index) => (
                            <View key={file.id} style={[styles.previewFileListItem, index < previewFileItems.length - 1 && styles.previewFileListItemBorder]}>
                                <FileIcon width={48} height={48} color="#FFFFFF" />
                                <View style={styles.previewFileListInfo}>
                                    <TextPrimary style={styles.previewFileListName} numberOfLines={2}>{file.fileName || 'File'}</TextPrimary>
                                    <TextPrimary style={styles.previewFileListSize}>
                                        {file.fileSize != null && file.fileSize >= 0
                                            ? file.fileSize >= 1024 * 1024
                                                ? `${(file.fileSize / (1024 * 1024)).toFixed(1)} MB`
                                                : file.fileSize >= 1024
                                                    ? `${(file.fileSize / 1024).toFixed(1)} KB`
                                                    : `${file.fileSize} B`
                                            : ''}
                                    </TextPrimary>
                                </View>
                            </View>
                        ))}
                    </ScrollView>
                )}

                {previewItem && !previewFileItems?.length && (
                    <View style={styles.previewImageContainer}>
                        {!isSinglePreviewMode && selection.length > 1 ? (
                            <FlatList
                                ref={previewFlatListRef}
                                data={selection}
                                horizontal
                                pagingEnabled
                                showsHorizontalScrollIndicator={false}
                                keyExtractor={(item) => item.id}
                                initialScrollIndex={previewIndex}
                                getItemLayout={(_data, index) => ({
                                    length: widthForLayout,
                                    offset: widthForLayout * index,
                                    index,
                                })}
                                onMomentumScrollEnd={(event) => {
                                    const index = Math.round(event.nativeEvent.contentOffset.x / widthForLayout);
                                    onPreviewIndexChange(index);
                                    onPreviewItemChange(selection[index]);
                                }}
                                renderItem={({ item, index }) => {
                                    const displayItem = editedMedia.get(item.id) || item;
                                    const isLastItem = index === selection.length - 1;
                                    return (
                                        <View style={styles.previewImageWrapper}>
                                            {displayItem.mediaType === 'video' ? (
                                                <Video
                                                    source={{ uri: displayItem.uri }}
                                                    style={styles.previewImage}
                                                    resizeMode="contain"
                                                    repeat={true}
                                                    muted={false}
                                                />
                                            ) : displayItem.uri?.startsWith('ph://') ? (
                                                <Image
                                                    source={{ uri: displayItem.uri }}
                                                    style={styles.previewImage}
                                                    resizeMode="contain"
                                                />
                                            ) : (
                                                <FastImage
                                                    source={{ uri: displayItem.uri }}
                                                    style={styles.previewImage}
                                                    resizeMode={FastImage.resizeMode.contain}
                                                />
                                            )}
                                            {isFromCameraCapture && isLastItem && (
                                                <TouchableOpacity
                                                    style={styles.previewAddMoreButton}
                                                    onPress={onAddMoreFromCamera}
                                                    activeOpacity={0.7}
                                                >
                                                    <PlusIcon width={20} height={20} color="#FFFFFF" />
                                                </TouchableOpacity>
                                            )}
                                        </View>
                                    );
                                }}
                            />
                        ) : (
                            (() => {
                                const displayItem = editedMedia.get(previewItem.id) || previewItem;
                                return (
                                    <View style={styles.previewImageWrapper}>
                                        {displayItem.mediaType === 'video' ? (
                                            <Video
                                                source={{ uri: displayItem.uri }}
                                                style={styles.previewImage}
                                                resizeMode="contain"
                                                repeat={true}
                                                muted={false}
                                            />
                                        ) : displayItem.uri?.startsWith('ph://') ? (
                                            <Image
                                                source={{ uri: displayItem.uri }}
                                                style={styles.previewImage}
                                                resizeMode="contain"
                                            />
                                        ) : (
                                            <FastImage
                                                source={{ uri: displayItem.uri }}
                                                style={styles.previewImage}
                                                resizeMode={FastImage.resizeMode.contain}
                                            />
                                        )}
                                        {isFromCameraCapture && (
                                            <TouchableOpacity
                                                style={styles.previewAddMoreButton}
                                                onPress={onAddMoreFromCamera}
                                                activeOpacity={0.7}
                                            >
                                                <PlusIcon width={12} height={12} color="#FFFFFF" />
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                );
                            })()
                        )}
                    </View>
                )}

                {!previewFileItems?.length && (
                    <View style={styles.editingOptionsBar}>
                        <TouchableOpacity
                            style={[styles.editingOption, isEditing && styles.editingOptionDisabled]}
                            onPress={onEnhance}
                            disabled={isEditing}
                            activeOpacity={0.7}
                        >
                            <EnhanceIcon width={20} height={20} color={isEditing ? '#666666' : '#FFFFFF'} />
                            <TextPrimary style={[styles.editingOptionText, isEditing && styles.editingOptionTextDisabled]}>Enhance</TextPrimary>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.editingOption, isEditing && styles.editingOptionDisabled]}
                            onPress={onCrop}
                            disabled={isEditing}
                            activeOpacity={0.7}
                        >
                            <CropIcon width={20} height={20} color={isEditing ? '#666666' : '#FFFFFF'} />
                            <TextPrimary style={[styles.editingOptionText, isEditing && styles.editingOptionTextDisabled]}>Crop</TextPrimary>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.editingOption, isEditing && styles.editingOptionDisabled]}
                            onPress={onFilters}
                            disabled={isEditing}
                            activeOpacity={0.7}
                        >
                            <FilterIcon width={20} height={20} color={isEditing ? '#666666' : '#FFFFFF'} />
                            <TextPrimary style={[styles.editingOptionText, isEditing && styles.editingOptionTextDisabled]}>Filters</TextPrimary>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.editingOption, isEditing && styles.editingOptionDisabled]}
                            onPress={onText}
                            disabled={isEditing}
                            activeOpacity={0.7}
                        >
                            <TextPrimary style={[styles.editingOptionText, isEditing && styles.editingOptionTextDisabled, { fontSize: 18, fontWeight: '500' }]}>Aa</TextPrimary>
                            <TextPrimary style={[styles.editingOptionText, isEditing && styles.editingOptionTextDisabled]}>Text</TextPrimary>
                        </TouchableOpacity>
                    </View>
                )}

                {isEditing && (
                    <View style={styles.editingLoadingOverlay}>
                        <ActivityIndicator size="large" color="#FF3B30" />
                        <TextPrimary style={styles.editingLoadingText}>Opening editor...</TextPrimary>
                    </View>
                )}

                {showMentionList && (
                    <View style={{ maxHeight: 200 }}>
                        <MentionList
                            members={filteredMentionMembers}
                            onSelect={handleSelectMention}
                            maxHeight={200}
                            highlightText={mentionFilter}
                        />
                    </View>
                )}

                <View style={styles.previewFooter}>
                    <TouchableOpacity onPress={onClose} style={styles.previewFooterBackButton}>
                        <BackArrowIcon width={20} height={20} color="#FFFFFF" />
                    </TouchableOpacity>
                    <View style={styles.captionInputContainer}>
                        <TextInput
                            style={styles.captionInput}
                            placeholder="Add a caption..."
                            placeholderTextColor="#8E8E93"
                            value={caption}
                            onChangeText={onCaptionChange}
                            onContentSizeChange={onCaptionContentSizeChange}
                            multiline
                        />
                        <TouchableOpacity
                            style={{ alignSelf: hasLineBreak ? 'flex-end' : 'center', bottom: hasLineBreak ? 10 : 0, right: hasLineBreak ? 5 : 0 }}
                            activeOpacity={0.7}
                            className="ml-2"
                        >
                            <EmojiIcon color="white" width={18} height={18} />
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity style={styles.sendButton} onPress={onSend}>
                        <SendIcon width={24} height={24} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};
