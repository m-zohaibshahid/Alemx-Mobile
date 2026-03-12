import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { BottomSheetModal} from '@gorhom/bottom-sheet';
import { FlashList } from '@shopify/flash-list';
import Clipboard from '@react-native-clipboard/clipboard';
import Share from 'react-native-share';
import SearchReels from 'components/search-reels';
import SearchMessageReels from 'components/search-message-reels';
import UserAvatar from 'components/avatar/user';
import useSearchUsers from 'services/user/use-search-users';
import useSavedSearchResults from 'services/user/use-saved-search';
import { countShareReel } from 'services/reels/count-share-reel';
import { SAVED_SEARCH_USERS_LIMIT } from 'lib/constants/pagination';
import { useDownloadToDeviceWithProgress } from 'hooks/useDownloadToDeviceWithProgress';
import useUser from 'store/user';
import type { SearchedUserType } from 'types/services/user';
import PersonIcon from 'assets/svgs/person.svg';
import AddCircleIcon from 'assets/svgs/add-circle.svg';
import ClipIcon from 'assets/svgs/clip-reels.svg';
import DownloadIcon from 'assets/svgs/download.svg';
import ShareIcon from 'assets/svgs/share.svg';
import SuccessIcon from 'assets/svgs/success-reels.svg';
import WhatsApp from 'assets/svgs/whatsApp.svg';
import Facebook from 'assets/svgs/facebook.svg';
import Instagram from 'assets/svgs/instagram.svg';
import Discord from 'assets/svgs/discord.svg';
import Viber from 'assets/svgs/viber.svg';
import {
  fetchShareReelLink,
} from 'services/reels/fetch-share-link';
import { ReelsData } from 'types/services/reels';
import ActionSheetScroll from 'components/bottom-sheets/action-sheet-scroll';
import DownloadProgressModal from 'components/modals/download-progress';
import { useAppToast } from 'wallet/common/components/AppToast/useAppToast';

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

interface ShareReelsProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  isOpen: boolean;
  photoLink: string;
  reelId: string;
  toggleShareReel: (value: string) => void;
  reel: any;
  handleFetchShareLinkToStory: (reel: ReelsData) => void;
}

