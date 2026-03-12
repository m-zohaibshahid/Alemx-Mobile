import React, { useMemo, useState, useCallback } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Text
} from 'react-native';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Asset, launchImageLibrary } from 'react-native-image-picker';
import { useAppToast } from 'wallet/common/components/AppToast/useAppToast';
import useUser from 'store/user';
import { showErrorToast } from 'lib/utils/toast';
import { bytesToKB } from 'lib/utils/bytes-to-kb';
import { contactFormSchema } from 'lib/validations/contact-form';

import IconButton from 'components/icon-button';
import Caption from 'components/typography/caption';
import LoadingModal from 'components/modals/loading';
import TextPrimary from 'components/typography/text-primary';

import useContactSupport from 'services/contact/use-contact-support';
import TextInputMultiline from 'components/form/text-input/multiline';

import type { ContactFormData } from 'types/form/contact-form';
import type { MyProfileStackScreenProps } from 'types/navigation';

import PlusIcon from 'assets/svgs/plus.svg';
import CloseIcon from 'assets/svgs/close.svg';
import AttachIcon from 'assets/svgs/attachment.svg';
import ScreenHeader from 'components/screen-header';
import ArrowIcon from 'assets/svgs/arrow-down.svg';

type CustomAsset = Asset & {
  uid: number;
};

const CONTACT_FORM_ISSUES = [
  { id: '1', title: 'Account Issues', issue: 'Problems with login, registration, or account settings.' },
  { id: '2', title: 'Technical Support', issue: 'Help with app crashes, bugs, or other technical difficulties.' },
  { id: '3', title: 'Security Concerns', issue: 'Reporting security vulnerabilities or suspicious activity.' },
  { id: '4', title: 'Referral Program', issue: 'Issues related to referrals or referral bonuses.' },
  { id: '5', title: 'Rewards and Bonuses', issue: 'Issues with receiving or redeeming rewards, bonuses, or tokens.' },
  { id: '6', title: 'App Performance', issue: 'Concerns about app speed, loading times, or general performance.' },
  { id: '7', title: 'Other', issue: 'Any issues not covered by the above categories.' }
] as const;

const fileMargin = 12;
const screenHorizontalPadding = 20;
const width = Dimensions.get('screen').width;

