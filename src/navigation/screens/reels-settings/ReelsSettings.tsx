import React, { useState, useEffect, useCallback } from 'react'
import { View, TouchableOpacity, Text, FlatList } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation, useFocusEffect } from '@react-navigation/native'
import type { ReelsStackScreenProps } from 'types/navigation'
import TextPrimary from 'components/typography/text-primary'
import ArrowRightIcon from 'assets/svgs/arrow-right.svg'
import EyeReelsIcon from 'assets/svgs/eye-reels.svg'
import CommentIcon from 'assets/svgs/comment.svg'
import RepostIcon from 'assets/svgs/repost.svg'
import ShareReelsIcon from 'assets/svgs/share-reels.svg'
import FriendsReelsIcon from 'assets/svgs/friends-reels.svg'
import HideIcon from 'assets/svgs/hide.svg'
import { usePrivacySettings, mapAPIToUIValue } from 'services/privacy/use-privacy-settings'
import ScreenHeader from 'components/screen-header'
import { showInfoToast } from '../../../lib/utils/toast'

interface ReelsSetting {
  id: string
  title: string
  subtitle: string
  icon: React.ReactElement
  onPress: () => void
}

interface ReelsSection {
  title: string
  settings: ReelsSetting[]
}

type FlatListItem =
  | { type: 'section'; title: string }
  | { type: 'setting'; setting: ReelsSetting; isFirst: boolean; isLast: boolean; sectionIndex: number }

const ReelsSettings = () => {
  const navigation = useNavigation<ReelsStackScreenProps<'ReelsSettings'>['navigation']>()
  const { data: privacyData, isLoading: isLoadingPrivacyData, refetch: refetchPrivacyData } = usePrivacySettings()
  const [reelsSettings, setReelsSettings] = useState({
    reelsView: 'Everyone',
    reelsComments: 'Everyone',
    reelsRepost: 'Everyone',
    reelsShare: 'Everyone',
    closeFriends: 0,
    hiddenAuthors: 0
  })

  useFocusEffect(
    useCallback(() => {
      refetchPrivacyData();
    }, [refetchPrivacyData])
  );

  useEffect(() => {
    if (privacyData?.data) {
      const apiData = privacyData.data;
      setReelsSettings({
        reelsView: mapAPIToUIValue(apiData.reels_view_privacy_default),
        reelsComments: mapAPIToUIValue(apiData.reels_comment_privacy_default),
        reelsRepost: mapAPIToUIValue(apiData.reels_repost_privacy_default),
        reelsShare: mapAPIToUIValue(apiData.reels_share_privacy_default),
        closeFriends: apiData.selected_friends?.length || 0,
        hiddenAuthors: 0
      })
    }
  }, [privacyData])

  const handleSettingPress = (settingId: string) => {
    if (settingId === 'closeFriends') {
      navigation.navigate('addPeople' as any, {
        mode: 'PRIVACY_SELECTED_FRIENDS_SETTING',
        settingTitle: 'Close Friends'
      });
    } else {

      showInfoToast('Coming Soon ....');
    }
  }

  const renderSectionHeader = (title: string) => (
    <View className='bg-blue-18 px-4 py-2 mb-2 mt-2'>
      <TextPrimary className='text-sm font-inter-regular font-normal text-gray-22 uppercase'>
        {title}
      </TextPrimary>
    </View>
  )

  const renderSettingItem = (item: { setting: ReelsSetting; isFirst: boolean; isLast: boolean }) => {
    const { setting, isFirst, isLast } = item
    return (
      <TouchableOpacity
        className={`flex-row items-center justify-between bg-dark-blue-3 py-4 px-4 mx-4 ${
          isFirst && isLast
            ? 'rounded-xl'
            : isFirst
            ? 'rounded-t-xl'
            : isLast
            ? 'rounded-b-xl'
            : ''
        }`}
        onPress={setting.onPress}
        activeOpacity={1}
      >
        <View className='flex-row items-center flex-1'>
          <View className='mr-3'>
            {setting.icon}
          </View>
          <View className='flex-1'>
            <Text className='text-base font-int-regular font-normal text-white'>
              {setting.title}
            </Text>
            <Text className='text-sm font-inter-regular text-gray-20'>
              {setting.subtitle}
            </Text>
          </View>
        </View>
        <ArrowRightIcon width={20} height={20} color='#FFFFFF66' />
      </TouchableOpacity>
    )
  }

  const renderItem = ({ item }: { item: FlatListItem }) => {
    if (item.type === 'section') {
      return renderSectionHeader(item.title)
    } else {
      return renderSettingItem(item)
    }
  }

  const renderSeparator = ({ leadingItem }: { leadingItem?: FlatListItem }) => {
    if (leadingItem?.type === 'setting' && !leadingItem?.isLast) {
      return <View className='h-[1px] bg-[#3a3c4a] mx-4' />
    }
    return null;
  }

  const reelsSections: ReelsSection[] = [
    {
      title: 'PRIVACY',
      settings: [
        {
          id: 'reelsView',
          title: 'Who can view my reels',
          subtitle: reelsSettings.reelsView,
          icon: <EyeReelsIcon width={24} height={24} color='#FFFFFF' />,
          onPress: () => handleSettingPress('reelsView')
        },
        {
          id: 'reelsComments',
          title: 'Who can comment on my reels',
          subtitle: reelsSettings.reelsComments,
          icon: <CommentIcon width={24} height={24} color='#FFFFFF' />,
          onPress: () => handleSettingPress('reelsComments')
        },
        {
          id: 'reelsRepost',
          title: 'Who can repost my posts',
          subtitle: reelsSettings.reelsRepost,
          icon: <RepostIcon width={24} height={24} color='#FFFFFF' />,
          onPress: () => handleSettingPress('reelsRepost')
        },
        {
          id: 'reelsShare',
          title: 'Who can share my reels',
          subtitle: reelsSettings.reelsShare,
          icon: <ShareReelsIcon width={24} height={24} color='#FFFFFF' />,
          onPress: () => handleSettingPress('reelsShare')
        },
        {
          id: 'closeFriends',
          title: 'Close friends',
          subtitle: `${reelsSettings.closeFriends} people`,
          icon: <FriendsReelsIcon width={24} height={24} color='#FFFFFF' />,
          onPress: () => handleSettingPress('closeFriends')
        }
      ]
    },
    {
      title: 'MY FEED',
      settings: [
        {
          id: 'hiddenAuthors',
          title: 'Authors I\'ve hidden',
          subtitle: `${reelsSettings.hiddenAuthors} people`,
          icon: <HideIcon width={24} height={24} color='#FFFFFF' />,
          onPress: () => handleSettingPress('hiddenAuthors')
        }
      ]
    }
  ]

  const createFlatListData = (): FlatListItem[] => {
    const data: FlatListItem[] = []
    reelsSections.forEach((section, sectionIndex) => {
      data.push({ type: 'section', title: section.title })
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

  return (
    <SafeAreaView className='flex-1 bg-dark-blue' edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title="Reels settings"
        textStyles='text-xl font-int-medium'
      />
      <FlatList
  data={flatListData}
  renderItem={renderItem}
  keyExtractor={(item, index) =>
    item.type === 'section'
      ? `section-${item.title || index}`
      : `setting-${item.setting?.id || index}`
  }
  showsVerticalScrollIndicator={false}
  contentContainerStyle={{ paddingBottom: 20 }}
  ItemSeparatorComponent={renderSeparator}
  removeClippedSubviews
  initialNumToRender={8}
  maxToRenderPerBatch={8}
  windowSize={10}
/>
    </SafeAreaView>
  )
}

export default ReelsSettings
