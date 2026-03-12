import React, { useState, useEffect, useCallback, useContext, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Pressable,
  Alert,
  ScrollView,
  Platform
} from 'react-native';
import {
  SafeAreaView,
} from 'react-native-safe-area-context';
import { launchImageLibrary, type Asset } from 'react-native-image-picker';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import IconButton from 'components/icon-button';
import ProfileEditIcon from 'assets/svgs/profileEditIcon.svg';
import DatePicker from 'react-native-date-picker';
import LoadingModal from 'components/modals/loading';
import StyledFastImage from 'components/styled/fast-image';
import TextInput from 'components/form/text-input';
import useUser from 'store/user';
import { editProfileSchema } from 'lib/validations/edit-profile';
import { formatDateToCustomFormat } from 'lib/utils/date';
import useToggle from 'hooks/useToggle';
import { showErrorToast } from 'lib/utils/toast';
import type { MyProfileStackScreenProps } from 'types/navigation';
import BackIcon from 'assets/svgs/backArrowIcon.svg';
import { useEditUserProfile } from 'services/user/use-edit-profile';
import { AppToastContext } from 'wallet/common/components/AppToast/context';
import { isKycApproved } from '@app/wallet/utils/kycStatus';

interface EditProfileFormData {
  nickname: string;
  firstname: string;
  lastname: string;
  gender: 'male' | 'female';
  birthdate: Date;
  profile_photo?: Asset | string | null;
  wallpaper?: Asset | string | null;
}

interface ProfilePermission {
  privateProfile: boolean;
  showMyStars: boolean;
  showWhenIType: boolean;
  balance: boolean;
  lastMonthProfit: boolean;
  totalEarned: boolean;
  onlineFirst: boolean;
  onlineSecond: boolean;
  onlineThird: boolean;
}

