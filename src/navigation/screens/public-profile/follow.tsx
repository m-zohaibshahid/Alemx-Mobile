import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import UserFollow from 'assets/svgs/user-follow.svg';
import useUser from 'store/user';
import useFollow from 'services/user/use-follow';
import useUnfollow from 'services/user/use-unfollow';
import useProfileById from 'services/user/use-profile-by-id';
import useMyFollowings from 'services/user/use-my-followings';
import useCancelFollowRequest from 'services/user/cancel-follow-request';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import SmallLoadingModal from 'components/modals/SmallLoading';
import { IS_IOS } from 'lib/constants/platform';

interface Props {
  userId: string;
  username: string;
  isFollowing: boolean;
  isMessageNotAllowed: boolean;
  isPrivate?: boolean;
}

interface ApiError extends Error {
  response?: {
    data?: {
      error?: string;
    };
  };
}

function PublicProfileFollowButton({
  userId,
  isFollowing,
  username,
  isMessageNotAllowed,
  isPrivate = false
}: Props) {
  const { showError } = useAppToast();
  const setUser = useUser(state => state.setUser);

  const { mutate: follow, isPending: followPending } = useFollow();
  const { mutate: unfollow, isPending: unfollowPending } = useUnfollow();
  const { mutate: cancelFollowRequest, isPending: cancelPending } = useCancelFollowRequest();

  const { refetch: refetchFollowings } = useMyFollowings();
  const { data: publicProfile, refetch: refetchPublicProfile } = useProfileById({
    id: userId
  });

  // Normalized flags from API response (backend truth)
  const isFollowingFromApi = publicProfile?.is_following ?? false;
  const hasFollowRequestSent = publicProfile?.has_follow_request_sent ?? false;
  const isPrivateProfile = publicProfile?.is_private ?? isPrivate;

  // Final "isFollowing" we will use for UI / actions
  const isFollowingFinal = isFollowingFromApi || isFollowing;

  function handlePress() {
    // 1) If already following -> Unfollow
    if (isFollowingFinal) {
      unfollow(userId, {
        onSuccess: async () => {
          // Hooks already refresh my profile; just refetch public profile + followings
          refetchPublicProfile();
          refetchFollowings();
        },
        onError: (error: ApiError) => {
          const errorMessage =
            error.response?.data?.error || 'An unknown error occurred.';
          showError(errorMessage);
        }
      });
      return;
    }

    // 2) Private profile + request already sent + not following -> Cancel follow request
    if (isPrivateProfile && hasFollowRequestSent && !isFollowingFinal) {
      cancelFollowRequest(userId, {
        onSuccess: async () => {
          // Cancel request only affects relation; refresh public profile + followings
          refetchPublicProfile();
          refetchFollowings();
        },
        onError: (error: ApiError) => {
          const errorMessage =
            error.response?.data?.error || 'An unknown error occurred.';
          showError(errorMessage);
        }
      });
      return;
    }

    // Default: Follow action
    follow(userId, {
      onSuccess: async () => {
        // Hook already refreshes my profile; here we sync public profile + followings
        refetchPublicProfile();
        refetchFollowings();
      },
      onError: (error: ApiError) => {
        const errorMessage =
          error.response?.data?.error || 'An unknown error occurred.';
        showError(errorMessage);
      }
    });
  }

  // Determine button text from flags
  const getButtonText = () => {
    // 1) If is_following true -> "Unfollow"
    if (isFollowingFinal) return 'Unfollow';

    // 2) If private AND no request sent yet -> "Follow"
    if (isPrivateProfile && !hasFollowRequestSent) return 'Follow';

    // 3) If private AND request sent AND not following -> "Follow requested"
    if (isPrivateProfile && hasFollowRequestSent && !isFollowingFinal)
      return 'Follow requested';

    // 4) Default for public profile (not following) -> "Follow"
    return 'Follow';
  };

  // Determine if button should be disabled
  const isButtonDisabled = () => {
    // Only disable while a network action is in progress
    return false;
  };

  const buttonText = getButtonText();
  const shouldShowUnfollowStyle = isFollowingFinal;
  const shouldShowFollowRequestedStyle =
    isPrivateProfile && hasFollowRequestSent && !isFollowingFinal;
  const isDisabled = isButtonDisabled();
  const isLoading = followPending || unfollowPending || cancelPending;

  return (
    <>
      {isLoading && (
        <View className="absolute inset-0 justify-center items-center z-10">
          <SmallLoadingModal
            size="large"
            color="#FFFFFF"
            inline
            marginRight={66}
          />
        </View>
      )}
      <TouchableOpacity
        className={`${shouldShowUnfollowStyle || shouldShowFollowRequestedStyle ? 'bg-gray-800' : 'bg-red-11'}
         rounded-xl flex-row justify-center items-center ${
          shouldShowUnfollowStyle 
            ? IS_IOS 
              ? 'px-9 py-4 pb-4 gap-2' 
              : 'px-6 py-3 pb-3 ml-4 gap-2'
            : shouldShowFollowRequestedStyle 
              ? IS_IOS
                ? 'pr-3 pl-3 pb-4 py-4'
                : 'pr-2 pl-2 pb-4 py-3 ml-4'
              : IS_IOS
                ? 'px-10 py-[14px] pb-[16px] gap-2'
                : 'px-7 py-3 pb-3 gap-2'
          } ${isMessageNotAllowed 
            ? IS_IOS 
              ? 'px-[120px] py-3.5 pt-3.5' 
              : 'px-[96px] py-3 pt-3 ml-4' 
            : ''}`}
        onPress={handlePress}
        disabled={isDisabled || isLoading}
        activeOpacity={isDisabled ? 1 : 0.7}>
        <UserFollow />
        <Text 
          className='font-int-regular text-[13px] font-normal text-lm-primary'
          style={shouldShowFollowRequestedStyle ? { marginLeft: 8 } : undefined}>
          {buttonText}
        </Text>
      </TouchableOpacity>
    </>
  );
}

export default PublicProfileFollowButton;
