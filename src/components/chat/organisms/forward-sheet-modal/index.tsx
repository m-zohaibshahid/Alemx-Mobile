import React, { useCallback, useMemo, useRef, useState } from 'react';
import { View, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { BottomSheetModal, BottomSheetFlatList, BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import CloseIcon from 'assets/svgs/close.svg';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import SearchBar from 'components/ui/search-bar';
import { Avatar } from 'components/chat/atoms/avatar';
import SelectedIcon from 'assets/svgs/selected-icon.svg';
import UnSelectedIcon from 'assets/svgs/un-selected-icon.svg';
import SheetBackrop from 'components/bottom-sheets/sheet-backdrop';
import TextSecondary from 'components/typography/text-secondary';
import { ChatItem, dummyChatsData } from 'navigation/screens/chats/dummy-data';
import { VoiceChat } from 'components/chat/organisms/voice-item-list';
import { BottomSendMessageTabBar } from 'components/chat/molecules/bottom-send-msg-tab-bar';
import ChatGallerySelector from '../chat-gallery-selector';
import { MediaItem } from 'components/media-editor';
import { navigationRef } from 'lib/utils/navigation';

interface ForwardActionSheetProps {
    ref?: React.Ref<BottomSheetModal>;
    onSendSuccess?: () => void | undefined;
    selectedVoices?: VoiceChat[] | null | string[];
    navigation?: any;
}

export function ForwardActionSheet({
    ref,
    onSendSuccess,
    selectedVoices,
    navigation,
}: ForwardActionSheetProps) {
    const snapPoints = useMemo(() => ['50%', '75%'], []);
    const [searchText, setSearchText] = useState('');
    const [selectedContacts, setSelectedContacts] = useState<Set<string>>(new Set());
    const [messageText, setMessageText] = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [isEmojiPickerVisible, setIsEmojiPickerVisible] = useState(false);
    const [chatMedia, setChatMedia] = useState<MediaItem[]>([]);
    const bottomGallerySheetRef = useRef<any>(null);
    const handleSearchChange = (text: string) => setSearchText(text);
    const bottomSheetRef = ref as React.RefObject<BottomSheetModal>;

    const handleSearchCancel = () => {
        setSearchText('');
        setIsSearchFocused(false);
    }

    const renderBackdrop = useCallback(
        (props: BottomSheetBackdropProps) => <SheetBackrop {...props} />,
        []
    );

    const filteredContacts = useMemo(() => {
        if (!searchText.trim()) return dummyChatsData;

        const lowerSearch = searchText.toLowerCase();
        return dummyChatsData.filter(c => c.name.toLowerCase().includes(lowerSearch));
    }, [searchText]);

    const handleCloseSheet = () => {
        bottomSheetRef.current?.dismiss()
    }

    const handleSearchFocus = () => {
        setIsSearchFocused(true);
    }

    const handleSend = () => {
        if (selectedContacts.size === 0 || !selectedVoices) return;

        const selectedUsers = dummyChatsData
            .filter(c => selectedContacts.has(c.id))
            .map(c => ({
                userId: c.userId,
                voice: selectedVoices,
            }));

        console.log('Forwarding to users:', selectedUsers);

        handleCloseSheet();
        onSendSuccess();

        setSelectedContacts(new Set());
        setMessageText('');
    };

    const handleDismiss = () => {
        setSelectedContacts(new Set());
        setSearchText('');
        setIsSearchFocused(false);
    };

    const handleContactToggle = (contact: ChatItem) => {
        if (isSearchFocused) {
            handleCloseSheet();
            navigationRef.navigate('Messages', {
                userId: contact.id,
                selectedVoices,
                isFromVoiceScreen: true,
                selectedContacts,
            });
            return;
        }

        setSelectedContacts(prev => {
            const newSet = new Set(prev);
            if (newSet.has(contact.id)) {
                newSet.delete(contact.id);
            } else {
                newSet.add(contact.id);
            }
            console.log('Updated selectedContacts:', [...newSet]);
            return newSet;
        });
    };

    function handleAttachmentPress() {
        console.log('MessagesScreen attachment');
        setIsEmojiPickerVisible(false);
        bottomGallerySheetRef.current?.open();
    }

    return (
        <BottomSheetModal
            ref={ref}
            index={0}
            snapPoints={snapPoints}
            handleComponent={null}
            backdropComponent={renderBackdrop}
            backgroundStyle={styles.bottomSheetBg}
            onDismiss={handleDismiss}
        >
            {!isSearchFocused && (
                <View style={styles.header}>
                    <TouchableOpacity
                        onPress={handleCloseSheet}
                        style={styles.closeButton}
                    >
                        <CloseIcon width={18} height={18} />
                    </TouchableOpacity>
                    <TextPrimary className='text-xl font-medium text-white'>Forward</TextPrimary>
                    <View style={styles.placeholder} />
                </View>
            )}

            <View className='px-4 pt-4 pb-3'>
                <SearchBar
                    value={searchText}
                    handleValueChange={handleSearchChange}
                    showCancelButton={isSearchFocused}
                    onFocus={handleSearchFocus}
                    onCancel={handleSearchCancel}
                />
            </View>

            {isSearchFocused && (
                <View style={styles.horizontalScrollContainer}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContainer}
                    >
                        {dummyChatsData.map((contact) => (
                            <TouchableOpacity
                                key={contact.id}
                                style={styles.horizontalItem}
                                onPress={() => handleContactToggle(contact)}
                            >
                                <View style={styles.avatarContainer}>
                                    <Avatar uri={contact.avatar} size={50} />

                                    {contact.messages !== '' && (
                                        <View style={[
                                            styles.messageCounter,
                                            (Number(contact.messages) || 0) > 10 && styles.counterBg
                                        ]}>
                                            <TextPrimary className="text-xs text-white">{contact.messages}</TextPrimary>
                                        </View>
                                    )}
                                </View>

                                <TextPrimary
                                    className='text-sm text-center mt-[8px]'
                                    numberOfLines={2}
                                >
                                    {contact.name}
                                </TextPrimary>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            )}

            {isSearchFocused && (
                <View style={styles.recentContainer}>
                    <TextSecondary>RECENT</TextSecondary>
                    <TextPrimary>Clear</TextPrimary>
                </View>
            )}

            <BottomSheetFlatList
                data={filteredContacts}
                keyExtractor={item => item.id}
                style={styles.bottomSheetBackGround}
                contentContainerStyle={styles.contentStyle}
                renderItem={({ item }: { item: ChatItem }) => (
                    <TouchableOpacity
                        style={styles.itemContainer}
                        onPress={() => handleContactToggle(item)}
                        activeOpacity={0.7}
                    >
                        <View style={styles.avaterContainer}>
                            <Avatar uri={item.avatar} size={40} />
                            <View style={styles.textContainer}>
                                <TextPrimary>{item.name}</TextPrimary>
                                <TextSecondary className='text-sm'>{item.lastSeen}</TextSecondary>
                            </View>
                        </View>
                        {!isSearchFocused && (
                            <View>
                                {selectedContacts.has(item.id) ? (
                                    <SelectedIcon width={26} height={26} />
                                ) : (
                                    <UnSelectedIcon width={26} height={26} />
                                )}
                            </View>
                        )}

                    </TouchableOpacity>
                )}
            />

            <BottomSendMessageTabBar
                handleCloseSheet={handleCloseSheet}
                handleSend={handleSend}
                messageText={messageText}
                setMessageText={setMessageText}
                selectedContacts={selectedContacts}
                onAttachmentPress={handleAttachmentPress}
            />

            <ChatGallerySelector ref={bottomGallerySheetRef} />

        </BottomSheetModal>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: COLORS.primaryBg,
        borderTopLeftRadius: 14,
        borderTopRightRadius: 14,
    },
    closeButton: {
        width: 30,
        height: 30,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        shadowColor: COLORS.black60,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 5,
    },
    placeholder: {
        width: 40,
    },
    itemContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 12,
    },
    avaterContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    divider: {
        height: 0.5,
        backgroundColor: COLORS.brdrPrimaryLm,
        marginVertical: 8,
    },
    bottomSheetBg: {
        backgroundColor: COLORS.black65,
    },
    textContainer: {
        flexDirection: 'column',
    },
    recentContainer: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    horizontalScrollContainer: {
        paddingVertical: 20,
        backgroundColor: COLORS.black90,
    },
    horizontalItem: {
        alignItems: 'center',
        width: 60,
        marginRight: 6,
    },
    scrollContainer: {
        paddingHorizontal: 16,
        gap: 12,
    },
    messageCounter: {
        position: 'absolute',
        right: -5,
        height: 20,
        width: 20,
        backgroundColor: COLORS.pink60,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    counterBg: {
        height: 18,
        width: 26,
        backgroundColor: COLORS.gray15,
    },
    avatarContainer: {
        position: 'relative',
    },
    contentStyle: {
        paddingBottom: 180,
    },
    bottomSheetBackGround: {
        backgroundColor: COLORS.black90,
    },
});
