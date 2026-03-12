import React, { useState, useEffect, useCallback } from 'react'
import { View, TouchableOpacity, ActivityIndicator, Text, FlatList } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation, useFocusEffect } from '@react-navigation/native'
import type { MyProfileStackScreenProps } from 'types/navigation'
import TextPrimary from 'components/typography/text-primary'
import ArrowRightIcon from 'assets/svgs/arrow-right.svg'
import { usePrivacySettings, mapAPIToUIValue } from 'services/privacy/use-privacy-settings'
import ScreenHeader from 'components/screen-header'

interface PrivacySetting {
  id: string
  title: string
  subtitle: string
  onPress: () => void
}

interface PrivacySection {
  title: string
  settings: PrivacySetting[]
}

type FlatListItem =
  | { type: 'section'; title: string }
  | { type: 'setting'; setting: PrivacySetting; isFirst: boolean; isLast: boolean; sectionIndex: number }

const MyPrivacySettings = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'myPrivacySettings'>['navigation']>()

  // API hooks
  const { data: privacyData, isLoading: isLoadingPrivacyData, refetch: refetchPrivacyData } = usePrivacySettings()

  // Local state for privacy settings with default values
  const [privacySettings, setPrivacySettings] = useState({
    // Profile settings
    profileView: 'Everyone',
    onlineStatus: 'Everyone',
    lastSeen: 'Everyone',
    birthdate: 'Everyone',
    starsVisibility: 'Everyone',
    followersVisibility: 'Everyone',
    selectedFriends: 6,

    // Earnings settings
    balanceVisibility: 'Everyone',
    lastMonthProfit: 'Everyone',
    totalEarnings: 'Everyone',
    donations: 'Everyone',

    // Communication settings
    paidMessages: 'Everyone',
    freeMessages: 'Only Selected friends',
    paidAudioCalls: 'Everyone',
    freeAudioCalls: 'Only Selected friends',
    paidVideoCalls: 'Everyone',
    freeVideoCalls: 'Only Selected friends',

    // Posts settings
    postsView: 'Everyone',
    postsComments: 'Everyone',
    postsRepost: 'Everyone',
    postsShare: 'Everyone',

    // Stories settings
    storiesView: 'Everyone',
    storiesReply: 'Everyone',
    storiesRepost: 'Everyone',
    storiesShare: 'Everyone',

    // Reels settings
    reelsView: 'Everyone',
    reelsComments: 'Everyone',
    reelsRepost: 'Everyone',
    reelsShare: 'Everyone',
  })

  // Refetch data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      refetchPrivacyData();
    }, [refetchPrivacyData])
  );

  // Update local state when API data is available
  useEffect(() => {
    if (privacyData?.data) {
      const apiData = privacyData.data;
      setPrivacySettings({
        // Profile settings - map from API values to UI values
        profileView: mapAPIToUIValue(apiData.profile_visibility),
        onlineStatus: mapAPIToUIValue(apiData.online_status_visibility),
        lastSeen: mapAPIToUIValue(apiData.last_seen_visibility),
        birthdate: mapAPIToUIValue(apiData.birthdate_visibility),
        starsVisibility: mapAPIToUIValue(apiData.stars_visibility),
        followersVisibility: mapAPIToUIValue(apiData.followers_visibility),
        selectedFriends: apiData.selected_friends.length,

        // Earnings settings - map from API values to UI values
        balanceVisibility: mapAPIToUIValue(apiData.earnings_balance_visibility),
        lastMonthProfit: mapAPIToUIValue(apiData.earnings_last_month_visibility),
        totalEarnings: mapAPIToUIValue(apiData.earnings_total_visibility),
        donations: mapAPIToUIValue(apiData.donation_access),

        // Communication settings - map from API values to UI values
        paidMessages: mapAPIToUIValue(apiData.paid_messages_visibility),
        freeMessages: mapAPIToUIValue(apiData.free_messages_visibility),
        paidAudioCalls: mapAPIToUIValue(apiData.paid_audio_calls_visibility), // Using general messages for audio calls
        freeAudioCalls: mapAPIToUIValue(apiData.free_audio_calls_visibility),
        paidVideoCalls: mapAPIToUIValue(apiData.paid_video_calls_visibility), // Using general messages for video calls
        freeVideoCalls: mapAPIToUIValue(apiData.free_video_calls_visibility),

        // Posts settings - map from API values to UI values
        postsView: mapAPIToUIValue(apiData.posts_view_privacy_default),
        postsComments: mapAPIToUIValue(apiData.posts_comment_privacy_default),
        postsRepost: mapAPIToUIValue(apiData.posts_repost_privacy_default),
        postsShare: mapAPIToUIValue(apiData.posts_share_privacy_default),

        // Stories settings - map from API values to UI values
        storiesView: mapAPIToUIValue(apiData.stories_view_privacy_default),
        storiesReply: mapAPIToUIValue(apiData.stories_reply_privacy_default),
        storiesRepost: mapAPIToUIValue(apiData.stories_repost_privacy_default),
        storiesShare: mapAPIToUIValue(apiData.stories_share_privacy_default), // Using view privacy for share

        // Reels settings - map from API values to UI values
        reelsView: mapAPIToUIValue(apiData.reels_view_privacy_default),
        reelsComments: mapAPIToUIValue(apiData.reels_comment_privacy_default),
        reelsRepost: mapAPIToUIValue(apiData.reels_repost_privacy_default),
        reelsShare: mapAPIToUIValue(apiData.reels_share_privacy_default)

      })
    }
  }, [privacyData])

  const handleSettingPress = (settingId: string) => {
    const setting = privacySections
      .flatMap(section => section.settings)
      .find(s => s.id === settingId);
    if (setting) {
      // Handle selectedFriends differently - navigate to addPeople screen
      if (settingId === 'selectedFriends') {
        navigation.navigate('addSelectedFriends');
      } else if (settingId === 'postsView' || settingId === 'postsComments' || settingId === 'postsRepost' || settingId === 'postsShare') {
        // Navigate to PrivacySettingDetail directly for posts settings
        navigation.navigate('privacySettingDetail', {
          settingId: settingId,
          settingTitle: setting.title,
          currentValue: setting.subtitle,
          onValueChange: (newValue: string) => {
            refetchPrivacyData()
          }
        });
      } else {
        // Navigate to specific setting detail screen for other settings
        navigation.navigate('privacySettingDetail', {
          settingId: settingId,
          settingTitle: setting.title,
          currentValue: setting.subtitle,
          onValueChange: (newValue: string) => {
            // Refetch privacy data to update the UI
            refetchPrivacyData()
          }
        })
      }
    }
  }

  // Render section header
  const renderSectionHeader = (title: string) => (
    <View className='bg-blue-18 px-4 py-2 mb-2 mt-2'>
      <TextPrimary className='text-sm font-inter-regular font-normal  text-gray-22 uppercase'>
        {title}
      </TextPrimary>
    </View>
  )

  // Render setting item with proper border styling
  const renderSettingItem = (item: { setting: PrivacySetting; isFirst: boolean; isLast: boolean }) => {
    const { setting, isFirst, isLast } = item

    return (
      <TouchableOpacity
        className={`flex-row items-center justify-between bg-dark-blue-3 py-4 px-4 mx-4 ${
          isFirst && isLast
            ? 'rounded-xl' // Single item in section
            : isFirst
            ? 'rounded-t-xl' // First item
            : isLast
            ? 'rounded-b-xl' // Last item
            : '' // Middle item
        }`}
        onPress={setting.onPress}
        activeOpacity={0.7}
      >
        <View className='flex-1'>
          <Text className='text-base font-int-regular font-normal text-white'>
            {setting.title}
          </Text>
          <Text className='text-sm font-inter-regular  text-gray-20'>
            {setting.subtitle}
          </Text>
        </View>
        <ArrowRightIcon width={20} height={20} color='#FFFFFF66' />
      </TouchableOpacity>
    )
  }

  // Main render item function
  const renderItem = ({ item }: { item: FlatListItem }) => {
    if (item.type === 'section') {
      return renderSectionHeader(item.title)
    } else {
      return renderSettingItem(item)
    }
  }

  // Custom separator component that shows between sections only
  const renderSeparator = ({ leadingItem, trailingItem }: { leadingItem?: FlatListItem; trailingItem?: FlatListItem }) => {
    // Show separator if we're at the end of a section (last setting) and there's no trailing item
    // This ensures the last section also gets a separator
    if (leadingItem?.type === 'setting' &&  !leadingItem?.isLast) {
      return <View className='h-[1px] bg-[#3a3c4a] mx-4' />
    }

  return null;
  }

  const privacySections: PrivacySection[] = [
    {
      title: 'PROFILE',
      settings: [
        {
          id: 'profileView',
          title: 'Who can view my profile',
          subtitle: privacySettings.profileView,
          onPress: () => handleSettingPress('profileView')
        },
        {
          id: 'onlineStatus',
          title: 'Who can see if I am online',
          subtitle: privacySettings.onlineStatus,
          onPress: () => handleSettingPress('onlineStatus')
        },
        {
          id: 'lastSeen',
          title: 'Who can see when I was online',
          subtitle: privacySettings.lastSeen,
          onPress: () => handleSettingPress('lastSeen')
        },
        {
          id: 'birthdate',
          title: 'Who can view my date of birth',
          subtitle: privacySettings.birthdate,
          onPress: () => handleSettingPress('birthdate')
        },
        {
          id: 'starsVisibility',
          title: 'Who can see my stars',
          subtitle: privacySettings.starsVisibility,
          onPress: () => handleSettingPress('starsVisibility')
        },
        {
          id: 'followersVisibility',
          title: 'Who can view my followers',
          subtitle: privacySettings.followersVisibility,
          onPress: () => handleSettingPress('followersVisibility')
        },
        {
          id: 'selectedFriends',
          title: 'Selected friends',
          subtitle: `${privacySettings.selectedFriends} people`,
          onPress: () => handleSettingPress('selectedFriends')
        }

      ]
    },
    {
      title: 'ALEMX EARNINGS',
      settings: [
        {
          id: 'balanceVisibility',
          title: 'Who can view my balance',
          subtitle: privacySettings.balanceVisibility,
          onPress: () => handleSettingPress('balanceVisibility')
        },
        {
          id: 'lastMonthProfit',
          title: 'Who can view my last month profit',
          subtitle: privacySettings.lastMonthProfit,
          onPress: () => handleSettingPress('lastMonthProfit')
        },
        {
          id: 'totalEarnings',
          title: 'Who can view my total earnings',
          subtitle: privacySettings.totalEarnings,
          onPress: () => handleSettingPress('totalEarnings')
        },
        {
          id: 'donations',
          title: 'Who can donate me',
          subtitle: privacySettings.donations,
          onPress: () => handleSettingPress('donations')
        }
      ]
    },
    {
      title: 'COMMUNICATION',
      settings: [
        {
          id: 'paidMessages',
          title: 'Who can send me paid messages',
          subtitle: privacySettings.paidMessages,
          onPress: () => handleSettingPress('paidMessages')
        },
        {
          id: 'freeMessages',
          title: 'Who can message me for free',
          subtitle: privacySettings.freeMessages,
          onPress: () => handleSettingPress('freeMessages')
        },
        {
          id: 'paidAudioCalls',
          title: 'Who can make paid audio calls',
          subtitle: privacySettings.paidAudioCalls,
          onPress: () => handleSettingPress('paidAudioCalls')
        },
        {
          id: 'freeAudioCalls',
          title: 'Who can make free audio calls',
          subtitle: privacySettings.freeAudioCalls,
          onPress: () => handleSettingPress('freeAudioCalls')
        },
        {
          id: 'paidVideoCalls',
          title: 'Who can make paid video calls',
          subtitle: privacySettings.paidVideoCalls,
          onPress: () => handleSettingPress('paidVideoCalls')
        },
        {
          id: 'freeVideoCalls',
          title: 'Who can make free video calls',
          subtitle: privacySettings.freeVideoCalls,
          onPress: () => handleSettingPress('freeVideoCalls')
        }
      ]
    },
    {
      title: 'POSTS',
      settings: [
        {
          id: 'postsView',
          title: 'Who can view my posts',
          subtitle: privacySettings.postsView,
          onPress: () => handleSettingPress('postsView')
        },
        {
          id: 'postsComments',
          title: 'Who can comment on my posts',
          subtitle: privacySettings.postsComments,
          onPress: () => handleSettingPress('postsComments')
        },
        {
          id: 'postsRepost',
          title: 'Who can repost my posts',
          subtitle: privacySettings.postsRepost,
          onPress: () => handleSettingPress('postsRepost')
        },
        {
          id: 'postsShare',
          title: 'Who can share my posts',
          subtitle: privacySettings.postsShare,
          onPress: () => handleSettingPress('postsShare')
        }
      ]
    },
    {
      title: 'STORIES',
      settings: [
        {
          id: 'storiesView',
          title: 'Who can view my stories',
          subtitle: privacySettings.storiesView,
          onPress: () => handleSettingPress('storiesView')
        },
        {
          id: 'storiesReply',
          title: 'Who can reply to my stories',
          subtitle: privacySettings.storiesReply,
          onPress: () => handleSettingPress('storiesReply')
        },
        {
          id: 'storiesRepost',
          title: 'Who can repost my stories',
          subtitle: privacySettings.storiesRepost,
          onPress: () => handleSettingPress('storiesRepost')
        },
        {
          id: 'storiesShare',
          title: 'Who can share my stories',
          subtitle: privacySettings.storiesShare,
          onPress: () => handleSettingPress('storiesShare')
        }
      ]
    },
    {
      title: 'REELS',
      settings: [
        {
          id: 'reelsView',
          title: 'Who can view my reels',
          subtitle: privacySettings.reelsView,
          onPress: () => handleSettingPress('reelsView')
        },
        {
          id: 'reelsComments',
          title: 'Who can comment on my reels',
          subtitle: privacySettings.reelsComments,
          onPress: () => handleSettingPress('reelsComments')
        },
        {
          id: 'reelsRepost',
          title: 'Who can repost my reels',
          subtitle: privacySettings.reelsRepost,
          onPress: () => handleSettingPress('reelsRepost')
        },
        {
          id: 'reelsShare',
          title: 'Who can share my reels',
          subtitle: privacySettings.reelsShare,
          onPress: () => handleSettingPress('reelsShare')
        }
      ]
    }
  ]

  // Create FlatList data
  const createFlatListData = (): FlatListItem[] => {
    const data: FlatListItem[] = []

    privacySections.forEach((section, sectionIndex) => {
      // Add section header
      data.push({ type: 'section', title: section.title })

      // Add settings for this section
      section.settings.forEach((setting, settingIndex) => {
        data.push({
          type: 'setting',
          setting,
          isFirst: settingIndex === 0,
          isLast: settingIndex === section.settings.length - 1,
          sectionIndex
        })
      })
    })

    return data
  }

  const flatListData = createFlatListData();

  // Show loading state
  if (isLoadingPrivacyData) {
    return (
      <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
        <ScreenHeader
          title="Privacy"
          rightElement={<View className="w-10" />}
          textStyles="text-xl font-int-medium"
        />
        <View className='flex-1 justify-center items-center'>
          <ActivityIndicator size="large" color="#FF6B35" />
          <Text className='font-inter text-base font-normal text-gray-300 mt-4'>
            Loading privacy settings...
          </Text>
        </View>
      </SafeAreaView>
    )
  }



  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title="Privacy"
        rightElement={<View className="w-10" />}
        textStyles="text-xl font-int-medium"
      />
      <FlatList
  data={flatListData}
  renderItem={renderItem}
  keyExtractor={(item, index) =>
    item.type === 'section'
      ? `section-${item.title}-${index}`
      : `setting-${item.setting?.id ?? index}`
  }
  showsVerticalScrollIndicator={false}
  contentContainerStyle={{ paddingBottom: 20 }}
  removeClippedSubviews
  initialNumToRender={8}
  maxToRenderPerBatch={8}
  windowSize={10}
  getItemLayout={(_, index) => ({
    length: 70,
    offset: 70 * index,
    index,
  })}
  ItemSeparatorComponent={renderSeparator}
/>
    </SafeAreaView>
  )
}

export default MyPrivacySettings
