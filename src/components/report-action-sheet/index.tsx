import { useCallback, useState } from 'react';
import {
  Dimensions,
  Text,
  View,
  ScrollView,
  TouchableOpacity
} from 'react-native';
import {
  BottomSheetModal,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import ActionSheetScroll from 'components/bottom-sheets/action-sheet-scroll';

interface ReportActionSheetProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  handleSendReport: (value: string) => void;
  onCancel?: () => void;
  renderAsModal?: boolean;
  onCloseModal?: () => void;
}

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

const reasons = [
  `I don't like this`,
  'Harassment or unwanted contact',
  'Suicide, self-harm, or eating disorders',
  'Violence, hatred, or exploitation',
  'Sale or advertisement of restricted goods',
  'Depiction of nudity or sexual actions',
  'Fraud, deception, or spam',
  'False information'
] as const;

function ReportActionSheet({
  sheetRef,
  handleSendReport,
  onCancel,
  renderAsModal = false,
  onCloseModal
}: ReportActionSheetProps) {
  const [reason, setReason] = useState<(typeof reasons)[number] | null>(null);

  const handleCloseMenuSheet = useCallback(() => {
    if (renderAsModal && onCloseModal) {
      onCloseModal();
    } else {
      sheetRef?.current?.dismiss();
    }
    setReason(null);
    if (onCancel) {
      onCancel();
    }
  }, [sheetRef, onCancel, renderAsModal, onCloseModal]);

  function handleClickReason(value: string) {
    console.log('Reason clicked:', value);
    console.log('Current reason:', reason);
    if (value === reason) {
      setReason(null);
      console.log('Reason deselected');
    } else {
      setReason(value as typeof reason);
      console.log('Reason selected:', value);
    }
  }

  const ScrollComponent = renderAsModal ? ScrollView : BottomSheetScrollView;

  const content = (
    <View className='flex-1'>
      <Text className='font-inter font-normal text-2xl text-lm-primary text-center mt-5'>
        Reason for report
      </Text>
      <Text className='font-inter font-light text-base text-gray-11 text-center mx-[35px] mt-4'>
        Select the reason why you want to report this content
      </Text>

      <ScrollComponent
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingVertical: 20, paddingHorizontal: 16 }}
      >
        {reasons.map((item, index) => (
          <TouchableOpacity
            key={index}
            activeOpacity={0.7}
            onPress={() => handleClickReason(item)}>
            <View
              pointerEvents="none"
              className={`bg-dm-primary h-16 mb-2 justify-center px-4 border ${reason === item ? 'border-red-1' : 'border-gray-2'} rounded-lg`}
            >
              <Text className='font-inter font-light text-sm text-lm-primary'>
                {item}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollComponent>

      <View className='mt-3'>
        <TouchableOpacity
          activeOpacity={0.7}
          disabled={!reason}
          onPress={() => {
            if (reason) {
              console.log('UPDATE button pressed with reason:', reason);
              handleSendReport(reason);
              handleCloseMenuSheet();
            }
          }}>
          <View
            pointerEvents="none"
            className={`rounded-lg justify-center items-center h-[49px] mx-4 ${reason ? 'bg-red-1' : 'bg-gray-2'}`}
          >
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              UPDATE
            </Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleCloseMenuSheet}>
          <View
            pointerEvents="none"
            className='rounded-lg justify-center items-center h-[49px] mx-4 mt-2 mb-7 bg-gray-2'
          >
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              Cancel
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (renderAsModal) {
    return (
      <View className='flex-1 bg-[rgba(36,36,57,1)]'>
        {/* Modal Header */}
        <View className='flex-row items-center justify-between px-4 py-4 border-b border-gray-2'>
          <TouchableOpacity onPress={handleCloseMenuSheet} className='p-2'>
            <Text className='text-lm-primary text-lg'>✕</Text>
          </TouchableOpacity>
          <Text className='text-lg font-semibold text-lm-primary'>Report</Text>
          <View className='w-10' />
        </View>
        {content}
      </View>
    );
  }

  return (
    <ActionSheetScroll
      ref={sheetRef}
      height={sheetHeight}
      isLine
      onSheetClose={() => {
        setReason(null);
        onCancel?.();
      }}
      bg='rgba(36, 36, 57, 1)'>
      {content}
    </ActionSheetScroll>
  );

}

export default ReportActionSheet;