function EditProfileScreen({
  navigation
}: MyProfileStackScreenProps<'EditProfile'>) {
  const { show } = useContext(AppToastContext);
  const [dateOpen, toggleDateOpen] = useToggle(false);
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const user = useUser(state => state.user);
  const setUser = useUser(state => state.setUser);

  const kycLocked = useMemo(
    () => isKycApproved(user?.kyc_status),
    [user?.kyc_status]
  );

  // API hooks
  const editProfileMutation = useEditUserProfile();

  // Form setup
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isDirty }
  } = useForm<EditProfileFormData>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      nickname: '',
      firstname: '',
      lastname: '',
      gender: 'male' as 'male' | 'female',
      birthdate: new Date(2000, 0, 1),
      profile_photo: null,
      wallpaper: null,
    },
    mode: 'onChange'
  });

  const formData = watch();
  useEffect(() => {
    if (user) {
      // Parse name into first and last name from username
      const nameParts = user.username ? user.username.split(' ') : ['', ''];
      const firstname = nameParts[0] || '';
      const lastname = nameParts.slice(1).join(' ') || '';
      // Create birthdate from user data - handle different date formats
      let birthdate = new Date(2000, 0, 1); // Default date
      if (user.birthdate) {
        try {
          // If birthdate is in DD-MM-YYYY format, parse it correctly
          if (
            typeof user.birthdate === 'string' &&
            user.birthdate.includes('-')
          ) {
            const [day, month, year] = user.birthdate.split('-');
            // Create date with correct order: year, month-1, day
            birthdate = new Date(
              parseInt(year),
              parseInt(month) - 1,
              parseInt(day)
            );
          } else {
            // Try parsing as regular date string
            birthdate = new Date(user.birthdate);
          }
          // Check if date is valid
          if (isNaN(birthdate.getTime())) {
            birthdate = new Date(2000, 0, 1);
          }
        } catch (error) {
          console.error('Error parsing birthdate:', error);
          birthdate = new Date(2000, 0, 1);
        }
      }
      // Reset form with user data
      const formData = {
        nickname: user.nickname || '',
        firstname: firstname,
        lastname: lastname,
        gender: (user.gender as 'male' | 'female') || 'male',
        birthdate: birthdate,
        profile_photo: user.profile_photo || null,
        wallpaper: user.wallpaper || null
      };
      reset(formData);
    }
  }, [user, reset]);

  // Handlers
  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleImagePicker = useCallback(async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        presentationStyle: 'fullScreen'
      });

      const firstFile = result?.assets?.[0];
      if (firstFile) {
        setValue('profile_photo', firstFile, { shouldDirty: true }); // ✅ Mark field dirty to enable save button
      }
    } catch (error) {
      console.error('Error picking image:', error);
    }
  }, [setValue]);



  const handleGenderSelect = useCallback(
    (gender: 'male' | 'female') => {
      setValue('gender', gender, { shouldDirty: true }); // ✅ Mark field dirty
      setShowGenderDropdown(false);
    },
    [setValue]
  );

  const handleDateConfirm = useCallback(
    (date: Date) => {
      toggleDateOpen();
      // Use a slight timeout to ensure modal closes smoothly before updating state
      // This prevents potential race conditions/crashes on iOS
      setTimeout(() => {
        setValue('birthdate', date, { shouldDirty: true });
      }, 100);
    },
    [setValue, toggleDateOpen]
  );

  const handleDateCancel = useCallback(() => {
    toggleDateOpen();
  }, [toggleDateOpen]);

  const handleSaveChanges = useCallback(
    async (data: EditProfileFormData) => {
      if (
        !data.nickname.trim() ||
        !data.firstname.trim() ||
        !data.lastname.trim()
      ) {
        Alert.alert('Error', 'Please fill in all required fields');
        return;
      }

      if (!data.gender) {
        Alert.alert('Error', 'Please select your gender');
        return;
      }


      setIsLoading(true);

      try {
        const requestData = {
          nickname: data.nickname,
          firstname: data.firstname,
          lastname: data.lastname,
          gender: data.gender as 'male' | 'female',
          birthdate: formatDateToCustomFormat(data.birthdate),
          profile_photo: data.profile_photo,
          wallpaper: null
        };

        const result = await editProfileMutation.mutateAsync(requestData);
        if (result && result.user) {
          // Update user store with new data
          setUser({
            ...user,
            nickname: result.user.nickname,
            username: result.user.username,
            gender: result.user.gender,
            birthdate: result.user.birthdate,
            profile_photo: result.user.profile_photo,
            wallpaper: result.user.wallpaper
          });

          setShowSuccessMessage(true);
          // Auto hide success message after 2 seconds
          setTimeout(() => {
            setShowSuccessMessage(false);
          }, 3000);
        } else {
          show({
            message: `Failed to update profile`,
            type: 'success',
            autoHide: true,
            position: 'center',
            textWeight: 'bold',
            textColor: 'white'
          });
          // showErrorToast('Failed to update profile');
        }
      } catch (error: any) {
        console.error('Error updating profile:', error);
        showErrorToast(error.message || 'Failed to update profile');
      } finally {
        setIsLoading(false);
      }
    },
    [editProfileMutation, navigation, user, setUser]
  );

  // Show loading if user data is not available yet
  if (!user) {
    return <LoadingModal />;
  }

  return (
    <SafeAreaView
      className='flex-1 bg-dark-blue'
      edges={['top', 'bottom', 'left', 'right']}>
      {isLoading && <LoadingModal />}

      {/* Header */}
      <View className='flex-row items-center justify-between px-4 py-3 mt-1'>
        <IconButton onPress={handleBack} className='w-10 h-10'>
          <BackIcon width={20} height={20} />
        </IconButton>
        <Text className='text-xl font-int-bold text-white'>Edit profile</Text>
        <View className='w-10' />
      </View>

      <ScrollView
        className='flex-1 px-6'
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps='handled'
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}>
        {/* Profile Photo */}
        <View className='items-center mb-8'>
          <Controller
            control={control}
            name='profile_photo'
            render={({ field: { value } }) => (
              <TouchableOpacity
                onPress={handleImagePicker}
                className='relative'>
                <View className='w-28 h-28 rounded-full bg-gray-600 items-center justify-center overflow-hidden'>
                  {value ? (
                    <StyledFastImage
                      source={{
                        uri: typeof value === 'string' ? value : value.uri
                      }}
                      className='w-full h-full'
                    />
                  ) : (
                    <Text className='text-white text-2xl'>👤</Text>
                  )}
                </View>
                <View className='absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full items-center justify-center border-4 border-black'>
                  <ProfileEditIcon width={20} height={20} />
                </View>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Form Fields */}
        <View className='space-y-6 '>
          {/* Nickname */}
          <View>
            <Text className='text-[#FFFFFF99] text-sm font-int-medium mb-2'>
              Nickname
            </Text>
            <Controller
              control={control}
              name='nickname'
              render={({ field: { onChange, value } }) => (
                <TextInput
                  name='nickname'
                  control={control}
                  value={value}
                  onChangeText={onChange}
                  placeholder='Enter nickname'
                  editable={!kycLocked}
                  className={`rounded-lg h-12 px-4 text-[#FFFFFFCC] font-int-regular text-base ${kycLocked ? 'opacity-80' : ''}`}
                  placeholderTextColor='#FFFFFFCC'
                />
              )}
            />
            {errors.nickname && (
              <Text className=' text-red text-left absolute bottom-[-11px]'>
                {errors.nickname.message}
              </Text>
            )}
          </View>

          {/* First Name */}
          <View>
            <Text className='text-[#FFFFFF99] text-sm font-int-medium mb-2'>
              First name
            </Text>
            <Controller
              control={control}
              name='firstname'
              render={({ field: { onChange, value } }) => (
                <TextInput
                  name='firstname'
                  control={control}
                  value={value}
                  onChangeText={onChange}
                  placeholder='Enter first name'
                  editable={!kycLocked}
                  className={`rounded-lg h-12 px-4 text-[#FFFFFFCC] font-int-regular text-base ${kycLocked ? 'opacity-80' : ''}`}
                  placeholderTextColor='#FFFFFFCC'
                />
              )}
            />
            {errors.firstname && (
              <Text className=' text-red text-left absolute bottom-[-11px]'>
                {errors.firstname.message}
              </Text>
            )}
          </View>

          {/* Last Name */}
          <View>
            <Text className='text-[#FFFFFF99] text-sm font-int-medium mb-2'>
              Last name
            </Text>
            <Controller
              control={control}
              name='lastname'
              render={({ field: { onChange, value } }) => (
                <TextInput
                  name='lastname'
                  control={control}
                  value={value}
                  onChangeText={onChange}
                  placeholder='Enter last name'
                  editable={!kycLocked}
                  className={`rounded-lg h-12 px-4 text-[#FFFFFFCC] font-int-regular text-base ${kycLocked ? 'opacity-80' : ''}`}
                  placeholderTextColor='#FFFFFFCC'
                />
              )}
            />
            {errors.lastname && (
              <Text className=' text-red text-left absolute bottom-[-11px]'>
                {errors.lastname.message}
              </Text>
            )}
          </View>

          {/* Gender and Date of Birth Row */}
          <View className='flex-row space-x-3 gap-3'>
            {/* Gender */}
            <View className='flex-1'>
              <Text className='text-[#FFFFFF99] text-sm font-int-medium mb-2'>
                Gender
              </Text>
              <Controller
                control={control}
                name='gender'
                render={({ field: { value } }) => (
                  <TouchableOpacity
                    onPress={() => !kycLocked && setShowGenderDropdown(true)}
                    disabled={kycLocked}
                    className={`border border-gray-600 rounded-lg h-12 px-4 flex-row items-center justify-between bg-[#1A1B2B] ${kycLocked ? 'opacity-80' : ''}`}>
                    <Text className="text-[#FFFFFFCC] capitalize">
                      {value}
                    </Text>
                    <Text className='text-gray-400'>▼</Text>
                  </TouchableOpacity>
                )}
              />
            </View>

            {/* Date of Birth */}
            <View className='flex-1 '>
              <Text className='text-[#FFFFFF99] font-int-medium text-sm mb-2'>
                Date of birth
              </Text>
              <Controller
                control={control}
                name='birthdate'
                render={({ field: { value } }) => (
                  <TouchableOpacity
                    onPress={() => !kycLocked && toggleDateOpen()}
                    disabled={kycLocked}
                    className={`border border-gray-600 rounded-lg h-12 px-4 flex-row items-center justify-between bg-[#1A1B2B] ${kycLocked ? 'opacity-80' : ''}`}>
                    <Text className="text-[#FFFFFFCC]">
                      {formatDateToCustomFormat(value)}
                    </Text>
                    <Text className='text-gray-400'>▼</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>
        </View>

        <View
          className='bg-dark-blue'
          style={{ marginTop: Platform.OS === 'ios' ? 110 : 85 }}
        >
          <TouchableOpacity
            onPress={handleSubmit(handleSaveChanges)}
            className={`rounded-lg p-3 items-center justify-center ${isDirty ? 'bg-[#d5334d]' : 'bg-[#FFFFFF0D]'
              }`}
            disabled={!isDirty || !!errors.nickname || !!errors.firstname || !!errors.lastname}
          >
            <Text className={`${isDirty ? 'text-white' : 'text-[#FFFFFF66]'} font-int-semibold text-[15px]`}>Save changes</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>



      {/* Gender Dropdown Modal */}
      <Modal
        visible={showGenderDropdown}
        transparent={true}
        animationType='fade'
        onRequestClose={() => setShowGenderDropdown(false)}>
        <Pressable
          className='flex-1 bg-black/50 items-start justify-end pb-[280px] pl-9'
          onPress={() => setShowGenderDropdown(false)}>
          <View className='bg-gray-800 rounded-lg w-36 overflow-hidden'>
            <TouchableOpacity
              onPress={() => handleGenderSelect('male')}
              className='py-5 px-4 border-b border-gray-600'>
              <Text className='text-white text-center'>Male</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleGenderSelect('female')}
              className='py-5 px-4'>
              <Text className='text-white text-center'>Female</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      {/* Date Picker Modal */}
      {/* <Modal
        visible={dateOpen}
        transparent={true}
        animationType='fade'
        onRequestClose={() => toggleDateOpen()}>
        <View className='flex-1 bg-black/50 items-center justify-center px-6'>
          <View className='bg-gray-800 w-full rounded-lg p-4 max-w-sm'>
            <View className='flex-row justify-between items-center mb-4'>
              <TouchableOpacity onPress={() => handleDateCancel()}>
                <Text className='text-white text-lg '>Cancel</Text>
              </TouchableOpacity>
              <Text className='text-white font-semibold'>Select Date</Text>
              <TouchableOpacity onPress={() => handleDateConfirm(formData.birthdate)}>
                <Text className='text-white text-lg'>Confirm</Text>
              </TouchableOpacity>
            </View> */}
      <DatePicker
        modal
        open={dateOpen}
        date={formData.birthdate && !isNaN(formData.birthdate.getTime()) ? formData.birthdate : new Date(2000, 0, 1)}
        onConfirm={handleDateConfirm}
        onCancel={handleDateCancel}
        mode="date"
        maximumDate={new Date()}
        minimumDate={new Date(1900, 0, 1)}
        theme="dark"
        title="Select Date"
        confirmText="Confirm"
        cancelText="Cancel"
      />

      {/* Success Message Modal */}
      <Modal
        visible={showSuccessMessage}
        transparent={true}
        animationType='fade'
        onRequestClose={() => setShowSuccessMessage(false)}>
        <View className='flex-1 bg-black/50 items-center justify-center px-6'>
          <View className='bg-gray-800 rounded-lg p-6 items-center'>
            <View className='w-8 h-12 bg-green-500 rounded-full items-center justify-center mb-4'>
              <Text className='text-white text-2xl'>✓</Text>
            </View>
            <Text className='text-white text-lg font-semibold text-center'>
              Changes Saved!
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );

}

export default EditProfileScreen;