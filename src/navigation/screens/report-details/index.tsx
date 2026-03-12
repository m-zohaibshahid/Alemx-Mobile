import React, { useContext, useState } from 'react';
import {
  View,
  TextInput,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Alert,
  Image,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Asset, launchImageLibrary } from 'react-native-image-picker';
import type { RootStackScreenProps } from 'types/navigation';

import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import ProfileScreenAvatar from 'components/profile-screen-avatar';
import Button from 'components/button';

import BackIcon from 'assets/svgs/arrow-left.svg';
import AddIcon from 'assets/svgs/add-circle.svg';
import AddFileIcon from 'assets/svgs/addFileIcon.svg';
import CloseIcon from 'assets/svgs/imageCloseIcon.svg';
import { reportUser } from 'services/user/report-user';
import { AppToastContext } from 'wallet/common/components/AppToast/context';

const ReportDetailsScreen = ({
  navigation,
  route: {
    params: { category, userData }
  }
}: RootStackScreenProps<'ReportDetails'>) => {
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attachments, setAttachments] = useState<Asset[]>([]); // TODO: Consider changing to string[] for URIs only
  const { show } = useContext(AppToastContext);

  const handlePickImage = async () => {
    const MAX_ATTACHMENTS = 4;
    const COMPRESSION_QUALITY = 0.8;

    // Check if the user has reached the maximum number of attachments
    if (attachments.length >= MAX_ATTACHMENTS) {
      Alert.alert('Maximum Attachments', `You can only attach a maximum of ${MAX_ATTACHMENTS} files.`);
      return;
    }

    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: MAX_ATTACHMENTS - attachments.length,
        quality: COMPRESSION_QUALITY,
        presentationStyle: 'fullScreen',
      });

      if (result.assets && result.assets.length > 0) {
        // Filter out any assets without URIs
        const validAssets = result.assets.filter(asset => asset.uri);
        if (validAssets.length > 0) {
          setAttachments(prev => [...prev, ...validAssets]);
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const handleRemoveImage = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    // Validate required fields
    if (!comment.trim()) {
      Alert.alert(
        "Comment Required",
        "Please provide details in the comment section."
      );
      return;
    }

    if (attachments.length === 0) {
      Alert.alert(
        "Image Required",
        "Please attach at least one image to support your report."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      if (!userData.profileId) {
        throw new Error('Profile ID is required');
      }

      // Prepare the JSON data without files
      const jsonData = {
        reported_profile_id: userData.profileId,
        report_category: category.id,
        notes: comment.trim()
      };

      // Create FormData and append JSON data
      const formData = new FormData();
      formData.append('data', JSON.stringify(jsonData));

      // Append each file separately
      attachments.forEach(asset => {
        if (asset.uri) {
          formData.append('files', {
            uri: asset.uri,
            type: asset.type || 'image/jpeg',
            name: asset.fileName || 'image.jpg'
          } as any);
        }
      });

      console.log('Sending report data:', { jsonData, filesCount: attachments.length });
      // Make the API call with the FormData
      await reportUser(formData);
       show({
          message: `User reported successfully`,
          type: 'success',
          autoHide: true,
          position: 'center',
          textWeight: 'bold',
          textColor: 'white'
        });
      // navigation.goBack();

    } catch (error) {
      console.error('Error submitting report:', error);
      Alert.alert(
        "Error",
        "Failed to submit report. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="#121212" />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4">
          <TouchableOpacity
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              }
            }}
            className="w-10 h-10 bg-[#1C1C1E] rounded-full items-center justify-center z-10"
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
            activeOpacity={0.7}
          >
            <BackIcon width={20} height={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TextPrimary className="text-white text-xl font-medium font-int-semibold text-center absolute left-0 right-0">
            {category.title}
          </TextPrimary>
        </View>

        <ScrollView
          className="flex-1 px-4"
          showsVerticalScrollIndicator={false}
        >
          {/* User Profile Card */}

          <View className="flex-row items-center p-4 mb-6 bg-[#1c2034]  rounded-3xl border border-[#FFFFFF0D]">
              <ProfileScreenAvatar
                category={userData.category || 'GRAY'}
                imageUrl={userData.profilePhoto}
                className="w-12 h-12 rounded-full"
              />
              <View className="ml-4">
                <TextPrimary className="text-white text-sm font-normal font-int-regular">
                  {userData.username || 'Sadio Mané'}
                </TextPrimary>
                <TextSecondary className="text-[#8E8E93] text-sm mt-1">
                  Profile
                </TextSecondary>
              </View>

          </View>

          {/* Report Details */}
          <View className="mb-6">
            <TextPrimary className="text-white text-lg font-semibold font-int-semibold mb-2">
              {category.id}
            </TextPrimary>
            <TextSecondary className="text-white font-normal text-sm">
              {category.description}
            </TextSecondary>
          </View>

          {/* Comment Input */}
          <View className="mb-6">
            <TextSecondary className="text-[#8E8E93] text-sm mb-2">
              Comment
            </TextSecondary>
            <TextInput
              multiline
              placeholder="Add more details"
              placeholderTextColor="#8E8E93"
              value={comment}
              onChangeText={setComment}
              className="bg-[#1c2034] text-white  p-4 text-base font-normal font-int-regular rounded-3xl border border-[#FFFFFF0D] focus:border-blue-500"
              style={{
                textAlignVertical: 'top',
                minHeight: 120,
              }}
            />
          </View>

          {/* Add Files Section */}
          <View className="mb-6">
            <TouchableOpacity
              onPress={handlePickImage}
              className="flex-row items-center py-1 mb-2"
              disabled={attachments.length >= 4}
            >
              <AddFileIcon width={18} height={10} color="#FFFFFF" />
              <TextPrimary className='text-base font-int-semibold ml-2 text-white'>
                Add files (optional)
              </TextPrimary>
            </TouchableOpacity>

            {/* Attachments Grid */}
            {attachments.length > 0 && (
              <View className="mb-2">
                <FlatList
                  data={attachments}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(_, index) => index.toString()}
                  contentContainerStyle={{ paddingRight: 16 }}
                  windowSize={5}
                  getItemLayout={(_, index) => ({
                    length: 100,
                    offset: 100 * index,
                    index,
                  })}
                  ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
                  renderItem={({ item: asset, index }) => (
                    <View className="relative top-2">
                      <Image
                        source={{ uri: asset.uri }}
                        className="w-24 h-24 rounded-3xl"
                        resizeMode="cover"
                      />
                      <TouchableOpacity
                        onPress={() => handleRemoveImage(index)}
                        className="absolute -top-2 -right-2 bg-white rounded-full p-1.5"
                        style={{
                          elevation: 8,
                          shadowColor: '#000',
                          shadowOffset: { width: 0, height: 2 },
                          shadowOpacity: 0.3,
                          shadowRadius: 4,
                        }}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <CloseIcon width={12} height={12} />
                      </TouchableOpacity>
                    </View>
                  )}
                />
              </View>
            )}
          </View>
        </ScrollView>

        {/* Submit Button */}
        <View className="px-4 py-4">
          <Button
            disabled={!comment.trim() || isSubmitting}
            onPress={handleSubmit}
            className={`py-2 rounded-lg ${!comment.trim() || isSubmitting ? 'bg-gray-12' : 'bg-white'}`}
          >
            <TextPrimary
              className='text-[#0A0B1399] text-base font-int-semibold text-center'>
              Send report
            </TextPrimary>
          </Button>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ReportDetailsScreen;
