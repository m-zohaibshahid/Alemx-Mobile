import React, { useCallback, useContext, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import IconButton from 'components/icon-button';
import UserAvatar from 'components/avatar/user';
import BackIcon from 'assets/svgs/backArrowIcon.svg';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import type { MyProfileStackScreenProps } from 'types/navigation';
import { useGetHiddenAuthors, useUnhideAuthor, HiddenAuthor } from 'services/posts/bookmarks-post';

export default function HiddenAuthorsScreen({ navigation }: MyProfileStackScreenProps<'HiddenAuthors'>) {
  const { showSuccess, showError } = useAppToast();
  const [hiddenAuthors, setHiddenAuthors] = useState<HiddenAuthor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  
  const getHiddenAuthorsMutation = useGetHiddenAuthors();
  const unhideAuthorMutation = useUnhideAuthor();

  const toggleSelect = async (author: HiddenAuthor) => {
    const isCurrentlySelected = selectedIds.includes(author.id);
    
    if (isCurrentlySelected) {
      // Deselect karne par unhide API call
      try {
        console.log('Unhiding author with hidden_user_id:', author.hidden_user_id);
        await unhideAuthorMutation.mutateAsync(author.hidden_user_id)
        setSelectedIds(prev => prev.filter(x => x !== author.id))
        showSuccess(`${author.hidden_user.nickname} unhidden successfully`,)
      } catch (error) {
        console.error('Error unhiding author:', error);
        showError('Failed to unhide author',)
      }
    } else {
      setSelectedIds(prev => [...prev, author.id]);
    }
  };

  const fetchHiddenAuthors = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await getHiddenAuthorsMutation.mutateAsync();
      if (response?.success && response?.data) {
        setHiddenAuthors(response.data);
        // By default sab authors selected hon (red state)
        const allIds = response.data.map(author => author.id);
        console.log('Setting selected IDs:', allIds);
        setSelectedIds(allIds);
      }
    } catch (error) {
      console.error('Error fetching hidden authors:', error);
      showError('Failed to load hidden authors',)      
    } finally {
      setIsLoading(false);
    }
  }, [getHiddenAuthorsMutation, showSuccess, showError]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Jab screen focus me aaye to fresh data fetch karo
      fetchHiddenAuthors();
    });

    return unsubscribe;
  }, [fetchHiddenAuthors, navigation]);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  return (
    <SafeAreaView className="flex-1 bg-[#0D0D18]">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 mt-2">
        <IconButton onPress={handleBack} className="w-10 h-10">
          <BackIcon width={20} height={20} />
        </IconButton>

        <Text className="text-lg font-semibold text-white">
          Authors I've hidden
        </Text>

        <View className="w-10" />
      </View>

      {/* Content */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#ffffff" />
        </View>
      ) : hiddenAuthors.length === 0 ? (
        <View className="flex-1 items-center justify-center px-5">
          <Text className="text-gray-400 text-center text-base">
            No hidden authors yet
          </Text>
          <Text className="text-gray-500 text-center text-sm mt-2">
            When you hide an author, they'll appear here
          </Text>
        </View>
      ) : (
      <ScrollView className="px-5 mt-4">
        {hiddenAuthors.map((author) => {
            const u = author.hidden_user;
            const isSelected = selectedIds.includes(author.id);
            console.log(`Author ${author.id} - isSelected:`, isSelected, 'selectedIds:', selectedIds);

            return (
            <TouchableOpacity
                key={author.id}
                activeOpacity={0.7}
                onPress={() => toggleSelect(author)}
                className="flex-row items-center justify-between py-4 border-b border-gray-800"
            >
                <View className="flex-row items-center flex-1">
                {u?.profile_photo ? (
                    <UserAvatar
                    className="w-12 h-12"
                    source={{ uri: u.profile_photo }}
                    />
                ) : (
                    <View className="w-12 h-12 rounded-full bg-gray-800" />
                )}

                <View className="ml-3 flex-1">
                    <Text className="text-white text-base font-medium">{u?.username}</Text>
                    <Text className="text-gray-400 text-sm">{u?.nickname}</Text>
                </View>
                </View>

                {/* Radio Button - Red when selected, Gray when deselected */}
                <View
                  className={`w-7 h-7 rounded-full border-2 flex items-center justify-center ${
                    isSelected ? 'border-red-8' : 'border-gray-500'
                  }`}
                >
                  {isSelected && (
                    <View className="w-3 h-3 rounded-full bg-red-8" />
                  )}
                </View>
            </TouchableOpacity>
            );
        })}
        </ScrollView>

      )}
    </SafeAreaView>
  );
}
