import React, {
  useRef,
  useCallback,
  useState,
  forwardRef,
  useImperativeHandle,
  useEffect
} from 'react';
import {
  View,
  TouchableOpacity,
  Pressable,
  Modal,
  UIManager,
  findNodeHandle,
  Alert,
  Text
} from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate
} from 'react-native-reanimated';

import TextPrimary from 'components/typography/text-primary';
import TextSmall from 'components/typography/text-small';
import TextInput from 'components/form/text-input';
import DateInput from 'components/form/date-input';
import StyledFastImage from 'components/styled/fast-image';
import ImagePickerContainer from 'components/image-picker';
import IconButton from 'components/icon-button';

import CloseIcon from 'assets/svgs/close.svg';

import { fillProfileSchema } from 'lib/validations/fill-profile';
import { getBirthdateAge, getDateForBirthdate } from 'lib/utils/date';
import useToggle from 'hooks/useToggle';

import type { FillProfileFormData } from 'types/form/fill-profile';
import type { Gender } from 'types/common/Gender';
import { IS_ANDROID } from 'lib/constants/platform';
import { requestCameraPermission } from 'lib/utils/camera';
import { requestStoragePermission } from 'lib/utils/permissions';
import { RESULTS, openSettings } from 'react-native-permissions';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import Toast from 'react-native-toast-message';

import ArrowDownIcon from 'assets/svgs/stepper/arrow_select.svg';
import StepIcon from 'assets/svgs/stepper/@.svg';
import { fillProfile } from 'services/user';
import { showErrorToast } from 'lib/utils/toast';
import Button from 'components/button';
import BtnSubmit from '../components/btn-submit';
import LoadingModal from 'components/modals/loading';

const maxDate = new Date();

interface Step1ProfileInfoProps {
  setIsSubmitting: (isSubmitting: boolean) => void;
  setData: (data: any) => void;
  profileData: any;
  setProfileData: (data: any) => void;
  user: any;
  setCurrentStep: (step: number | ((prev: number) => number)) => void;
}

