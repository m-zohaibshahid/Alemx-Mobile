import React, { useState, useEffect, useCallback } from 'react'
import { View, TouchableOpacity, ActivityIndicator, Text, FlatList } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation, useFocusEffect } from '@react-navigation/native'
import type { RootStackScreenProps } from 'types/navigation'
import TextPrimary from 'components/typography/text-primary'
import ArrowRightIcon from 'assets/svgs/arrow-right.svg'
import HideIcon from 'assets/svgs/hide.svg'
import { usePrivacySettings, mapAPIToUIValue } from 'services/privacy/use-privacy-settings'
import ScreenHeader from 'components/screen-header'

interface PrivacySetting {
  id: string
  title: string
  subtitle: string
  onPress: () => void
}

const PostsPrivacySettings = () => {
  const navigation = useNavigation<RootStackScreenProps<'PostsPrivacy'>['navigation']>()

  // API hooks
  const { data: privacyData, isLoading: isLoadingPrivacyData, refetch: refetchPrivacyData } = usePrivacySettings()

  // Local state for posts privacy settings
  const [postsSettings, setPostsSettings] = useState({
    postsView: 'Everyone',
    postsComments: 'Everyone',
    postsRepost: 'Everyone',
    postsShare: 'Everyone',
    selectedFriends: 0,
    hiddenAuthors: 0,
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
      setPostsSettings({
        postsView: mapAPIToUIValue(apiData.posts_view_privacy_default),
        postsComments: mapAPIToUIValue(apiData.posts_comment_privacy_default),
        postsRepost: mapAPIToUIValue(apiData.posts_repost_privacy_default),
        postsShare: mapAPIToUIValue(apiData.posts_share_privacy_default),
        selectedFriends: apiData.selected_friends?.length || 0,
        hiddenAuthors: 0, // Placeholder - will be updated when API is available
      })
    }
  }, [privacyData])

  const handleSettingPress = (settingId: string) => {
    console.log('Setting pressed:', settingId);

    if (settingId === 'hiddenAuthors') {
      // Navigate to HiddenAuthors screen inside MyProfile stack
      (navigation as any).navigate('MyProfile', {
        screen: 'HiddenAuthors'
      });
      return;
    }

    // Other settings - navigate to detail screen with current value
    if (['postsView', 'postsComments', 'postsRepost', 'postsShare'].includes(settingId)) {
      navigation.navigate('PrivacySettingDetail', {
        settingId,
        settingTitle: getSettingTitle(settingId),
        currentValue: getCurrentValue(settingId),
        onValueChange: (newValue: string) => {
          // Update local state optimistically
          setPostsSettings(prev => ({
            ...prev,
            [settingId]: newValue
          }));
          // Refetch to sync with backend
          refetchPrivacyData();
        }
      });
      return;
    }

    if (settingId === 'selectedFriends') {
      navigation.navigate('AddSelectedFriends');
      return;
    }
  }

  const getSettingTitle = (settingId: string): string => {
    const titles: Record<string, string> = {
      postsView: 'Who can view my posts',
      postsComments: 'Who can comment on my posts',
      postsRepost: 'Who can repost my posts',
      postsShare: 'Who can share my posts',
    };
    return titles[settingId] || '';
  }

  const getCurrentValue = (settingId: string): string => {
    const values: Record<string, string> = {
      postsView: postsSettings.postsView,
      postsComments: postsSettings.postsComments,
      postsRepost: postsSettings.postsRepost,
      postsShare: postsSettings.postsShare,
    };
    return values[settingId] || 'Everyone';
  }

  // Render section header
  const renderSectionHeader = (title: string) => (
    <View className='bg-blue-18 px-4 py-2 mb-2 mt-2'>
      <TextPrimary className='text-sm font-inter-regular font-normal  text-gray-22 uppercase'>
        {title}
      </TextPrimary>
    </View>
  )

  // Render setting item
  const renderSettingItem = (item: { setting: PrivacySetting; isFirst: boolean; isLast: boolean }) => {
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
        activeOpacity={0.7}
      >
        <View className='flex-1'>
          <View className='flex-row items-center'>
            {setting.id === 'hiddenAuthors' && (
              <HideIcon width={16} height={16} color='#FFFFFF66' style={{ marginRight: 8 }} />
            )}
            <Text className='text-base font-int-regular font-normal text-white'>
              {setting.title}
            </Text>
          </View>
          <Text className='text-sm font-inter-regular  text-gray-20'>
            {setting.subtitle}
          </Text>
        </View>
        <ArrowRightIcon width={20} height={20} color='#FFFFFF66' />
      </TouchableOpacity>
    )
  }

  const renderItem = ({ item }: { item: any }) => {
    if (item.type === 'section') {
      return renderSectionHeader(item.title)
    } else {
      return renderSettingItem(item)
    }
  }

  const renderSeparator = ({ leadingItem }: { leadingItem?: any }) => {
    if (leadingItem?.type === 'setting' && !leadingItem?.isLast) {
      return <View className='h-[1px] bg-[#3a3c4a] mx-4' />
    }
    return null;
  }

  const postsSettingsList: PrivacySetting[] = [
    {
      id: 'postsView',
      title: 'Who can view my posts',
      subtitle: postsSettings.postsView,
      onPress: () => handleSettingPress('postsView')
    },
    {
      id: 'postsComments',
      title: 'Who can comment on my posts',
      subtitle: postsSettings.postsComments,
      onPress: () => handleSettingPress('postsComments')
    },
    {
      id: 'postsRepost',
      title: 'Who can repost my posts',
      subtitle: postsSettings.postsRepost,
      onPress: () => handleSettingPress('postsRepost')
    },
    {
      id: 'postsShare',
      title: 'Who can share my posts',
      subtitle: postsSettings.postsShare,
      onPress: () => handleSettingPress('postsShare')
    },
    {
      id: 'selectedFriends',
      title: 'Close Friends',
      subtitle: `${postsSettings.selectedFriends} people`,
      onPress: () => handleSettingPress('selectedFriends')
    }
  ]

  const myFeedSettingsList: PrivacySetting[] = [
    {
      id: 'hiddenAuthors',
      title: "Authors I've Hidden",
      subtitle: `${postsSettings.hiddenAuthors} authors`,
      onPress: () => handleSettingPress('hiddenAuthors')
    }
  ]

  const createFlatListData = () => {
    const data: any[] = []

    // POSTS Section
    data.push({ type: 'section', title: 'POSTS' })
    postsSettingsList.forEach((setting, settingIndex) => {
      data.push({
        type: 'setting',
        setting,
        isFirst: settingIndex === 0,
        isLast: settingIndex === postsSettingsList.length - 1,
      })
    })

    // MY FEED Section
    data.push({ type: 'section', title: 'MY FEED' })
    myFeedSettingsList.forEach((setting, settingIndex) => {
      data.push({
        type: 'setting',
        setting,
        isFirst: settingIndex === 0,
        isLast: settingIndex === myFeedSettingsList.length - 1,
      })
    })

    return data
  }

  const flatListData = createFlatListData();

  if (isLoadingPrivacyData) {
    return (
      <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
        <ScreenHeader
          title="Posts Privacy"
          textStyles='text-xl font-int-bold text-center'
        />
        <View className='flex-1 justify-center items-center'>
          <ActivityIndicator size="large" color="#FF6B35" />
          <Text className='font-inter text-base font-normal text-gray-300 mt-4'>
            Loading posts privacy settings...
          </Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title="Posts Privacy"
        textStyles='text-xl font-int-medium ml-[100px]'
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
  ItemSeparatorComponent={renderSeparator}
  removeClippedSubviews
  initialNumToRender={8}
  maxToRenderPerBatch={8}
  windowSize={10}
/>

    </SafeAreaView>
  )
}

export default PostsPrivacySettings
