import React, { forwardRef ,useContext} from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import type { ForwardedRef } from 'react';
import MenuSheet from 'components/bottom-sheets/menu-sheet';
import { showErrorToast } from 'lib/utils/toast';
import { useRepostPost } from 'services/posts/repost-post';
import UserAvatar from 'components/avatar/user';
import useUser from 'store/user';
import { AppToastContext } from 'wallet/common/components/AppToast/context';

interface RepostBottomSheetProps {
  authorName?: string;
  authorImage?: string;
  postLabel?: string;
  shareId?: string;  // ID of the post to repost
}

function RepostBottomSheet(
  { authorName = 'User', authorImage, postLabel = 'Post', shareId }: RepostBottomSheetProps,
  ref: ForwardedRef<any>
) {
  const me = useUser(state => state.user);
  const displayName = me?.nickname || authorName || 'User';
  const displayImage = me?.profile_photo || authorImage;
  const repostPost = useRepostPost();
  const [caption, setCaption] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const { show } = useContext(AppToastContext);

    const handleShare = async () => {
    if (!shareId) {
      showErrorToast('Post ID is required');
      return;
    }

    setIsLoading(true);
    try {
      await repostPost.mutateAsync({ 
        postId: shareId, 
        caption: caption.trim() || undefined 
      });
      // @ts-ignore
      ref?.current?.dismiss?.();
      show({
        message: 'Post reposted successfully',
        type: 'success',
        autoHide: true,
        position: 'center',
        textWeight: 'bold',
        textColor: 'white'
      })
    } catch (error: any) {
      console.error('Repost failed:', error);
      if(error?.response?.data?.error === 'CanRepostYourPost') {
        show({
          message: 'Can\'t repost your own post',
          type: 'error',
          autoHide: true,
          position: 'center',
          textWeight: 'bold',
          textColor: 'white'
        })
        return;
      }
      show({
        message: 'Post reposted failed',
        type: 'error',
        autoHide: true,
        position: 'center',
        textWeight: 'bold',
        textColor: 'white'
      })
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <MenuSheet ref={ref as any} height={320}>
      <View style={{ padding: 20, flex: 1 }}>
        <Text
          style={{
            color: 'white',
            fontSize: 18,
            fontWeight: '600',
            marginBottom: 15,
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          Repost on my page
        </Text>

        <TextInput
          placeholder="Write a message..."
          placeholderTextColor="#777"
          value={caption}
          onChangeText={setCaption}
          multiline
          maxLength={2200}
          style={{
            borderRadius: 10,
            backgroundColor: '#1a1a1a',
            color: 'white',
            marginBottom: 10,
            textAlignVertical: 'top',
            minHeight: 80
          }}
          className='py-3 px-4'
        />

        <View style={{ flexDirection: 'row', marginBottom: 25, alignItems: 'center' }}>
          <UserAvatar
            category="GRAY"
            className="w-11 h-11"
            source={{ uri: displayImage as string }}
          />
          <View style={{ marginLeft: 10 }}>
            <Text className="font-inter text-sm font-normal text-txt-dm-primary">
              {displayName}
            </Text>
            <Text className="font-inter text-xs font-normal text-gray-6 mt-2">
              {postLabel}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleShare}
          disabled={isLoading}
          style={{
            backgroundColor: 'white',
            opacity: isLoading ? 0.7 : 1,
            borderRadius: 12,
            paddingVertical: 14,
            alignItems: 'center'
          }}
        >
          <Text style={{ fontWeight: 'bold', color: 'black', fontSize: 16 }}>
            {isLoading ? 'Sharing...' : 'Share'}
          </Text>
        </TouchableOpacity>
      </View>
    </MenuSheet>
  );
}

export default forwardRef(RepostBottomSheet);
