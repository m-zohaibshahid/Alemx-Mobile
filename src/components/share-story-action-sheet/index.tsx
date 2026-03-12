import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
    Text,
    TouchableOpacity,
    View,
    ScrollView,
    Dimensions
} from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import MemoizedUserItem from 'components/memoized-user-item';
import ActionSheetScroll from 'components/bottom-sheets/action-sheet-scroll';
import TextMessage from 'components/text-message';
import SearchReels from 'components/search-reels';
import useSavedSearchResults from 'services/user/use-saved-search';
import useSearchUsers from 'services/user/use-search-users';
import useUser from 'store/user';
import { getProfileForChat } from 'services/user/get-profile-for-chat';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { SAVED_SEARCH_USERS_LIMIT } from 'lib/constants/pagination';
import { useCountShareStoryMutation } from 'services/stories/mutations';
import type { SearchedUserType } from 'types/services/user';
import type { CountShareStoryResponse } from 'types/services/story';
import LoadingModal from 'components/modals/loading';
import { useNavigation } from '@react-navigation/native';
import { ActiveStoryData } from 'components/preview-story';
import { User } from 'types/base/User';
import ShareLinksStory from 'components/story-share-link';

interface ShareStoryActionSheetProps {
    activeStory: ActiveStoryData;
    sheetRef: React.RefObject<BottomSheetModal> | null;
    storyId: number | null;
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    photoLink: string;
    shareId: string;
    refetch: () => void;
    customLink: string | null;
    title?: string;
    user: User
}

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

