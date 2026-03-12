import React, { useRef, useCallback } from 'react';
import {
  Linking,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import RepostBottomSheet from './RepostBottomSheet';
import { useAppToast } from 'wallet/common/components/AppToast/useAppToast';
import Clipboard from '@react-native-clipboard/clipboard';
import Share from 'react-native-share';
import BottomBtns from 'components/bottom-btns';
import WhatsApp from 'assets/svgs/whatsApp.svg';
import Telegram from 'assets/svgs/telegramIcon.svg';
import Facebook from 'assets/svgs/facebook.svg';
import Instagram from 'assets/svgs/instagram.svg';
import Discord from 'assets/svgs/discord.svg';
import Viber from 'assets/svgs/viber.svg';
import More from 'assets/svgs/more.svg';
import ShareIcon from 'assets/svgs/share.svg';
import PlusIcon from 'assets/svgs/addToStoryIcon.svg';
import LinkIcon from 'assets/svgs/copyLinkIcon.svg';
import RepostIcon from 'assets/svgs/repostIcon.svg';

interface ShareLinksProps {
  referralLink?: string;
  title?: string;
  handleCloseSheet: () => void;
  isPost?: boolean;
  isFeed?: boolean;
  handleAddToMyFeed?: () => void;
  postId?: string;
  authorName?: string;
  authorImage?: string;
  shareId?: string;
  postMediaUrls?: string[];
  postDescription?: string;
  isOwnPost?: boolean;
  isInPostSection?: boolean;
  onNativeMore?: (options: any) => void;
  useNativeScrollView?: boolean;
  isComment?: boolean;
}

function ShareLinks({
  referralLink,
  title,
  handleCloseSheet,
  isPost = false,
  isFeed = false,
  handleAddToMyFeed,
  postId,
  shareId,
  authorName,
  authorImage,
  postMediaUrls,
  postDescription,
  isInPostSection = false,
  isOwnPost = false,
  onNativeMore,
  useNativeScrollView = false,
  isComment = false,
}: ShareLinksProps) {
  const menuSheetRef = useRef<BottomSheetModal>(null);
  const repostSheetRef = useRef<BottomSheetModal>(null);
  const navigation = useNavigation<any>();
  const { showSuccess, showError } = useAppToast();

  function handleCopy() {
    if (!referralLink) {
      showError('Link is missing!');
      return;
    }
    Clipboard.setString(referralLink);
    showSuccess('Copied');
    handleCloseSheet();
  }

  const handleRepost = useCallback(async () => {
    try {
      repostSheetRef.current?.present();
    } catch (e) {
      console.warn('Failed to open repost sheet', e);
    }
  }, [navigation]);

  const handleAddToStory = useCallback(() => {
    if (!isPost) {
      // If not a post, use default handler
      if (handleAddToMyFeed) {
        handleAddToMyFeed();
      }
      return;
    }

    // Close the share sheet first
    handleCloseSheet();

    // Prepare post data for story
    const postData = {
      mediaUrls: postMediaUrls && postMediaUrls.length > 0 ? postMediaUrls : [],
      description: postDescription || '',
      postLink: referralLink || ''
    };

    // Navigate to AddStory screen with post data
    // From AddStory, user will go to PreviewStory where they can publish
    // Don't pass step, let AddStory decide based on postData
    navigation.navigate('AddStory', {
      postData: postData
    });
  }, [isPost, postMediaUrls, postDescription, referralLink, handleCloseSheet, navigation, handleAddToMyFeed]);


  function openLink(url: string) {
    if (!referralLink) {
      showError('Referral link is missing!');
      return;
    }
    try {
      Linking.openURL(url);
      Clipboard.setString(referralLink);
    } catch (error) {
      console.error('Error opening link:', error);
      showError('Failed to open link. Please try again.');
    }
  }

  async function shareMoreLink() {
    try {
      const shareOptions = {
        title: 'Share profile',
        url: referralLink,
      };
      if (onNativeMore) {
        onNativeMore(shareOptions);
      } else {
        await Share.open(shareOptions);
      }
    } catch (error) {
      console.log('Error sharing:', error);
    }
  }

  function renderButtons() {
    const showRepost = isInPostSection && !isOwnPost;
    const showAddToStory = isPost || isFeed;

    const mainActions = [
      ...(showAddToStory ? [{
        name: 'Add to story',
        icon: <PlusIcon width={26} height={26} color="white" />,
        bgColor: 'bg-[#3A3B4A]',
        onPress: isComment ?
          () => showSuccess('Coming soon') :
          (handleAddToMyFeed || (isPost ? handleAddToStory : (() => { }))),
      }] : []),
      // Conditionally include Repost button
      ...(showRepost ? [{
        name: 'Repost',
        icon: <RepostIcon width={26} height={26} color="white" />,
        bgColor: 'bg-[#3A3B4A]',
        onPress: handleRepost,
      }] : []),
      {
        name: 'Copy link',
        icon: <LinkIcon width={26} height={26} color="white" />,
        bgColor: 'bg-[#3A3B4A]',
        onPress: handleCopy,
      },
      {
        name: 'Share',
        icon: <ShareIcon width={26} height={26} color="white" />,
        bgColor: 'bg-[#3A3B4A]',
        onPress: shareMoreLink,
      },
      {
        name: 'WhatsApp',
        icon: <WhatsApp />,
        bgColor: 'bg-[#25D366]',
        onPress: () => openLink(`https://wa.me/?text=${encodeURIComponent(referralLink || '')}`),
      },
      {
        name: 'Telegram',
        icon: <Telegram />,

        onPress: () => openLink(`https://t.me/share/url?url=${encodeURIComponent(referralLink || '')}`),
      },
      {
        name: 'Facebook',
        icon: <Facebook />,
        bgColor: 'bg-[#1877F2]',
        onPress: () => openLink(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink || '')}`),
      },
      {
        name: 'Instagram',
        icon: <Instagram />,
        bgColor: 'bg-[#E4405F]',
        onPress: () => openLink(`https://www.instagram.com/direct/new/?text=${encodeURIComponent(referralLink || '')}`),
      },
      {
        name: 'Discord',
        icon: <Discord />,
        bgColor: 'bg-[#5865F2]',
        onPress: () => openLink(`https://discord.com/channels/@me?message=${encodeURIComponent(referralLink || '')}`),
      },
      {
        name: 'Viber',
        icon: <Viber />,
        bgColor: 'bg-[#7360F2]',
        onPress: () => openLink(`https://invite.viber.com/?text=${encodeURIComponent(referralLink || '')}`),
      },
      {
        name: 'More',
        icon: <More width={26} height={26} color="white" />,
        bgColor: 'bg-[#3A3B4A]',
        onPress: shareMoreLink,
      },
    ];

    return (
      <View className="flex-row items-center">
        {mainActions.map((action) => (
          <TouchableOpacity
            key={action.name}
            className="flex flex-col items-center"
            style={{ marginRight: 16 }}
            onPress={action.onPress}
          >
            <View className={`w-[60px] h-[60px] rounded-full ${action.bgColor} items-center justify-center`}>
              {action.icon}
            </View>
            <Text
              className="text-[10px] text-lm-primary text-center mt-2 font-inter font-normal"
              style={{ maxWidth: 70 }}
              numberOfLines={1}
            >
              {action.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  const renderContent = () => renderButtons();

  return (
    <View className="w-full">
      {title && (
        <Text className="text-base font-normal text-lm-primary mb-3">
          {title}
        </Text>
      )}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        bounces={true}
        nestedScrollEnabled={true}
        decelerationRate="fast"
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingLeft: 4, paddingRight: 20, paddingVertical: 10 }}
        style={{ flexGrow: 0 }}
      >
        {renderButtons()}
      </ScrollView>
      <BottomBtns menuSheetRef={menuSheetRef as any} />
      <RepostBottomSheet
        authorName={authorName || 'User'}
        authorImage={authorImage || 'https://placehold.co/60x60'}
        shareId={shareId}
        postLabel={isPost ? 'Post' : isFeed ? 'Feed' : 'Post'}
        ref={repostSheetRef as any}
      />
    </View>
  );
};

export default ShareLinks;