function ContactFormScreen({
  navigation
}: MyProfileStackScreenProps<'ContactForm'>) {
  const user = useUser(state => state.user);
  const [files, setFiles] = useState<CustomAsset[]>([]);
  const fileWidth = (width - screenHorizontalPadding * 2 - fileMargin) / 2;
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedPlaceholder, setSelectedPlaceholder] = useState('');
  const {
    control,
    setValue,
    handleSubmit,
    formState: { isValid }
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema)
  });

  const { mutate: sendContactEmail, isPending } = useContactSupport();
  const {showSuccess, showError} = useAppToast();
  const formData = useWatch({ control });
  const selectedIssue = formData.issue;

  const selectedIssueName = useMemo(
    () =>
      selectedIssue
        ? CONTACT_FORM_ISSUES.find(issue => issue.id === selectedIssue)?.issue
        : '',
    [selectedIssue]
  );

  const handleImageSelect = useCallback(async () => {
    try {
      const { assets, errorCode } = await launchImageLibrary({
        mediaType: 'photo',
        presentationStyle: 'fullScreen',
        maxWidth: 500,
        maxHeight: 500,
        quality: 0.8,
        selectionLimit: 3 - files.length
      });

      if (assets && assets.length > 0) {
        const newFiles = assets
          ?.filter(asset => asset && asset.width && asset.height)
          .map(asset => {
            return {
              uid: Math.floor(Math.random() * Date.now()),
              ...asset
            };
          });

        setFiles(preFiles => {
          return [...preFiles, ...(newFiles ?? [])];
        });
      }

      if (errorCode) {
        showErrorToast('Camera can not be used in this device');
      }
    } catch (err) {
      console.warn(err);
    }
  }, [files]);

  const handleIssueSelect = useCallback(
    (id: string) => {
      setValue('issue', id, { shouldValidate: true });
      const item = CONTACT_FORM_ISSUES.find(i => i.id === id);
      if (item) setSelectedPlaceholder(item.title);
      setIsDropdownOpen(false);
    },
    [setValue]
  );

  function handleDeleteFile(uid: number) {
    const newFiles = files.filter(file => file.uid != uid);

    setFiles(newFiles);
  }

  function handleSeeImage(uri: string) {
    navigation.navigate('ImageGallery', {
      images: [uri]
    });
  }

  function handleSend(data: ContactFormData) {
    if (files.length === 0) {
      showError('Please attach at least one file');
      return;
    }
    const formData = new FormData();

    const contactData = {
      issue: selectedIssueName!,
      message: data.message,
      email: user?.email!
    };

    if (files.length > 0) {
      files.forEach(file => {
        formData.append('files', {
          ...file,
          name: file?.fileName
        });
      });
    }

    formData.append('data', JSON.stringify(contactData));

    sendContactEmail(formData, {
      onSuccess: () => {
        setValue('issue', '');
        setValue('message', '');
        showSuccess('Message sent successfully');
        if (files) {
          setFiles([]);
        }

        navigation.navigate('Profile', {
          sentContactEmail: true
        });
      },
      onError: () => {
        showErrorToast();
      }
    });
  }

  function handleCancel() {
    navigation.goBack();
  }

  const toggleDropdown = useCallback(() => {
    setIsDropdownOpen(prev => !prev);
  }, []);

  return (
    <>
      {isPending && <LoadingModal />}
      <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
        <ScreenHeader
          title='Contact Support'
          rightElement={<View className='w-[32px]' />}
          st='flex-row justify-between'
          textStyles='text-center'
        />
        <ScrollView
          className='flex-1'
          bounces={false}
          showsVerticalScrollIndicator={false}>
          <View
            className='flex-1'
            style={{ paddingHorizontal: screenHorizontalPadding }}>
            <Text className='font-inter text-xs font-normal text-center mx-10 mt-4 text-gray-1'>
              We're here to help. Please fill out the form below, and our
              support team will get back to you as soon as possible.
            </Text>
            <Text className='font-inter text-xs font-normal text-gray-5 mb-2 mt-12'>
              Issue
            </Text>
            <TouchableOpacity
              className={`h-12 bg-primary-bg border ${
                isDropdownOpen ? 'border-red' : 'border-gray-2'
              } rounded-lg pl-5 pr-4 flex-row justify-between items-center`}
              onPress={toggleDropdown}
              activeOpacity={0.8}>
              <Text
                className={`font-inter text-sm font-normal ${
                  selectedPlaceholder ? 'text-lm-primary' : 'text-gray-12'
                }`}>
                {selectedPlaceholder || 'Select ...'}
              </Text>
              <View style={{ transform: [{ rotate: isDropdownOpen ? '180deg' : '0deg' }] }}>
                <ArrowIcon color='#CDD0DB' />
              </View>
            </TouchableOpacity>
            {isDropdownOpen && (
              <View className='mt-1.5 rounded-lg bg-primary-bg border border-gray-2 overflow-hidden' style={{ maxHeight: 350 }}>
                <ScrollView
                  className='pt-5 px-4 pb-8'
                  nestedScrollEnabled
                  keyboardShouldPersistTaps='handled'
                  showsVerticalScrollIndicator={true}>
                  {CONTACT_FORM_ISSUES.map((item, index) => (
                    <TouchableOpacity
                      key={item.id}
                      onPress={() => handleIssueSelect(item.id)}
                      className={`border-b border-blue-6 ${index === CONTACT_FORM_ISSUES.length - 1 ? 'mb-8' : 'mb-6'}`}
                      activeOpacity={0.7}>
                      <Text className='font-inter text-xs font-normal text-lm-primary'>
                        {item.title}
                      </Text>
                      <Text className='font-inter text-xs font-normal text-gray-1 pl-2.5 mt-4 mb-3'>
                        {item.issue}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
            <TextInputMultiline
              name='message'
              label='Message'
              control={control}
              className='mb-5'
              st='mt-3'
            />
            <Text className='font-inter text-xs font-normal text-gray-5 mb-2'>
              Attach file (required)
            </Text>
            <View className='flex-row flex-wrap h-[130px]'>
              {files.map((file, index) => (
                <TouchableOpacity
                  key={file.uid}
                  style={{
                    width: fileWidth,
                    marginLeft: index === 1 ? fileMargin / 2 : 0,
                    marginRight: index === 0 ? fileMargin / 2 : 0
                  }}
                  onPress={() => handleSeeImage(file.uri!)}
                  className='h-12 flex-row items-center px-2 mb-4 border rounded-md border-brdr-primary-lm'>
                  <AttachIcon width={20} height={20} />
                  <View className='flex-1 px-1 pl-[10px]'>
                    <TextPrimary numberOfLines={1} className='text-xs'>
                      {file.fileName}
                    </TextPrimary>
                    <Caption className='uppercase text-[11px]'>
                      {file.type?.split('/')?.[1]}
                      {`, ${bytesToKB(file.fileSize!)} KB`}
                    </Caption>
                  </View>
                  <IconButton onPress={() => handleDeleteFile(file.uid)}>
                    <CloseIcon width={16} height={16} />
                  </IconButton>
                </TouchableOpacity>
              ))}
              {files.length < 3 && (
                <TouchableOpacity
                  onPress={handleImageSelect}
                  className='w-12 h-12 items-center justify-center border border-dashed rounded border-brdr-primary-lm'>
                  <PlusIcon width={12} height={12} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </ScrollView>
        <TouchableOpacity
          className={`rounded-lg justify-center items-center h-[49px] mx-4 mt-9 ${!isValid || files.length === 0 ? 'bg-gray-4' : 'bg-red-1'}`}
          disabled={!isValid || files.length === 0}
          onPress={handleSubmit(handleSend)}>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            SEND
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className='rounded-lg justify-center items-center h-[49px] mx-4 mt-2'
          onPress={handleCancel}>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            Cancel
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    </>
  );
}

export default ContactFormScreen;