function ShareStoryActionSheet({
    activeStory,
    sheetRef,
    storyId,
    setIsOpen,
    isOpen,
    photoLink,
    shareId,
    refetch,
    customLink,
    user,
    title = 'Share Story'
}: ShareStoryActionSheetProps) {
    const me = useUser(state => state.user);
    const countShareMutation = useCountShareStoryMutation();
    const [searchText, setSearchText] = useState('');
    const searchValue = useDeferredValue(searchText);
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [textMessage, setTextMessage] = useState('');
    const [shareLink, setShareLink] = useState<CountShareStoryResponse | null>(null);
    const [isSending, setIsSending] = useState(false);
    const fetchingRef = useRef(false);
    // Only fetch saved users when sheet is actually open to prevent unnecessary API calls
    const { data: savedUsersData } = useSavedSearchResults(isOpen);
    const { data: searchedUsersData } = useSearchUsers(searchValue);
    const navigation = useNavigation();

    const toggleSelectUser = useCallback((user: SearchedUserType) => {
        setSelectedUsers(prev => {
            if (prev.includes(String(user.id))) {
                return prev.filter(id => id !== String(user.id));
            } else {
                return [...prev, String(user.id)];
            }
        });
    }, []);

    const handleSearchValueChange = useCallback((text: string) => {
        setSearchText(text);
    }, []);

    // Store mutation in ref to prevent dependency issues
    const countShareMutationRef = useRef(countShareMutation);
    useEffect(() => {
        countShareMutationRef.current = countShareMutation;
    }, [countShareMutation]);

    // Track previous values to prevent unnecessary calls
    const prevShareIdRef = useRef<string>('');
    const prevIsOpenRef = useRef<boolean>(false);

    // Fetch share link only when shareId changes and sheet is open
    useEffect(() => {
        // Only proceed if sheet is actually opening (not already open)
        const isOpening = isOpen && !prevIsOpenRef.current;
        const shareIdChanged = shareId && shareId !== prevShareIdRef.current;
        
        prevIsOpenRef.current = isOpen;
        prevShareIdRef.current = shareId || '';

        if (!shareId || !isOpen) {
            // Don't clear shareLink when sheet closes, keep it for next time
            return;
        }

        // Only fetch if:
        // 1. Sheet is opening AND we don't have a shareLink yet, OR
        // 2. shareId has changed
        const shouldFetch = (isOpening || shareIdChanged) && 
                           !(shareLink?.data?.share_id && String(shareLink.data.share_id) === shareId);

        if (!shouldFetch) {
            return;
        }

        // Prevent multiple simultaneous fetches
        if (fetchingRef.current) {
            return;
        }

        let isMounted = true;
        fetchingRef.current = true;

        const fetchData = async () => {
            try {
                const result = await countShareMutationRef.current.mutateAsync({
                    story_id: String(shareId ?? ''),
                    share_type: "EXTERNAL"
                });
                if (isMounted) {
                    setShareLink(result);
                }
            } catch (error) {
                console.log("Share link error:", error);
            } finally {
                if (isMounted) {
                    fetchingRef.current = false;
                }
            }
        };

        fetchData();

        return () => {
            isMounted = false;
            fetchingRef.current = false;
        };
    }, [shareId, isOpen, shareLink]); // Removed countShareMutation from dependencies


    const users = useMemo(() => {
        if (!isOpen) return [];
        if (searchValue) {
            return searchedUsersData?.pages?.map(p => p.data.users).flat() || [];
        }
        return savedUsersData?.data.users.slice(0, SAVED_SEARCH_USERS_LIMIT) || [];
    }, [searchedUsersData, savedUsersData, searchValue, isOpen]);

    // Reset selectedUsers when sheet opens to ensure share links are visible by default
    useEffect(() => {
        if (isOpen) {
            setSelectedUsers([]);
            setTextMessage('');
        }
    }, [isOpen]);

    const handleCloseWindow = useCallback(() => {
        sheetRef?.current?.dismiss();
        setSelectedUsers([]);
        setSearchText('');
        setTextMessage('');
        setIsOpen(false);
    }, [sheetRef, setIsOpen]);

    const handleSendStory = useCallback(async (user: SearchedUserType) => {
        try {
            //Mirrorfly Configuration Removed
        } catch (e) {
            console.error('Error sharing story:', e);
        }
    }, [photoLink, storyId, me, textMessage]);
    const handleAddToMyFeed = () => {
        navigation.navigate('StoryRepost', {
            activeStory,
            user,
        })
        sheetRef?.current?.close();
    }

    const handleSendStoryMultiple = useCallback(async () => {
        setIsSending(true); // start loading
        try {
            // Step 1: get selected user objects
            const usersToSend = users.filter(u => selectedUsers.includes(String(u.id)));

            if (usersToSend.length === 0) {
                showErrorToast("No users selected.");
                setIsSending(false);
                return;
            }
            // Step 2: extract user IDs for API call
            const userIds = usersToSend.map(u => u.id);

            // Step 3: Send chat messages to each user with toast
            for (const user of usersToSend) {
                await handleSendStory(user);
                // showSuccessToast(`Story sent to ${user.nickname}`);
            }

            // Step 4: Call share API ONCE with all users
            const bulkShareData = {
                story_id: shareId,
                share_type: "EXTERNAL",
                user_ids: userIds,
            };

            await new Promise<void>((resolve, reject) => {
                // console.log("Bulk share data:", bulkShareData);
                countShareMutation.mutate(bulkShareData, {
                    onSuccess: (response) => {
                        setShareLink(response);
                        resolve();
                    },
                    onError: (error) => {
                        console.error(error);
                        reject(error);
                    }
                });
            });
            sheetRef?.current.close()
            showSuccessToast("Story shared with all selected users!");
            setIsOpen(false);
        } catch (err) {
            console.error("Error sending stories:", err);
            showErrorToast("Failed to share story.");
            sheetRef?.current.close();
            setIsOpen(false);
        } finally {
            setSelectedUsers([]);
            setTextMessage('');
            setIsSending(false); // end loading
            sheetRef?.current?.close();
            setIsOpen(false);
        }
    }, [users, shareId, sheetRef, selectedUsers, handleSendStory, countShareMutation]);

    return (<ActionSheetScroll
        ref={sheetRef}
        height={sheetHeight}
        btnClose
        title={title}
        bg="rgba(21, 22, 35, 1)"
        enableContentPanningGesture={false}
        onSheetClose={handleCloseWindow}
    > <View className="flex-1 flex-col">
            {/* Search Input */} <SearchReels placeholder='Search people' value={searchText} handleChange={handleSearchValueChange} />
            {/* Friends List */}
            {isSending && <LoadingModal />}
            <ScrollView
                className="flex-1 mb-4"
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
            >
                {users.length > 0 ? (
                    users.map((item, index) => (
                        <MemoizedUserItem
                            key={item.id || index}
                            user={item}
                            onPress={toggleSelectUser}
                            selectedUsers={selectedUsers}
                        />
                    ))
                ) : (
                    <View className="items-center justify-center py-10">
                        <Text className="font-inter text-sm font-normal text-gray-5">
                            No friends found
                        </Text>
                    </View>
                )}
            </ScrollView>

            {/* Bottom Footer */}
            <View className="absolute bottom-0 left-0 right-0 border-t border-gray-2 bg-[#151623] py-4">
                {selectedUsers.length > 0 ? (
                    <View className="mb-2">
                        <TextMessage
                            textComment={textMessage}
                            handleChangeText={setTextMessage}
                        />
                        <TouchableOpacity
                            onPress={handleSendStoryMultiple}
                            className="bg-[#D6334E] rounded-[14px] py-3 mt-2 flex-row items-center justify-center"
                        >
                            <Text className="text-white text-base font-int-regular">
                                Send
                            </Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <ShareLinksStory
                        referralLink={shareLink?.data.url || ''}
                        handleCloseSheet={handleCloseWindow}
                        handleAddToMyFeed={handleAddToMyFeed}
                        sheetRef={sheetRef}
                        isPost={false}
                        isFeed={false}
                        postId={storyId != null ? String(storyId) : undefined}
                        shareId={shareLink?.data?.share_id ? String(shareLink.data.share_id) : undefined}
                        authorName={me?.nickname || 'User'}
                        authorImage={me?.profile_photo || undefined}
                    />
                )}
            </View>
        </View>
    </ActionSheetScroll>
    );
}

export default ShareStoryActionSheet;
