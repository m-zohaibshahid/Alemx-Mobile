import React,{useRef,useCallback} from 'react';
import {
  Linking,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
} from 'react-native';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useAppToast } from 'wallet/common/components/AppToast/useAppToast';
import Clipboard from '@react-native-clipboard/clipboard';
import Share from 'react-native-share';
import BottomBtns from 'components/bottom-btns';
import WhatsApp from 'assets/svgs/whatsApp.svg';
import Telegram from 'assets/svgs/telegram.svg';
import Facebook from 'assets/svgs/facebook.svg';
import Instagram from 'assets/svgs/instagram.svg';
import Discord from 'assets/svgs/discord.svg';
import Viber from 'assets/svgs/viber.svg';
import More from 'assets/svgs/more.svg';
import ShareIcon from 'assets/svgs/share.svg';
import PlusIcon from 'assets/svgs/addToStoryIcon.svg';
import LinkIcon from 'assets/svgs/copyLinkIcon.svg';

interface ShareLinksProps {
  referralLink?: string;
  title?: string;
  sheetRef?: React.RefObject<BottomSheetModal> | null;
  handleCloseSheet: () => void;
  isPost?: boolean;
  isFeed?: boolean;
  handleAddToMyFeed?: () => void;
  postId?: string; // ID of the post to repost
  authorName?: string; // Original post author name
  authorImage?: string; // Original post author profile image
  shareId?: string; // ID of the post to repost
}

const ShareLinksStory = ({
  referralLink,
  title,
  handleCloseSheet,
  sheetRef,
  isPost = false,
  isFeed = false,
  handleAddToMyFeed,
  shareId,
  authorName,
  authorImage,
  postId,
}: ShareLinksProps) => {
const menuSheetRef = useRef<BottomSheetModal>(null);
  const { showSuccess, showError } = useAppToast();

  function handleCopy() {
    if (!referralLink) {
        sheetRef?.current?.close();
      showError('Link is missing!');
      return;
    }
    Clipboard.setString(referralLink);
    showSuccess('Link copied to clipboard');
    handleCloseSheet();
  }

  function openLink(url: string) {
    if (!referralLink) {
        sheetRef?.current?.close();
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
    if (!referralLink) {
        sheetRef?.current?.close();
      showError('Could not share link. Link is missing!');
      return;
    }
    try {
      const shareOptions = {
        title: 'Share profile',
        url: referralLink,
      };
      await Share.open(shareOptions);
    } catch (error) {
      console.log('Error sharing:', error);
    }
  }

  function renderButtons() {
    const mainActions = [
      {
        name: 'Add to story',
        icon: <PlusIcon width={26} height={26} color="white" />,
        bgColor: 'bg-[#3A3B4A]',
        onPress: handleAddToMyFeed || (() => {}),
      },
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
        icon: <Telegram width={35} height={35} />,
        bgColor: 'bg-[#0088CC]',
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
        {mainActions.map((action, index) => (
          <TouchableOpacity
            key={index}
            className="flex flex-col items-center"
            style={{ marginRight: index === mainActions.length - 1 ? 0 : 16 }}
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

  return (
    <View className="flex-1" style={{ flexGrow: 1 }}>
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
        contentContainerStyle={{ paddingRight: 20, paddingLeft: 4, paddingVertical: 10 }}
        style={{ flexGrow: 0, maxHeight: 120 }}
      >
        {renderButtons()}
      </ScrollView>
       <BottomBtns menuSheetRef={menuSheetRef as any} />
    
    </View>
  );
};

export default ShareLinksStory;
