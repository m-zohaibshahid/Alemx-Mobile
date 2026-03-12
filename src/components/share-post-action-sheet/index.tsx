import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
  Dimensions
} from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useNavigation } from '@react-navigation/native';
import UserAvatar from 'components/avatar/user';
import ShareLinks from 'components/shareLinks';
import useSearchUsers from 'services/user/use-search-users';
import useMyFollowers from 'services/user/use-my-followers';
import useMyFollowings from 'services/user/use-my-followings';
import useUser from 'store/user';
import { useCountSharePostMutation } from 'services/posts/mutations';
import { sharePost } from 'services/posts/share-post';
import { sharePostComment } from 'services/posts/share-comment';
import { shareReelComment } from 'services/reels/share-comment';
import { shareStoryComment } from 'services/stories/share-comment';
import { getChats } from 'services/chat/chats';
import { useSimpleChat } from 'hooks/useSimpleChat';
import type { SearchedUserType } from 'types/services/user';
import SearchIcon from 'assets/svgs/search.svg';
import ActionSheetScroll from 'components/bottom-sheets/action-sheet-scroll';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';

interface UserSearchProps {
  users: SearchedUserType[];
  searchText: string;
  handleSendMessage: (user: SearchedUserType, save: boolean) => void;
}

interface UserSearchProps {
  users: SearchedUserType[];
  searchText: string;
  handleSendMessage: (user: SearchedUserType, save: boolean) => void;
}


export type ShareMode = 'post' | 'comment_post' | 'comment_reel' | 'comment_story';

interface SharePostActionSheetProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  id: number | null;
  isOpen: boolean;
  isFeed?: boolean;
  photoLink: string;
  toggleFeedRepost?: (value: number) => void;
  shareId: string;
  refetch?: () => void;
  customLink: string | null;
  title?: string;
  postMediaUrls?: string[];
  postDescription?: string;
  postAuthorId?: string;
  isInPostSection?: boolean;
  shareMode?: ShareMode;
  renderAsModal?: boolean;
  onCloseModal?: () => void;
}

const screenHeight = Dimensions.get('window').height;
const sheetHeight = '85%';

