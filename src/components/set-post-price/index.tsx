import { BottomSheetModal } from '@gorhom/bottom-sheet';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import TogglePrice from 'components/toggle-price';
import { useCallback, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

interface SetPostPrice {
  sheetRef: React.RefObject<BottomSheetModal> | null;
}

function SetPostPrice({ sheetRef }: SetPostPrice) {
  const [price, setPrice] = useState(0);

  const handleCloseSheet = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, [sheetRef]);

  function handleChangePrice(newValue: string) {
    const numericValue = parseFloat(newValue.replace(/[^0-9.]/g, ''));
    if (!isNaN(numericValue)) {
      setPrice(numericValue);
    } else {
      setPrice(0);
    }
  }

  function handlePlusOrMinus(operation: '+' | '-') {
    setPrice(
      operation === '+'
        ? price + 5
        : operation === '-' && price > 5
        ? price - 5
        : price
    );
  }

  return (
    <ActionSheet ref={sheetRef} height={275} isLine>
      <View className='flex-row items-center justify-between pt-6 px-4'>
        <View>
          <Text className='font-inter text-base font-normal text-lm-primary'>
            Set price
          </Text>
          <Text className='font-inter text-xs font-normal text-gray-1'>
            Set a price to view your content
          </Text>
        </View>
        <TogglePrice
          value={price}
          handleChange={handleChangePrice}
          handlePlusOrMinus={handlePlusOrMinus}
        />
      </View>
      <TouchableOpacity className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-[65px]'>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          APPLY
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className='rounded-lg justify-center items-center h-[49px] mx-4 mt-2'
        onPress={handleCloseSheet}>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          Cancel
        </Text>
      </TouchableOpacity>
    </ActionSheet>
  );
}

export default SetPostPrice;
