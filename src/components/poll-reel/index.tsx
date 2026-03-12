import {
  createRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  View,
  Dimensions,
  TouchableOpacity,
  Text,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import DatePicker from 'react-native-date-picker';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import IconButton from 'components/icon-button';
import CancelPollReel from 'components/cancel-poll-reel';
import { ReelCreateData } from 'navigation/screens/add-reel';
import PlusIcon from 'assets/svgs/plus.svg';
import MinusIcon from 'assets/svgs/minus-reel.svg';
import SuccessIcon from 'assets/svgs/success-reels.svg';
import ArrowBottom from 'assets/svgs/arrow-down.svg';
import { formatReelPublishDate } from 'lib/utils/date';
import { showSuccessToast } from 'lib/utils/toast';

interface PollReelProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  reel: ReelCreateData;
  setReel: (value: ReelCreateData) => void;
}

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

function PollReel({ sheetRef, reel, setReel }: PollReelProps) {
  const [tempQuestion, setTempQuestion] = useState('');
  const [tempVariants, setTempVariants] = useState<string[]>([]);
  const [tempSettings, setTempSettings] = useState<{
    anonymousPoll: boolean;
    multipleAnswers: boolean;
    disableVoteChange: boolean;
    endTime: null | Date;
  }>({
    anonymousPoll: false,
    multipleAnswers: false,
    disableVoteChange: false,
    endTime: null
  });
  const [isOpenDatePicker, setIsOpenDatePicker] = useState(false);
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const scrollRef = useRef<ScrollView | null>(null);

  const handleSheetDismiss = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, []);

  const handleRemoveVariant = (index: number) => {
    setTempVariants(prev => prev.filter((_, i) => i !== index));
  };

  function handleAddPoll() {
    if (tempQuestion && tempVariants?.length >= 2) {
      showSuccessToast('Poll added successfully');
      setReel({
        ...reel,
        poll: {
          question: tempQuestion,
          variants: [...tempVariants],
          anonymousPoll: tempSettings.anonymousPoll,
          multipleAnswers: tempSettings.multipleAnswers,
          disableVoteChange: tempSettings.disableVoteChange,
          endTime: tempSettings.endTime ? new Date(tempSettings.endTime) : null
        }
      });
      handleSheetDismiss();
    }
  }

  function handleCustomCancel() {
    setIsVisibleNotice(false);
    handleSheetDismiss();

    if (reel.poll) {
      setTempQuestion(reel?.poll?.question || '');
      setTempVariants(reel?.poll?.variants || []);
      setTempSettings({
        anonymousPoll: !!reel?.poll?.anonymousPoll,
        multipleAnswers: !!reel?.poll?.multipleAnswers,
        disableVoteChange: !!reel?.poll?.disableVoteChange,
        endTime: reel?.poll?.endTime || null
      });
    } else {
   
      setTempQuestion('');
      setTempVariants([]);
      setTempSettings({
        anonymousPoll: false,
        multipleAnswers: false,
        disableVoteChange: false,
        endTime: null
      });
    }
  }

  function handleAddNewVariant() {
    setTempVariants(prev => [...prev, `Variant ${prev.length + 1}`]);
  }

  useEffect(() => {
    if (reel.poll) {
      setTempQuestion(reel.poll?.question || '');
      setTempVariants(reel.poll?.variants || []);
      setTempSettings({
        anonymousPoll: !!reel.poll.anonymousPoll,
        multipleAnswers: !!reel.poll.multipleAnswers,
        disableVoteChange: !!reel.poll.disableVoteChange,
        endTime: reel.poll.endTime || null
      });
    } else {
      setTempQuestion('');
      setTempVariants([]);
      setTempSettings({
        anonymousPoll: false,
        multipleAnswers: false,
        disableVoteChange: false,
        endTime: null
      });
    }
  }, [reel]);

  return (
    <ActionSheet
      ref={sheetRef}
      height={sheetHeight}
      bg='rgba(19, 20, 32, 1)'
      btnClose
      title='Add poll'
      handleBtnCustomClose={() => setIsVisibleNotice(true)}>
      <View className='flex-1 relative'>
        <TouchableOpacity className='absolute top-[-27px] right-0 z-10'>
          <Text
            className={`font-inter font-normal text-[17px] ${
              tempQuestion && tempVariants?.length >= 2
                ? 'text-lm-primary'
                : 'text-gray-21'
            }`}
            onPress={handleAddPoll}>
            Done
          </Text>
        </TouchableOpacity>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
        >
          <ScrollView
            ref={scrollRef}
            className='flex-1 relative'
            keyboardShouldPersistTaps='handled'
            contentContainerStyle={{ paddingBottom: 120 }}
          >
          <View className='mt-[32px]'>
            <View className='flex-row items-center justify-between'>
              <Text className='font-inter font-normal text-[13px] text-gray-22'>
                QUESTION
              </Text>
              <Text
                className={`font-inter font-normal text-[13px] ${
                  tempQuestion.length >= 70 ? 'text-[#ffa352]' : 'text-gray-22'
                }`}>
                {tempQuestion.length}/80
              </Text>
            </View>
            <TextInput
              value={tempQuestion}
              onChangeText={text => {
                if (text.length <= 80) {
                  setTempQuestion(text);
                }
              }}
              onFocus={() => {
                // Ensure question field is fully visible above keyboard
                scrollRef.current?.scrollTo({ y: 0, animated: true });
              }}
              placeholderTextColor='rgba(255,255,255,0.6)'
              className='p-2 font-inter font-normal text-[15px] text-lm-primary w-full py-[11px] px-3 border border-gray-2 bg-dm-primary rounded-xl mt-3'
              onStartShouldSetResponder={() => false}
              placeholder='Add poll theme'
            />
          </View>
          <View className='mt-[32px]'>
            <Text className='font-inter font-normal text-[13px] text-gray-22'>
              VARIANTS
            </Text>
            <View>
              {tempVariants?.map((item, index) => (
                <View className='flex-row items-center mt-3' key={index}>
                  <IconButton onPress={() => handleRemoveVariant(index)}>
                    <MinusIcon />
                  </IconButton>
                  <TextInput
                    value={item}
                    onChangeText={text => {
                      if (text.length <= 20) {
                        const updatedVariants = [...tempVariants];
                        updatedVariants[index] = text;
                        setTempVariants(updatedVariants);
                      }
                    }}
                    onFocus={() => {
                      // Scroll to bottom so the active variant input is visible above keyboard
                      scrollRef.current?.scrollToEnd({ animated: true });
                    }}
                    placeholderTextColor='rgba(255,255,255,0.6)'
                    className='p-2 font-inter font-normal text-[15px] text-lm-primary flex-1 py-[11px] px-3 border border-gray-2 bg-dm-primary rounded-xl ml-[8px]'
                    onStartShouldSetResponder={() => false}
                    placeholder={item}
                  />
                </View>
              ))}
              {tempVariants?.length < 10 && (
                <TouchableOpacity
                  className='mt-6 flex-row items-center'
                  onPress={handleAddNewVariant}>
                  <PlusIcon width={18} height={18} />
                  <Text className='ml-3 font-inter font-normal text-[15px] text-lm-primary'>
                    Add variant
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
          <View className='mt-[32px]'>
            <Text className='font-inter font-normal text-[13px] text-gray-22'>
              SETTINGS
            </Text>
            <View className='mt-[18px]'>
              <TouchableOpacity
                className='flex-row items-center'
                onPress={() => {
                  setTempSettings({
                    ...tempSettings,
                    anonymousPoll: !tempSettings.anonymousPoll
                  });
                }}>
                <View
                  className={`w-[22px] h-[22px] rounded-md border border-lm-primary ${
                    tempSettings.anonymousPoll &&
                    'border-red-8 bg-red-8 items-center justify-center'
                  }`}>
                  {tempSettings.anonymousPoll && (
                    <SuccessIcon width={15} height={15} />
                  )}
                </View>
                <Text className='ml-3 font-inter font-normal text-[15px] text-lm-primary'>
                  Anonymous poll
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className='flex-row items-center mt-[22px]'
                onPress={() => {
                  setTempSettings({
                    ...tempSettings,
                    multipleAnswers: !tempSettings.multipleAnswers
                  });
                }}>
                <View
                  className={`w-[22px] h-[22px] rounded-md border border-lm-primary ${
                    tempSettings.multipleAnswers &&
                    'border-red-8 bg-red-8 items-center justify-center'
                  }`}>
                  {tempSettings.multipleAnswers && (
                    <SuccessIcon width={15} height={15} />
                  )}
                </View>
                <Text className='ml-3 font-inter font-normal text-[15px] text-lm-primary'>
                  Multiple answers
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className='flex-row items-center mt-[22px]'
                onPress={() => {
                  setTempSettings({
                    ...tempSettings,
                    disableVoteChange: !tempSettings.disableVoteChange
                  });
                }}>
                <View
                  className={`w-[22px] h-[22px] rounded-md border border-lm-primary ${
                    tempSettings.disableVoteChange &&
                    'border-red-8 bg-red-8 items-center justify-center'
                  }`}>
                  {tempSettings.disableVoteChange && (
                    <SuccessIcon width={15} height={15} />
                  )}
                </View>
                <Text className='ml-3 font-inter font-normal text-[15px] text-lm-primary'>
                  Disable vote change
                </Text>
              </TouchableOpacity>
              {tempSettings.endTime ? (
                <TouchableOpacity
                  className='flex-row items-center justify-between py-[11px] px-3 border border-gray-2 bg-dm-primary rounded-xl h-[44px] mt-3'
                  onPress={() => setIsOpenDatePicker(true)}>
                  <Text className='text-gray-22 font-inter font-normal text-[16px]'>
                    {tempSettings.endTime &&
                      formatReelPublishDate(tempSettings.endTime)}
                  </Text>
                  <ArrowBottom color='white' />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  className='flex-row items-center mt-[22px]'
                  onPress={() => setIsOpenDatePicker(true)}>
                  <View className='w-[22px] h-[22px] rounded-md border border-lm-primary' />
                  <Text className='ml-3 font-inter font-normal text-[15px] text-lm-primary'>
                    Set end time
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
      <DatePicker
        modal
        open={isOpenDatePicker}
        date={tempSettings.endTime || new Date()}
        mode='datetime'
        onConfirm={selectedDate => {
          setIsOpenDatePicker(false);
          setTempSettings({
            ...tempSettings,
            endTime: selectedDate
          });
        }}
        onCancel={() => setIsOpenDatePicker(false)}
      />
      {isVisibleNotice && (
        <CancelPollReel
          isOpen={isVisibleNotice}
          setIsOpen={() => setIsVisibleNotice(false)}
          handleDelete={handleCustomCancel}
          title='Discard changes?'
          descr='If you return, changes will not be saved.'
          btnText='Discard'
        />
      )}
    </ActionSheet>
  );
}

export default PollReel;