function SharePostActionSheet({
  sheetRef,
  id,
  isOpen,
  isFeed = false,
  toggleFeedRepost,
  shareId,
  refetch,
  customLink,
  title = 'Share',
  postMediaUrls = [],
  postDescription = '',
  postAuthorId,
  isInPostSection = false,
  shareMode = 'post',
  renderAsModal = false,
  onCloseModal,
}: SharePostActionSheetProps) {
  const [searchText, setSearchText] = useState('');
  const searchValue = useDeferredValue(searchText);
  const me = useUser(state => state.user);
  const [isFocus, setIsFocus] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [messageText, setMessageText] = useState('');
  const navigation = useNavigation<any>();
  const countShareMutation = useCountSharePostMutation();
  const { showSuccess, showError } = useAppToast();
  const { sendMessage, getOrCreateChat } = useSimpleChat();
  const isShareComment = shareMode === 'comment_post' || shareMode === 'comment_reel' || shareMode === 'comment_story';
  const { data: followersData } = useMyFollowers('', { enabled: isOpen });
  const { data: followingsData } = useMyFollowings('', { enabled: isOpen });
  const { data: searchedUsersData, isLoading: usersLoading } =
    useSearchUsers({ searchText: searchValue });
  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const users = useMemo(() => {
    if (!isOpen) {
      return [];
    }

    if (searchValue) {
      console.log('🔍 Search mode - searchValue:', searchValue);
      console.log('🔍 searchedUsersData:', searchedUsersData);
      const searchResults = searchedUsersData?.pages?.map(i => i.data.users).flat() || [];
      console.log('🔍 searchResults:', searchResults.length, 'users');
      // Normalize: search API returns 'id', but we need 'user_id' for consistency
      return searchResults.map(user => ({
        ...user,
        user_id: user.id || user.user_id // Use id if user_id is missing
      }));
    } else {
      const followers = followersData?.pages?.flatMap(page => page.data.followers) || [];
      const followings = followingsData?.pages?.flatMap(page => page.data.followings) || [];

      const uniqueUsersMap = new Map<string, SearchedUserType>();

      const processUser = (id: string, username: string, nickname: string, photo: string | null) => {
        if (!uniqueUsersMap.has(id)) {
          uniqueUsersMap.set(id, {
            user_id: id,
            id: id,
            username: username,
            nickname: nickname || username,
            profile_photo: photo,
            level: undefined,
            wallpaper: '',
          });
        }
      };

      followers.forEach(f => {
        processUser(f.user_id, f.username, f.username, f.profile_photo);
      });
      followings.forEach(f => {
        processUser(f.following_user, f.following_username, f.following_username, f.following_profile_photo);
      });

      return Array.from(uniqueUsersMap.values());
    }
  }, [
    searchedUsersData,
    followersData,
    followingsData,
    searchValue,
    isOpen
  ]);


  function handleCloseWindow() {
    if (renderAsModal && onCloseModal) {
      onCloseModal();
    } else if (sheetRef && sheetRef.current) {
      sheetRef.current.dismiss();
    }
  }

  async function handleAddToMyFeed() {
    try {
      handleCloseWindow();

      const postData = {
        mediaUrls: postMediaUrls.length > 0 ? postMediaUrls : [],
        description: postDescription || '',
        postLink: customLink || ''
      };

      // Navigate to AddStory screen with postData
      navigation.navigate('AddStory', {
        postData: postData
      });

    } catch (e) {
      console.error('Error add to my feed: ' + e);
    }
  }

  async function handleSendMessage() {
    try {
      if (selectedUsers.size === 0) return;

      // Close immediately as requested
      handleCloseWindow();

      const userIds = Array.from(selectedUsers);
      const commentId = shareId ? parseInt(shareId, 10) : NaN;

      if (isShareComment && !Number.isNaN(commentId)) {
        // Share comment (post / reel / story) via share-comment APIs
        if (shareMode === 'comment_post') {
          await sharePostComment({ comment_id: commentId, user_ids: userIds });
        } else if (shareMode === 'comment_reel') {
          await shareReelComment({ comment_id: commentId, user_ids: userIds });
        } else if (shareMode === 'comment_story') {
          await shareStoryComment({ comment_id: commentId, user_ids: userIds });
        }

        // If user wrote a message, send it to each recipient's chat
        if (messageText.trim()) {
          const response = await getChats();
          const chatsList = response.chats || [];
          for (const userId of userIds) {
            try {
              const chat = chatsList.find(
                (c: any) => c.group_type === 'DIRECT' && (c.members?.includes?.(userId) ?? c.member_ids?.includes?.(userId))
              );
              const chatId = chat?.group_id ?? chat?.chat_id;
              if (chatId) {
                await sendMessage(chatId, messageText.trim(), 'TEXT');
              } else {
                const created = await getOrCreateChat(userId).catch(() => null);
                if (created?.id) await sendMessage(created.id, messageText.trim(), 'TEXT');
              }
            } catch (_) {
              // Skip if we can't send to this user
            }
          }
        }

        showSuccess(`Comment shared with ${selectedUsers.size} ${selectedUsers.size === 1 ? 'person' : 'people'}`);
      } else {
        // Share post (existing flow)
        if (!shareId) {
          showError('Cannot share post: Missing ID');
          return;
        }

        await sharePost({
          post_id: shareId,
          user_ids: userIds,
        });
        
        if (refetch) {
          await refetch();
        }
        
        toggleFeedRepost && toggleFeedRepost(id as number);
        showSuccess(`Shared with ${selectedUsers.size} ${selectedUsers.size === 1 ? 'person' : 'people'}`);
      }

      setSelectedUsers(new Set());
      setMessageText('');
    } catch (e) {
      console.error('Error sharing: ' + e);
      showError('Something went wrong while sharing');
    }
  }

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(userId)) {
        newSet.delete(userId);
      } else {
        newSet.add(userId);
      }
      return newSet;
    });
  };

  const renderSheetContent = () => (
    <View className='flex-1 flex-col'>
      {/* Search Input - Always Visible */}
      <View className='bg-[#181A2A] h-[48px] border border-gray-2 px-4 rounded-[64px] flex-row items-center mb-4'>
        <SearchIcon color='rgba(255, 255, 255, 0.5)' width={20} height={20} />
        <TextInput
          value={searchText}
          onChangeText={handleSearchValueChange}
          placeholder='Search friends and groups...'
          className='font-inter text-sm font-normal flex-1 ml-3 text-lm-primary'
          placeholderTextColor='rgba(255, 255, 255, 0.3)'
          onFocus={() => setIsFocus(true)}
          onBlur={() => setIsFocus(false)}
        />
      </View>

      {/* Friends List - Vertical Scrollable */}
      <ScrollView
        className='flex-1 mb-4'
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}>
        {users && users.length > 0 ? (
          users.map((item) => (
            <TouchableOpacity
              key={item.user_id}
              className='flex-row items-center py-3 border-b border-gray-2'
              onPress={() => toggleUserSelection(item.user_id)}>
              <UserAvatar
                category={'GRAY'}
                className='w-12 h-12'
                source={{ uri: item?.profile_photo as string }}
              />
              <Text className='font-inter text-base font-normal text-lm-primary ml-3 flex-1'>
                {item.nickname}
              </Text>
              <View className={`w-6 h-6 rounded-full border-2 items-center justify-center ${selectedUsers.has(item.user_id)
                ? 'bg-red-7 border-red-7'
                : 'border-gray-5'
                }`}>
                {selectedUsers.has(item.user_id) && (
                  <View className="w-2 h-2 bg-white rounded-full" />
                )}
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View className='items-center justify-center py-10'>
            <Text className='font-inter text-sm font-normal text-gray-5'>
              No friends
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Share Links - Bottom Section */}
      <View className='border-t border-gray-2 bg-[#151623] mt-auto'>
        {selectedUsers.size === 0 && (
          <ShareLinks
            referralLink={customLink || ''}
            handleCloseSheet={handleCloseWindow}
            isPost
            isFeed={isFeed}
            handleAddToMyFeed={handleAddToMyFeed}
            postId={id != null ? String(id) : undefined}
            shareId={shareId}
            authorName={me?.nickname || 'User'}
            authorImage={me?.profile_photo || undefined}
            postMediaUrls={postMediaUrls}
            postDescription={postDescription}
            isOwnPost={postAuthorId ? postAuthorId === me?.user_id : false}
            isInPostSection={isInPostSection}
            useNativeScrollView={renderAsModal}
            isComment={isShareComment}
          />
        )}
        {selectedUsers.size > 0 && (
          <View className="px-2 pb-5 pt-2 border-t border-gray-2 bg-[#151623]">
            {isShareComment && (
              <View className="flex-row items-center bg-[#181A2A] h-12 border border-gray-2 px-4 rounded-[64px] mb-3">
                <TextInput
                  value={messageText}
                  onChangeText={setMessageText}
                  placeholder="Write a message..."
                  className="font-inter text-sm flex-1 text-lm-primary"
                  placeholderTextColor="rgba(255, 255, 255, 0.3)"
                />
              </View>
            )}
            <TouchableOpacity
              onPress={isShareComment && !messageText.trim() ? undefined : handleSendMessage}
              className={`bg-red-7 py-3 rounded-[44px] items-center shadow-lg ${isShareComment && !messageText.trim() ? 'opacity-50' : ''}`}
              disabled={isShareComment && !messageText.trim()}
            >
              <Text className="text-white font-bold text-base">
                Send to {selectedUsers.size} {selectedUsers.size === 1 ? 'person' : 'people'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );

  if (renderAsModal) {
    return (
      <View className='flex-1 bg-[#151623]'>
        {/* Modal Header */}
        <View className='flex-row items-center justify-between px-4 py-4 border-b border-gray-2'>
          <TouchableOpacity onPress={onCloseModal} className='p-2'>
            <Text className='text-lm-primary text-lg'>✕</Text>
          </TouchableOpacity>
          <Text className='text-lg font-semibold text-lm-primary'>{title}</Text>
          <View className='w-10' />
        </View>
        <View className='flex-1 px-4 pt-4'>
          {renderSheetContent()}
        </View>
      </View>
    );
  }

  return (
    <ActionSheetScroll
      ref={sheetRef}
      height={sheetHeight}
      btnClose
      title={title}
      bg='rgba(21, 22, 35, 1)'
      // Disable bottom sheet content panning so internal lists/scrollviews
      // (including the horizontal share links) get full control of gestures.
      enableContentPanningGesture={false}
      onSheetClose={() => {
        setSearchText('');
        setIsFocus(false);
        setMessageText('');
      }}>
      {renderSheetContent()}
    </ActionSheetScroll>
  );
}

const UserSearch = ({
  users,
  searchText,
  handleSendMessage
}: UserSearchProps) => {
  const deferredSearchText = useDeferredValue(searchText);

  const filteredUsers = useMemo(() => {
    if (!users) {
      return [];
    }

    return users.filter(user =>
      user.nickname.toLowerCase().includes(deferredSearchText.toLowerCase())
    );
  }, [deferredSearchText, users]);

  return (
    deferredSearchText &&
    Array.isArray(filteredUsers) &&
    filteredUsers.length > 0 && (
      <View className='absolute top-12 left-0 h-auto max-h-[490px] overflow-hidden w-full'>
        <ScrollView className='bg-blue-10 h-full max-h-[490px] px-4 rounded-lg border border-blue-2'>
          {filteredUsers.map((item, index: number) => (
            <TouchableOpacity
              key={index}
              className={`flex-row items-center py-2 ${index !== filteredUsers.length - 1 && 'border-b border-blue-2'
                }`}
              onPress={() => handleSendMessage(item, false)}>
              <UserAvatar
                category={'GRAY'}
                className='w-10 h-10'
                source={{ uri: item.profile_photo as string }}
              />
              <Text className='ml-2 font-inter text-sm font-light text-gray-17'>
                {item.nickname}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    )
  );
};

export default SharePostActionSheet;
