import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RootStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import Button from 'components/button';
import StyledFastImage from 'components/styled/fast-image';
import ProfileScreenAvatar from 'components/profile-screen-avatar';

import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import { UserCategory } from 'types/common/UserCategorization';

import { REPORT_CATEGORIES, type ReportCategory } from 'constants/reportCategories';


interface ReportProfileRouteParams {
  profileId?: number;
  userId?: string;
  username?: string;
  profilePhoto?: string;
  category?: UserCategory;
}

const ReportProfileScreen = () => {
  const navigation = useNavigation<RootStackScreenProps<'ReportProfile'>['navigation']>();
  const route = useRoute<RootStackScreenProps<'ReportProfile'>['route']>();

  const [selectedCategory, setSelectedCategory] = useState<ReportCategory | null>(null);

  // Get user data from route params or use default for demo
  const userData: ReportProfileRouteParams = {
    profileId: route.params?.profileId,
    userId: route.params?.userId,
    username: route.params?.username,
    profilePhoto: route.params?.profilePhoto,
    category: route.params?.category || 'GRAY'
  };

  const handleCategorySelect = (category: ReportCategory) => {
    setSelectedCategory(category);
    // Navigate to details screen with the selected category and user data
    navigation.navigate('ReportDetails', {
      category,
      userData: {
        userId: userData.userId,
        profileId: userData.profileId,
        username: userData.username,
        profilePhoto: userData.profilePhoto,
        category: userData.category
      }
    });
  };

  // const handleSubmitReport = async () => {
  //   if (!selectedReason) return;



  //   try {
  //     Simulate API call
  //     await new Promise(resolve => setTimeout(resolve, 2000));

  //     navigation.goBack();


  //   } catch (error) {
  //     console.error('Error submitting report:', error);
  //   } finally {

  //   }
  // };

  const renderCategoryItem = ({ item }: { item: ReportCategory }) => {
    const isSelected = selectedCategory?.id === item.id;

    return (
      <TouchableOpacity
        className='flex-row items-center justify-between py-4 mb-2  rounded-xl'
        onPress={() => handleCategorySelect(item)}
        activeOpacity={0.7}
      >
        {/* <View className="flex-row items-center flex-1"> */}

            <TextPrimary className="text-white text-[15px] font-int-regular">
              {item.title}
            </TextPrimary>


        {/* </View> */}
        <ArrowRightIcon
          color={'#FFFFFF'}
          width={18}
          height={18}
        />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-primary-bg" edges={['bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#131420" />
      <TouchableOpacity onPress={() => navigation.goBack()}>
      <ScreenHeader
      backIcon={false}
        title="Cancel"
        rightElement={

            <TextPrimary className="text-white text-[20px] font-bold font-int-medium relative right-36">
              Report
            </TextPrimary>
        }
        />
        </TouchableOpacity>

      <View className="flex-1 px-4">
        {/* Profile Information Section */}
<View className="flex-row items-center p-4 mb-6 bg-[#1c2034]  rounded-3xl border border-[#FFFFFF0D]">
          <ProfileScreenAvatar
            category={userData.category || 'GRAY'}
            imageUrl={userData.profilePhoto}
            className="w-16 h-16"
          />
          <View className="ml-4 flex-1">
            <TextPrimary className="text-white text-sm font-normal font-int-medium">
              {userData.username}
            </TextPrimary>
            <TextSecondary className="text-gray-5 text-sm mt-1">
              Profile
            </TextSecondary>
          </View>
        </View>

        {/* Question Section */}
        <View className="mb-6">
          <TextPrimary className="text-white text-lg font-int-semibold font-semibold">
            What do you find inappropriate in {userData.username}'s profile?
          </TextPrimary>
        </View>

        {/* Report Reasons List */}
        <FlatList
  data={REPORT_CATEGORIES}
  keyExtractor={(item, index) => item?.id?.toString() ?? `report-${index}`}
  renderItem={renderCategoryItem}
  showsVerticalScrollIndicator={false}
  removeClippedSubviews
  initialNumToRender={6}
  maxToRenderPerBatch={6}
  windowSize={10}
  contentContainerStyle={{ paddingBottom: 20 }}
  getItemLayout={(_, index) => ({
    length: 60,
    offset: 60 * index,
    index,
  })}
/>

        {/* Submit Button */}

      </View>
    </SafeAreaView>
  );
};

export default ReportProfileScreen;