function ShareReels({
  sheetRef,
  isOpen,
  photoLink,
  reelId,
  toggleShareReel,
  reel,
  handleFetchShareLinkToStory
}: ShareReelsProps) {
  const [searchValue, setSearchValue] = useState('');
  const { data: searchedUsersData, isLoading: usersLoading } =
    useSearchUsers({ searchText: searchValue });
  const { data: savedUsersData, isLoading: savedUsersLoading } =
    useSavedSearchResults(isOpen);
  const [isCopy, setIsCopy] = useState(false);
  const { showSuccess, showError } = useAppToast();
  const me = useUser(state => state.user);
  const { 
    download: downloadWithProgress, 
    isDownloading, 
    progress, 
    currentFileName, 
    thumbnailUrl: hookThumbnailUrl, 
    cancelDownload 
  } = useDownloadToDeviceWithProgress();

  const links = [
    {
      icon: <AddCircleIcon />,
      title: 'Add to story',
      onPress: () => {
        handleCloseMenuSheet();
        handleFetchShareLinkToStory(reel);
      },
      bg: true
    },
    {
      icon: isCopy ? <SuccessIcon /> : <ClipIcon />,
      title: 'Copy link',
      onPress: () => handleCopy(),
      bg: true
    },
    {
      icon: <DownloadIcon color='white' width={30} height={30} />,
      title: 'Download',
      onPress: () => saveMediaToGallery(photoLink),
      bg: true
    },
    {
      icon: <ShareIcon />,
      title: 'Share',
      onPress: () => shareMoreLink(),
      bg: true
    },
    {
      icon: <WhatsApp width={55} height={55} />,
      title: 'WhatsApp',
      onPress: () =>
        openLink(`https://wa.me/?text=${encodeURIComponent(shareLink || '')}`),
      bg: false
    },
    {
      icon: <Facebook width={55} height={55} />,
      title: 'Facebook',
      onPress: () =>
        openLink(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
            shareLink || ''
          )}`
        ),
      bg: false
    },
    {
      icon: <Instagram width={55} height={55} />,
      title: 'Instagram',
      onPress: () =>
        openLink(
          `https://www.instagram.com/direct/new/?text=${encodeURIComponent(
            shareLink || ''
          )}`
        ),
      bg: false
    },
    {
      icon: <Discord width={55} height={55} />,
      title: 'Discord',
      onPress: () =>
        openLink(
          `https://discord.com/channels/@me?message=${encodeURIComponent(
            shareLink || ''
          )}`
        ),
      bg: false
    },
    {
      icon: <Viber width={55} height={55} />,
      title: 'Viber',
      onPress: () =>
        openLink(
          `https://invite.viber.com/?text=${encodeURIComponent(
            shareLink || ''
          )}`
        ),
      bg: false
    }
  ];

  const users = useMemo(() => {
    if (!isOpen) {
      return [];
    }
    if (!!searchValue) {
      return searchedUsersData?.pages?.map(i => i.data.users).flat() || [];
    } else {
      return savedUsersData?.data.users.slice(0, SAVED_SEARCH_USERS_LIMIT) || [];
    }
  }, [searchedUsersData, savedUsersData, searchValue, isOpen]);

  const [activeUser, setActiveUser] = useState<SearchedUserType | null>(null);
  const [message, setMessage] = useState('');
  const [shareLink, setShareLink] = useState<string | null>(null);

  async function saveMediaToGallery(url: string) {
    try {
      if (!url) {
        showError('Invalid reel URL');
        return;
      }

      const urlParts = url.split('/');
      const rawFileName = urlParts[urlParts.length - 1] || 'reel';
      const fileName = rawFileName.split('?')[0];
      const extension = fileName.split('.').pop()?.toLowerCase() || '';
      const videoExtensions = ['mov', 'mp4', 'avi', 'mkv', 'flv', 'm4v', 'webm'];
      const photoExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'heif'];
      const isVideo = videoExtensions.includes(extension);
      const finalExtension = isVideo ? 'mp4' : (photoExtensions.includes(extension) ? extension : 'mp4');
      const finalFileName = `reel_${reelId}.${finalExtension}`;

      await downloadWithProgress({
        url,
        fileName: finalFileName,
        thumbnailUrl: reel?.reel_images?.[0]?.images?.image_url,
        showToast: true, // built‑in toast on success / error
      });

      handleCloseMenuSheet();
    } catch (error) {
      console.error('Error in saveMediaToGallery:', error);
      showError('Failed to save reel');
    }
  }

  function handleSearch(value: string) {
    setSearchValue(value);
  }

  function openLink(url: string) {
    if (!shareLink) {
      showError('Referral link is missing!');
      return;
    }

    try {
      Linking.openURL(url);
      Clipboard.setString(shareLink);
    } catch (error) {
      console.error('Error opening link:', error);
      showError('Failed to open link. Please try again.');
    }
  }

  function renderButton() {
    return (
      <View className='flex-row'>
        {links.map((item, index) => (
          <View key={index} className='flex-col items-center mx-3'>
            <TouchableOpacity
              className={`rounded-full max-w-[60px] max-h-[60px] w-[60px] h-[60px] items-center justify-center ${item.bg && 'bg-gray-2 p-[18px]'
                }`}
              onPress={item.onPress}>
              {item.icon}
            </TouchableOpacity>
            <Text className='font-sans font-medium text-sm text-lm-primary mt-2'>
              {item.title}
            </Text>
          </View>
        ))}
      </View>
    );
  }

  function handleCopy() {
    if (shareLink) {
      Clipboard.setString(shareLink);
      setIsCopy(true);
      setTimeout(() => setIsCopy(false), 2000);
    }
  }

  async function shareMoreLink() {
    try {
      const shareOptions = {
        title: 'Share profile',
        url: shareLink || ''
      };
      await Share.open(shareOptions);
    } catch (error) {
      console.log('Error sharing:', error);
    }
  }

  const handleCloseMenuSheet = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, [sheetRef]);

  async function handleSendMessage(user: SearchedUserType, save: boolean) {
    try {
      handleCloseMenuSheet();
      await countShareReel(reelId);
      toggleShareReel && toggleShareReel(reelId);
      showSuccess(`You've successfully shared the reel`);
      setMessage('');
      setActiveUser(null);
    } catch (e: any) {
      console.error('Error sharing reel: ' + (e?.message || e));
    }
  }

  async function handleFetchShareLink() {
    try {
      const res = await fetchShareReelLink(reelId);

      if (res) {
        setShareLink(res.data.url);
      }
    } catch (e) {
      console.log('Error fetch share link: ' + e);
    }
  }

  useEffect(() => {
    if (isOpen) {
      handleFetchShareLink();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isCopy) {
      setIsCopy(false);
    }
  }, [reelId]);

  return (
    <>
      <ActionSheetScroll
        height={sheetHeight}
        ref={sheetRef}
        btnClose
        title='Share'
        bg='rgba(21, 22, 35, 1)'
        // Disable bottom sheet content panning so internal lists/scrollviews
        // (including the horizontal share links) get full control of gestures.
        enableContentPanningGesture={false}
      >
        <View className='w-full mt-[18px] flex-col justify-between flex-1'>
          <View className='flex-1'>
            <SearchReels placeholder='Search people' value={searchValue} handleChange={handleSearch} />
            <View className='flex-1 mt-4'>
              <FlashList
                data={users}
                estimatedItemSize={200}
                keyExtractor={item => item.id.toString()}
                ListHeaderComponent={
                  <View>
                    {users && users.length === 0 && (
                      <View className='flex-col justify-center items-center mt-[42px] px-[40px]'>
                        <PersonIcon />
                        <Text className='font-sans font-normal text-sm text-gray-20 mt-3'>
                          No contacts yet
                        </Text>
                        <Text className='font-sans font-normal text-sm text-gray-20 text-center mt-3'>
                          Your contacts will appear here. Find and add new people
                          to stay in touch!
                        </Text>
                      </View>
                    )}
                  </View>
                }
                showsVerticalScrollIndicator={false}
                extraData={activeUser}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    className='flex-row items-center justify-between my-[9px]'
                    onPress={() =>
                      setActiveUser(activeUser === item ? null : item)
                    }>
                    <View className='flex-row items-center'>
                      <UserAvatar
                        category={'GRAY'}
                        className='w-10 h-10'
                        source={{ uri: item?.profile_photo as string }}
                      />
                      <Text className='font-sans font-normal text-base text-lm-primary ml-4'>
                        {item?.nickname}
                      </Text>
                    </View>
                    <View
                      className={`w-[26px] h-[26px] rounded-full p-[6px] border ${activeUser?.id === item.id
                        ? 'border-red-8'
                        : 'border-gray-21'
                        }`}>
                      {activeUser?.id === item.id && (
                        <View className='w-full h-full bg-red-8 rounded-full' />
                      )}
                    </View>
                  </TouchableOpacity>
                )}
                onEndReachedThreshold={0.5}
              />
            </View>
          </View>
          {activeUser ? (
            <View className='mx-[-20px] px-4 mb-2 border-t border-gray-2 pt-4'>
              <SearchMessageReels
                value={message}
                handleChange={setMessage}
                handleSendMessage={() => handleSendMessage(activeUser, true)}
              />
              {!message && (
                <TouchableOpacity
                  className='bg-red-8 rounded-2xl justify-center items-center h-[42px] mt-3'
                  onPress={() => handleSendMessage(activeUser, true)}>
                  <Text className='font-inter text-sm font-semibold text-lm-primary'>
                    Send
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View className='mx-[-20px] px-2 mb-2 border-t border-gray-2 pt-4'>
              <ScrollView
                horizontal
                nestedScrollEnabled
                showsHorizontalScrollIndicator={false}
                scrollEventThrottle={16}
                decelerationRate="fast"
                contentContainerStyle={{ paddingHorizontal: 8, alignItems: 'center' }}
              >
                {renderButton()}
              </ScrollView>
            </View>
          )}
        </View>
      </ActionSheetScroll>
      <DownloadProgressModal 
        visible={isDownloading}
        progress={progress}
        fileName={currentFileName}
        thumbnailUrl={hookThumbnailUrl}
        onCancel={cancelDownload}
      />
    </>
  );
}

export default ShareReels;