const Step1_ProfileInfo = ({
  setIsSubmitting,
  setData,
  profileData,
  setProfileData,
  setCurrentStep,
  user
}: Step1ProfileInfoProps) => {
  const [dateOpen, toggleDateOpen] = useToggle(false);
  const [profilePhotoError, setProfilePhotoError] = useState(false);
  const [isGenderDropdownOpen, setIsGenderDropdownOpen] = useState(false);
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const genderSelectRef = useRef<View>(null);
  const [genderSelectPosition, setGenderSelectPosition] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    pageX: 0,
    pageY: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showImagePickerModal, setShowImagePickerModal] = useState(false);
  const arrowRotation = useSharedValue(0);
  const dropdownHeight = useSharedValue(0);
  const dropdownOpacity = useSharedValue(0);

  const dropdownAnimatedStyle = useAnimatedStyle(() => ({
    height: dropdownHeight.value,
    opacity: dropdownOpacity.value
  }));

  const measureGenderSelect = () => {
    if (IS_ANDROID) {
      const node = findNodeHandle(genderSelectRef.current);
      if (node) {
        UIManager.measure(node, (x, y, width, height, pageX, pageY) => {
          setGenderSelectPosition({ x, y, width, height, pageX, pageY });
        });
        return;
      }
    }
    if (genderSelectRef.current) {
      genderSelectRef.current.measure(
        (
          x: number,
          y: number,
          width: number,
          height: number,
          pageX: number,
          pageY: number
        ) => {
          if (
            !isNaN(x) &&
            !isNaN(y) &&
            !isNaN(width) &&
            !isNaN(height) &&
            !isNaN(pageX) &&
            !isNaN(pageY)
          ) {
            setGenderSelectPosition({ x, y, width, height, pageX, pageY });
          }
        }
      );
    }
  };

  const {
    control,
    setValue,
    setError,
    clearErrors,
    handleSubmit,
    formState: { errors },
    watch,
    trigger
  } = useForm<FillProfileFormData>({
    resolver: zodResolver(fillProfileSchema),
    defaultValues: {
      nickname: '',
      firstname: '',
      lastname: ''
    },
    mode: 'onSubmit'
  });
  useEffect(() => {
    if (profileData?.user) {
      if (!watch('nickname') && profileData.user.nickname) {
        setValue('nickname', profileData.user.nickname);
      }
      if (!watch('firstname') && profileData.user.firstname) {
        setValue('firstname', profileData.user.firstname);
      }
      if (!watch('lastname') && profileData.user.lastname) {
        setValue('lastname', profileData.user.lastname);
      }
      if (!watch('gender') && profileData.user.gender) {
        setValue('gender', profileData.user.gender);
      }
      if (!watch('birthdate') && profileData.user.birthdate) {
        setValue('birthdate', profileData.user.birthdate);
      }
      if (!watch('profile_photo') && profileData.user.profile_photo) {
        setValue('profile_photo', profileData.user.profile_photo);
      }
    }
  }, [profileData?.user, setValue, watch]);

  useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name && profileData?.user) {
        setProfileData((prev: any) => ({
          user: { ...prev.user, [name]: (value as any)[name] }
        }));
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, profileData?.user, setProfileData]);


  const formData = useWatch({ control });

  const watchedValues = watch();

  const isFormValid = React.useMemo(() => {
    const hasRequiredFields =
      Boolean(watchedValues.nickname?.trim()) &&
      Boolean(watchedValues.firstname?.trim()) &&
      Boolean(watchedValues.lastname?.trim()) &&
      Boolean(watchedValues.gender) &&
      Boolean(watchedValues.birthdate) &&
      Boolean(watchedValues.profile_photo?.uri);
    return hasRequiredFields;
  }, [watchedValues]);


  useEffect(() => {
    const timer = setTimeout(() => {
      measureGenderSelect();
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  const arrowAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          rotate: `${interpolate(arrowRotation.value, [0, 1], [0, 180])}deg`
        }
      ]
    };
  });

  const handleImagePicker = useCallback(() => {

    setShowImagePickerModal(true);
  }, []);

  const handleChooseCameraOrGallery = useCallback(async (type: 'camera' | 'gallery') => {
    setShowImagePickerModal(false);
    
    try {
      // Request camera permission for camera
      if (type === 'camera' && IS_ANDROID) {
        await requestCameraPermission();
      }
      
      // Request storage/photo library permission for gallery
      if (type === 'gallery') {
        const permissionResult = await requestStoragePermission();
        if (permissionResult && permissionResult !== RESULTS.GRANTED) {
          if (permissionResult === RESULTS.BLOCKED) {
            Alert.alert(
              'Permission Required',
              'Photo library permission is blocked. Please enable it in Settings to select images.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: () => openSettings() }
              ]
            );
          } else {
            Toast.show({
              type: 'error',
              text1: 'Photo library permission is required to select images'
            });
          }
          return;
        }
      }

      const launchFunc = type === 'camera' ? launchCamera : launchImageLibrary;
      
      const result = await launchFunc({
        mediaType: 'photo',
        presentationStyle: 'fullScreen',
        quality: 0.8,
        maxWidth: 1024,
        maxHeight: 1024
      });

      console.log('Image picker result:', result);
      const firstFile = result?.assets?.[0];
      console.log('First file:', firstFile);
      
      if (firstFile) {
        setProfilePhotoError(false);
        clearErrors('profile_photo');

        setValue('profile_photo', firstFile, {
          shouldValidate: true,
          shouldDirty: true,
          shouldTouch: true
        });

        setProfileData((prev: any) => ({
          user: { ...prev.user, profile_photo: firstFile }
        }));

        await trigger('profile_photo');

      } else if (!result.didCancel) {
        console.log('No file selected and not cancelled');
        Toast.show({
          type: 'error',
          text1: 'This file can not be selected'
        });
      }

      if (result.errorCode) {
        Toast.show({
          type: 'error',
          text1: 'Camera can not be used in this device'
        });
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image: ' + (error as Error).message);
      Toast.show({
        type: 'error',
        text1: 'Failed to select image'
      });
    }
  }, [setValue, setProfileData, trigger, clearErrors]);



  const handleDateConfirm = useCallback(
    async (date: Date) => {
      setValue('birthdate', date, {
        shouldValidate: true,
        shouldDirty: true,
        shouldTouch: true
      });
      toggleDateOpen();

      await trigger('birthdate');
    },
    [setValue, toggleDateOpen, trigger]
  );

  const handleGenderDropdownPress = useCallback(() => {
    const newState = !isGenderDropdownOpen;
    setIsGenderDropdownOpen(newState);

    if (newState) {
      measureGenderSelect();

      setTimeout(
        () => {
          setShowGenderDropdown(true);
          dropdownOpacity.value = withTiming(1, { duration: 200 });
          dropdownHeight.value = withTiming(110, { duration: 350 });
        },
        IS_ANDROID ? 100 : 50
      );
    } else {
      dropdownHeight.value = withTiming(0, { duration: 350 });
      dropdownOpacity.value = withTiming(0, { duration: 200 });
      setTimeout(() => setShowGenderDropdown(false), 350);
    }
    arrowRotation.value = withTiming(newState ? 1 : 0, { duration: 300 });
  }, [isGenderDropdownOpen, arrowRotation, dropdownHeight, dropdownOpacity]);

  const handleGenderSelectPress = useCallback(
    async (value: Gender) => {
      if (watch('gender') !== value) {
        setValue('gender', value, {
          shouldValidate: true,
          shouldDirty: true,
          shouldTouch: true
        });
        await trigger('gender');
      }
      setIsGenderDropdownOpen(false);
      dropdownHeight.value = withTiming(0, { duration: 350 });
      dropdownOpacity.value = withTiming(0, { duration: 200 });
      arrowRotation.value = withTiming(0, { duration: 300 });
      setTimeout(() => setShowGenderDropdown(false), 350);
    },
    [watch, setValue, trigger, arrowRotation, dropdownHeight, dropdownOpacity]
  );

  const closeGenderDropdown = useCallback(() => {
    setIsGenderDropdownOpen(false);
    dropdownHeight.value = withTiming(0, { duration: 350 });
    dropdownOpacity.value = withTiming(0, { duration: 200 });
    arrowRotation.value = withTiming(0, { duration: 300 });
    setTimeout(() => setShowGenderDropdown(false), 350);
  }, [arrowRotation, dropdownHeight, dropdownOpacity]);

  useEffect(() => {
    if (!isGenderDropdownOpen && showGenderDropdown) {
      const timer = setTimeout(() => {
        setShowGenderDropdown(false);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [isGenderDropdownOpen, showGenderDropdown]);

  const handleRemoveBirhtdate = () => {
    setValue('birthdate', undefined as any, {
      shouldValidate: false,
      shouldDirty: true
    });
  };

  const handleContinue = handleSubmit(
    async (data: FillProfileFormData) => {
      setIsLoading(true);
      setProfilePhotoError(false);

      if (user.user) {
        setCurrentStep(prev => prev + 1);
        setIsLoading(false);
        return;
      }

      const requestFormData = new FormData();

      if (data.profile_photo) {
        const fileWithName = {
          ...data.profile_photo,
          name: data.profile_photo.fileName
        };

        requestFormData.append('profile_photo', fileWithName);
      }
      requestFormData.append(
        'data',
        JSON.stringify({
          nickname: data.nickname,
          username: `${data.firstname} ${data.lastname}`,
          gender: data.gender,
          birthdate: data.birthdate ? getDateForBirthdate(data.birthdate) : null
        })
      );
      const defaultData = {
        nickname: data?.nickname,
        firstname: data?.firstname,
        lastname: data?.lastname,
        gender: data?.gender,
        birthdate: data?.birthdate,
        profile_photo: data?.profile_photo
      };

      setProfileData(() => ({ user: defaultData }));

      try {
        const res = await fillProfile(requestFormData as any).then(res => {
          setCurrentStep(2);
          return res;
        });

        setIsSubmitting(false);

        if (res.user) {
          setData({ user: res?.user });
        } else {
          showErrorToast();

          return;
        }
      } catch (error) {
        showErrorToast((error as any)?.response?.data?.error);
        setIsSubmitting(false);
        console.log('error', (error as any).response?.data);
      } finally {
        setIsLoading(false);
      }
    },
    errors => {
      console.log('Form validation errors:', errors);
      setIsLoading(false);
      
      // Set profile photo error state if validation failed for profile photo
      if (errors.profile_photo) {
        setProfilePhotoError(true);
      }
      
      // Show toast with first error message
      const firstError = Object.values(errors)[0];
      if (firstError?.message) {
        Toast.show({
          type: 'error',
          text1: firstError.message as string
        });
      }
    }
  );

  return (
    <>
      {isLoading && <LoadingModal />}
      <View className='flex-1 justify-between'>
        <View className='flex-1 items-center'>
          <View className='w-full relative'>
            <Controller
              control={control}
              name='profile_photo'
              render={({ field: { value } }) => (
                <TouchableOpacity
                  onPress={handleImagePicker}
                  className={`self-center ${
                    profilePhotoError ? 'mb-2' : 'mb-8'
                  } mt-6 relative`}>
                  <View className='w-32 h-32 rounded-full bg-gray-600 items-center justify-center overflow-hidden'>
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
                    <Text className='text-black text-lg'>+</Text>
                  </View>
                </TouchableOpacity>
              )}
            />

            {(profilePhotoError || errors.profile_photo) && (
              <TextSmall className='text-red  text-center mb-2 absolute bottom-[-25px] left-[28%]'>
                {errors.profile_photo?.message || 'Profile photo is required'}
              </TextSmall>
            )}
          </View>
          <View className='w-full relative'>
            <Controller
              control={control}
              name='nickname'
              render={({ field: { onChange, value } }) => (
                <TextInput
                  name='nickname'
                  control={control}
                  value={value}
                  placeholder='nearishere'
                  label='Nickname'
                  className='pl-8'
                  labelClassName='text-left text-txt-dm-secondary'
                  wrapperClassName={`bg-[#181A2A] ${errors.nickname ? 'border-red-500' : 'border-gray-600'}`}
                  selectionColor='red'
                  onChangeText={text => {
                    onChange(text);
                    setProfileData((prev: any) => ({
                      user: { ...prev.user, nickname: text }
                    }));
                  }}
                  onBlur={() => {
                    trigger('nickname');
                  }}
                />
              )}
            />

            <View
              className='absolute left-4 bottom-7 flex-row items-center'
              pointerEvents='box-none'>
              <Text className='text-[#FFFFFFCC] text-lg'>@</Text>
            </View>

            {errors.nickname && (
              // ✅ This message will automatically show if nickname > 25 chars (Zod validation)
              <TextSmall className=' text-red-5 text-left absolute bottom-[-9px]'>
                {errors.nickname?.message}
              </TextSmall>
            )}
          </View>
          <View className='w-full relative mt-1'>
            <Controller
              control={control}
              name='firstname'
              render={({ field: { onChange, value } }) => (
                <TextInput
                  name='firstname'
                  control={control}
                  value={value}
                  placeholder='Enter first name'
                  label='First name'
                  labelClassName='text-left text-txt-dm-secondary'
                  wrapperClassName={`bg-[#181A2A] ${errors.firstname ? 'border-red-500' : 'border-gray-600'}`}
                  selectionColor='red'
                  onChangeText={text => {
                    onChange(text);
                    setProfileData((prev: any) => ({
                      user: { ...prev.user, firstname: text }
                    }));
                  }}
                  onBlur={() => {
                    trigger('firstname');
                  }}
                />
              )}
            />

            {errors.firstname && (
              // ✅ This message will automatically show if firstname > 25 chars (Zod validation)
              <TextSmall className=' text-red-5 text-left absolute bottom-[-11px]'>
                {errors.firstname?.message}
              </TextSmall>
            )}
          </View>
          <View className='w-full relative mt-1'>
            <Controller
              control={control}
              name='lastname'
              render={({ field: { onChange, value } }) => (
                <TextInput
                  name='lastname'
                  control={control}
                  value={value}
                  placeholder='Enter last name'
                  label='Last name'
                  labelClassName='text-left text-txt-dm-secondary'
                  wrapperClassName={`bg-[#181A2A] ${errors.lastname ? 'border-red-500' : 'border-gray-600'}`}
                  selectionColor='red'
                  onChangeText={text => {
                    onChange(text);
                    setProfileData((prev: any) => ({
                      user: { ...prev.user, lastname: text }
                    }));
                  }}
                  onBlur={() => {
                    trigger('lastname');
                  }}
                />
              )}
            />

            {errors.lastname && (
              // ✅ This message will automatically show if lastname > 25 chars (Zod validation)
              <TextSmall className=' text-red text-left absolute bottom-[-11px]'>
                {errors.lastname?.message}
              </TextSmall>
            )}
          </View>
          <View className='flex-row space-x-2 gap-2 items-start mb-3 mt-3 bg-[#12131f]'>
            <View className='flex-1'>
              <TextPrimary className='text-left text-txt-dm-secondary'>
                Gender
              </TextPrimary>
              <View
                ref={genderSelectRef}
                onLayout={event => {
                  const { x, y, width, height } = event.nativeEvent.layout;
                  setGenderSelectPosition({
                    x,
                    y,
                    width,
                    height,
                    pageX: x,
                    pageY: y
                  });
                }}>
                <Controller
                  control={control}
                  name='gender'
                  render={({ field: { onChange, value } }) => (
                    <TouchableOpacity
                      onPress={() => {
                        handleGenderDropdownPress();
                      }}
                      className={`flex-1 flex-col items-center border rounded-2xl justify-center h-14 p-4 bg-[#1A1B2B] ${
                        errors.gender
                          ? 'border-red-500'
                          : 'border-brdr-primary-lm'
                      }`}>
                      <View className='flex-row items-center justify-between w-full'>
                        <TextPrimary
                          className={`capitalize text-txt-dm-secondary`}>
                          {watch('gender') ||
                            profileData.user?.gender ||
                            'Select'}
                        </TextPrimary>
                        <Animated.View
                          style={arrowAnimatedStyle}
                          className='items-center justify-cente'>
                          <ArrowDownIcon />
                        </Animated.View>
                      </View>
                    </TouchableOpacity>
                  )}
                />
              </View>
              {errors.gender && (
                <TextSmall className='text-red text-left mt-1'>
                  {errors.gender.message}
                </TextSmall>
              )}
              <Modal
                visible={showGenderDropdown}
                transparent={true}
                animationType='fade'
                onRequestClose={closeGenderDropdown}
                statusBarTranslucent={IS_ANDROID}>
                <Pressable 
                  className='flex-1 bg-black/50 items-start justify-end pb-40 pl-4'
                  onPress={closeGenderDropdown}
                >
                  <View className='bg-gray-800 rounded-lg w-36 overflow-hidden'>
                    <TouchableOpacity
                      onPress={() => handleGenderSelectPress('male')}
                      className='py-5 px-4 border-b border-gray-600'
                    >
                      <TextPrimary className='text-white text-center'>Male</TextPrimary>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleGenderSelectPress('female')}
                      className='py-5 px-4'
                    >
                      <TextPrimary className='text-white text-center'>Female</TextPrimary>
                    </TouchableOpacity>
                  </View>
                </Pressable>
              </Modal>
            </View>

            {/* Image Picker Modal */}
            <Modal
              visible={showImagePickerModal}
              transparent={true}
              animationType='fade'
              onRequestClose={() => setShowImagePickerModal(false)}
              statusBarTranslucent={IS_ANDROID}>
              <Pressable 
                className='flex-1 bg-black/50 items-center justify-center'
                onPress={() => setShowImagePickerModal(false)}
              >
                <View className='bg-gray-800 rounded-lg w-64 overflow-hidden'>
                  <TouchableOpacity
                    onPress={() => handleChooseCameraOrGallery('camera')}
                    className='py-5 px-4 border-b border-gray-600'
                  >
                    <TextPrimary className='text-white text-center'>Take a photo</TextPrimary>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleChooseCameraOrGallery('gallery')}
                    className='py-5 px-4 border-b border-gray-600'
                  >
                    <TextPrimary className='text-white text-center'>Choose from gallery</TextPrimary>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setShowImagePickerModal(false)}
                    className='py-5 px-4'
                  >
                    <TextPrimary className='text-white text-center'>Cancel</TextPrimary>
                  </TouchableOpacity>
                </View>
              </Pressable>
            </Modal>

            <View className='flex-1 relative'>
              <TextPrimary className='text-left text-txt-dm-secondary'>
                Date of Birth
              </TextPrimary>
              <Controller
                control={control}
                name='birthdate'
                render={({ field: { onChange, value } }) => (
                  <DateInput
                    open={dateOpen}
                    date={
                      formData?.birthdate ??
                      profileData.user?.birthdate ??
                      maxDate
                    }
                    selectedDate={
                      formData?.birthdate ??
                      profileData.user?.birthdate ??
                      maxDate
                    }
                    maximumDate={maxDate}
                    onCancel={toggleDateOpen}
                    onConfirm={handleDateConfirm}
                    togglePicker={toggleDateOpen}
                    endIcon={
                      formData?.birthdate ? (
                        <IconButton
                          onPress={handleRemoveBirhtdate}
                          className='mr-2'>
                          <CloseIcon />
                        </IconButton>
                      ) : undefined
                    }
                    wrapperClassname='bg-[#1A1B2B]'
                  />
                )}
              />

              {errors.birthdate && (
                <TextSmall className='text-red text-left mt-1'>
                  {errors.birthdate?.message}
                </TextSmall>
              )}
            </View>
          </View>
        </View>
        <BtnSubmit
          handleContinue={() => handleContinue()}
          // disabled={!isFormValid}
          title='Continue'
          className='bg-[#d 6334e]'
        />
      </View>
    </>
  );
};

export default Step1_ProfileInfo;
