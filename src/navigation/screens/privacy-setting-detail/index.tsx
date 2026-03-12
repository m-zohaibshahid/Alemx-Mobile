import React, { useState, useMemo, useCallback } from 'react'
import { View, FlatList, TouchableOpacity, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native'
import type { MyProfileStackScreenProps, MyProfileStackParamList } from 'types/navigation'

import ScreenHeader from 'components/screen-header'
import TextPrimary from 'components/typography/text-primary'
import EyeIcon from 'assets/svgs/whiteIcon.svg'
import GroupIcon from 'assets/svgs/group-people-3.svg'
import LockIcon from 'assets/svgs/notAllowedIcon.svg'
import PlusIcon from 'assets/svgs/plus.svg'
import UserIcon from 'assets/svgs/group-people-2.svg'
import XIcon from 'assets/svgs/unBlockIcon.svg'
import { useUnblockUser } from 'services/privacy/user-privacy-setting-block-user'
import {
  useUpdateProfileVisibility,
  useUpdateProfilePrivacy,
  useUpdatePostsDefaultPrivacy,
  useUpdateStoriesDefaultPrivacy,
  useUpdateReelsDefaultPrivacy,
  useUpdateEarningsPrivacy,
  useUpdateDonationsPrivacy,
  useUpdateMessagesPrivacy,
  mapUIToAPIValue,
  usePrivacySettings
} from 'services/privacy/use-privacy-settings'
import useSearchUsers from 'services/user/use-search-users'
import { mapSettingIdToPrivacySection } from 'services/privacy/privacy-setting-block-user'
import StyledFastImage from 'components/styled/fast-image'

type PrivacyOption = 'Everyone' | 'Only followers' | 'Only Selected friends' | 'Nobody'

type PrivacySettingDetailRouteProp = RouteProp<
  MyProfileStackParamList,
  'privacySettingDetail'
>

const PrivacySettingDetail = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'privacySettingDetail'>['navigation']>();
  const { data: privacyData, refetch: refetchPrivacyData, isLoading: isLoadingPrivacyData } = usePrivacySettings();
  const route = useRoute<PrivacySettingDetailRouteProp>()
  const { settingId, settingTitle, currentValue, onValueChange } = route.params


  const [selectedOption, setSelectedOption] = useState<PrivacyOption>(currentValue as PrivacyOption)

  // Fetch blocked users for this specific privacy setting
  const { data: allUsers, isLoading: isLoadingBlockedUsers, refetch: refetchAllUsers } = useSearchUsers('')
  const unblockUserMutation = useUnblockUser();

  // Privacy update mutations
  const updateProfileVisibility = useUpdateProfileVisibility();
  const updateProfilePrivacy = useUpdateProfilePrivacy();
  const updatePostsDefaultPrivacy = useUpdatePostsDefaultPrivacy();
  const updateStoriesDefaultPrivacy = useUpdateStoriesDefaultPrivacy();
  const updateReelsDefaultPrivacy = useUpdateReelsDefaultPrivacy();
  const updateEarningsPrivacy = useUpdateEarningsPrivacy();
  const updateDonationsPrivacy = useUpdateDonationsPrivacy();
  const updateMessagesPrivacy = useUpdateMessagesPrivacy();

  // Memoize privacy options to prevent recreation on every render
  const privacyOptions = useMemo(() => [
    {
      value: 'Everyone' as PrivacyOption,
      label: 'Everyone',
      icon: <EyeIcon width={20} height={20} color="#FFFFFF" />,
    },
    {
      value: 'Only followers' as PrivacyOption,
      label: 'Only followers',
      icon: <GroupIcon width={20} height={20} color="#FFFFFF" />,
    },
    {
      value: 'Only Selected friends' as PrivacyOption,
      label: 'Only Selected friends',
      icon: <UserIcon width={20} height={20} color="#FFFFFF" />,
    },
    {
      value: 'Nobody' as PrivacyOption,
      label: 'Nobody',
      icon: <LockIcon width={20} height={20} color="#FFFFFF" />,
    },
  ], [])

  // Memoize expensive operations
  const allSearchedUsers = useMemo(() => {
    return allUsers?.pages?.map(i => i.data.users).flat() || [];
  }, [allUsers]);

  const blockedUsers = useMemo(() => {
    if (!privacyData?.data?.blocked_users) return [];
    const blockedUsersKey = mapSettingIdToPrivacySection(settingId) as keyof typeof privacyData.data.blocked_users;
    const blockedUsersIds = privacyData.data.blocked_users[blockedUsersKey] as string[] | undefined;
    if (Array.isArray(blockedUsersIds) && blockedUsersIds.length > 0) {
      return allSearchedUsers.filter(user => blockedUsersIds.includes(user.id));
    }
    return [];
  }, [allSearchedUsers, privacyData, settingId]);

  // Create FlatList data structure
  const flatListData = useMemo(() => {
    const data = [];

    // Add privacy options
    privacyOptions.forEach((option, index) => {
      data.push({
        type: 'privacy_option',
        id: `privacy_${option.value}`,
        data: option,
        index
      });
    });

    // Add section header
    data.push({
      type: 'section_header',
      id: 'dont_show_to_header',
      data: { title: "DON'T SHOW TO" }
    });



    // Add blocked users
    if (blockedUsers && blockedUsers.length > 0) {
      blockedUsers.forEach((user, index) => {
        data.push({
          type: 'blocked_user',
          id: `blocked_user_${user.id}`,
          data: user,
          index
        });
      });
    }

        // Add add people button
    data.push({
      type: 'add_people_button',
      id: 'add_people',
      data: null
    });

    return data;
  }, [privacyOptions, blockedUsers]);


  const handleOptionSelect = useCallback(async (option: PrivacyOption) => {
    setSelectedOption(option)

    // Map setting ID to API field and call appropriate API
    const apiValue = mapUIToAPIValue(option)

      try {
        // Determine which API to call based on settingId
        if (settingId === 'profileView') {
          // Use the master switch endpoint for profile visibility
          await updateProfileVisibility.mutateAsync(apiValue)
        } else if (settingId === 'onlineStatus') {
          await updateProfilePrivacy.mutateAsync({ online_status_visibility: apiValue })
        } else if (settingId === 'lastSeen') {
          await updateProfilePrivacy.mutateAsync({ last_seen_visibility: apiValue })
        } else if (settingId === 'birthdate') {
          await updateProfilePrivacy.mutateAsync({ birthdate_visibility: apiValue })
        } else if (settingId === 'starsVisibility') {
          await updateProfilePrivacy.mutateAsync({ stars_visibility: apiValue })
        } else if (settingId === 'followersVisibility') {
          await updateProfilePrivacy.mutateAsync({ followers_visibility: apiValue })
        } else if (settingId === 'balanceVisibility') {
          await updateEarningsPrivacy.mutateAsync({ earnings_balance_visibility: apiValue })
        } else if (settingId === 'lastMonthProfit') {
          await updateEarningsPrivacy.mutateAsync({ earnings_last_month_visibility: apiValue })
        } else if (settingId === 'totalEarnings') {
          await updateEarningsPrivacy.mutateAsync({ earnings_total_visibility: apiValue })
        } else if (settingId === 'donations') {
          await updateDonationsPrivacy.mutateAsync({ donation_access: apiValue })
        } else if (settingId === 'paidMessages') {
          await updateMessagesPrivacy.mutateAsync({ paid_messages_visibility: apiValue })
        } else if (settingId === 'freeMessages') {
          await updateMessagesPrivacy.mutateAsync({ free_messages_visibility: apiValue })
        } else if (settingId === 'postsView') {
          await updatePostsDefaultPrivacy.mutateAsync({ posts_view_privacy_default: apiValue })
        } else if (settingId === 'postsComments') {
          await updatePostsDefaultPrivacy.mutateAsync({ posts_comment_privacy_default: apiValue })
        } else if (settingId === 'postsRepost') {
          await updatePostsDefaultPrivacy.mutateAsync({ posts_repost_privacy_default: apiValue })
        } else if (settingId === 'postsShare') {
          await updatePostsDefaultPrivacy.mutateAsync({ posts_share_privacy_default: apiValue })
        } else if (settingId === 'storiesView') {
          await updateStoriesDefaultPrivacy.mutateAsync({ stories_view_privacy_default: apiValue })
        } else if (settingId === 'storiesReply') {
          await updateStoriesDefaultPrivacy.mutateAsync({ stories_reply_privacy_default: apiValue })
        } else if (settingId === 'storiesRepost') {
          await updateStoriesDefaultPrivacy.mutateAsync({ stories_repost_privacy_default: apiValue })
        } else if (settingId === 'storiesShare') {
          await updateStoriesDefaultPrivacy.mutateAsync({ stories_share_privacy_default: apiValue })
        } else if (settingId === 'reelsView') {
          await updateReelsDefaultPrivacy.mutateAsync({ reels_view_privacy_default: apiValue })
        } else if (settingId === 'reelsComments') {
          await updateReelsDefaultPrivacy.mutateAsync({ reels_comment_privacy_default: apiValue })
        } else if (settingId === 'reelsShare') {
          await updateReelsDefaultPrivacy.mutateAsync({ reels_share_privacy_default: apiValue })
        } else if (settingId === 'freeAudioCalls') {
          await updateMessagesPrivacy.mutateAsync({ free_audio_calls_visibility: apiValue })
        } else if (settingId === 'paidAudioCalls') {
          await updateMessagesPrivacy.mutateAsync({ paid_audio_calls_visibility: apiValue })
        } else if (settingId === 'freeVideoCalls') {
          await updateMessagesPrivacy.mutateAsync({ free_video_calls_visibility: apiValue })
        } else if (settingId === 'paidVideoCalls') {
          await updateMessagesPrivacy.mutateAsync({ paid_video_calls_visibility: apiValue })
        } else if (settingId === 'reelsRepost') {
          await updateReelsDefaultPrivacy.mutateAsync({reels_repost_privacy_default: apiValue })
        }

      // Call the onValueChange callback if provided
      if (onValueChange) {
        onValueChange(option)
      }
    } catch (error) {
      console.error('Error updating privacy setting:', error)
      // Revert the selection on error
      setSelectedOption(currentValue as PrivacyOption)
    }
  }, [settingId, updateProfileVisibility, updateProfilePrivacy, updatePostsDefaultPrivacy, updateStoriesDefaultPrivacy, updateReelsDefaultPrivacy, updateEarningsPrivacy, updateDonationsPrivacy, updateMessagesPrivacy, onValueChange, currentValue]);

  const handleAddPeople = useCallback(() => {
    navigation.navigate('addPeople', {
      settingId,
      settingTitle: 'Add People',
      mode: 'PRIVACY_BLOCKED_USERS_SETTING',
      onUsersSelected: (userIds: string[]) => {
        refetchAllUsers()
      }
    })
  }, [navigation, settingId, refetchAllUsers])

  const handleRemoveUser = useCallback(async (user: any) => {
    try {
      // Use the user_id field (string) from BlockedUser interface instead of id (number)
      const blockedUserId = user.id
      if (!blockedUserId || typeof blockedUserId !== 'string') {
        console.error('Invalid user ID:', user.user_id)
        Alert.alert('Error', 'Invalid user ID. Please try again.')
        return
      }

      await unblockUserMutation.mutateAsync({
        blockedUserId: blockedUserId,
        privacySection: settingId
      })
      refetchPrivacyData()
      Alert.alert('Success', `${user.nickname} has been unblocked.`)
    } catch (error) {
      console.error('Error unblocking user:', error)
      Alert.alert('Error', 'Failed to unblock user. Please try again.')
    }
  }, [unblockUserMutation, settingId, refetchPrivacyData])

  const renderRadioButton = useCallback((isSelected: boolean) => (
    <View
      className={`w-7 h-7 rounded-full border-2 ${
        isSelected
          ? 'border-red-8'
          : 'border-gray-21'
      }`}>
      {isSelected && (
        <View className='w-4 h-4 bg-red-8 rounded-full m-auto' />
      )}
    </View>
  ), [])

  const renderPrivacyOption = useCallback((option: typeof privacyOptions[0]) => (
    <TouchableOpacity
      key={option.value}
      className='flex-row items-center justify-between py-2 mx-4 rounded-xl mb-3'
      onPress={() => handleOptionSelect(option.value)}
      activeOpacity={0.7}
    >
      <View className='flex-row items-center flex-1 '>
        <View className='mr-3'>
          {option.icon}
        </View>
        <View className='flex-1'>
          <TextPrimary className='text-[16px] font-int-regular text-white mb-1'>
            {option.label}
          </TextPrimary>
        </View>
      </View>
      {renderRadioButton(selectedOption === option.value)}
    </TouchableOpacity>
  ), [handleOptionSelect, renderRadioButton, selectedOption])

  // Memoized component for blocked user item
  const BlockedUserItem = React.memo(({ user }: { user: any }) => (
    <View className='flex-row items-center justify-between py-3 px-1 mx-4 rounded-xl mb-2'>
      <View className='flex-row items-center flex-1'>
        <View className='w-8 h-8 rounded-full mr-3 items-center justify-center'>
          {user.profile_photo ? (
            <StyledFastImage
              source={{ uri: user.profile_photo }}
              className='w-8 h-8 rounded-full'
              resizeMode='cover'
            />
          ) : (
            <TextPrimary className='text-white text-sm font-int-regular'>
              {user.nickname?.charAt(0).toUpperCase() || 'U'}
            </TextPrimary>
          )}
        </View>
        <View className='flex-1'>
          <TextPrimary className='text-[16px] font-int-regular text-white'>
            {user.nickname || 'Unknown User'}
          </TextPrimary>
          {user.username && (
            <TextPrimary className='text-[13px] font-inter font-normal text-[#FFFFFF99]'>
              @{user.username}
            </TextPrimary>
          )}
        </View>
      </View>
      <TouchableOpacity
        onPress={() => handleRemoveUser(user)}
        disabled={unblockUserMutation.isPending}
        className='p-2'
      >
        <XIcon width={16} height={16} color="#FFFFFF66" />
      </TouchableOpacity>

      {/* <View className='h-1 w-full bg-gray-400' /> */}
    </View>
  ))

  // FlatList key extractor
  const keyExtractor = useCallback((item: any) => item.id, [])

  // FlatList render item
  const renderFlatListItem = useCallback(({ item }: { item: any }) => {
    switch (item.type) {
      case 'privacy_option':
        return (
          <View className='mb-2'>
            {renderPrivacyOption(item.data)}
          </View>
        )

      case 'section_header':
        return (
          <View className='mt-6 px-4'>
            <TextPrimary className='text-[13px] font-inter font-normal text-gray-22 mb-3 uppercase tracking-wide'>
              {item.data.title}
            </TextPrimary>
          </View>
        )

      case 'blocked_user':
        return <BlockedUserItem user={item.data} />

      case 'empty_state':
        return (
          <View className='mt-2 px-4'>
            <TextPrimary className='text-center text-[#FFFFFF99] text-[14px] font-int-regular'>
              {item.data.message}
            </TextPrimary>
            {item.data.debugInfo && (
              <TextPrimary className='text-center text-[#FFFFFF99] text-[12px] font-int-regular mt-1'>
                Debug: {JSON.stringify(item.data.debugInfo)}
              </TextPrimary>
            )}
          </View>
        )

        case 'add_people_button':
          return (
            <TouchableOpacity
              className='flex-row items-center py-4 px-4 mx-4 rounded-xl'
              onPress={handleAddPeople}
              activeOpacity={0.7}
            >
              <View className='mr-3'>
                <PlusIcon width={20} height={20} color="#FFFFFF" />
              </View>
              <TextPrimary className='text-[16px] font-int-regular text-white'>
                Add people
              </TextPrimary>
            </TouchableOpacity>
          )

      default:
        return null
    }
  }, [renderPrivacyOption, BlockedUserItem, handleAddPeople])

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title={settingTitle}
        textStyles='text-xl font-title-medium ml-[50px]'
        backIcon={true}
        customHandle={() => navigation.goBack()}
      />

      {isLoadingBlockedUsers || isLoadingPrivacyData ? (
        <View className='flex-1 justify-center items-center'>
          <TextPrimary className='text-center text-[#FFFFFF99] text-[14px] font-int-regular'>
            Loading blocked users...
          </TextPrimary>
        </View>
      ) : (
        <FlatList
          data={flatListData}
          renderItem={renderFlatListItem}
          keyExtractor={keyExtractor}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: 16 }}
          getItemLayout={(_, index) => ({
            length: 70,
            offset: 70 * index,
            index,
          })}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          updateCellsBatchingPeriod={50}
          initialNumToRender={10}
          windowSize={10}
        />
      )}
    </SafeAreaView>
  )
}

export default PrivacySettingDetail
