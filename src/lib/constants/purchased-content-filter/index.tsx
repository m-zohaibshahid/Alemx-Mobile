import { BottomSheetModal } from '@gorhom/bottom-sheet';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import { LegacyRef, useState } from 'react';
import { Text, View, TouchableOpacity } from 'react-native';
import { Calendar } from 'react-native-calendars';
import CallendarIcon from 'assets/svgs/calendar.svg';
import { formatFilterDate, getFormattedRecentChatDate } from 'lib/utils/date';
import MultiSlider from '@ptomasroos/react-native-multi-slider';

interface PurchasedContentFilterData {
  sheetRef: LegacyRef<BottomSheetModal>;
  handleClose: () => void;
}

export const CustomMarker = ({ currentValue }: { currentValue: number }) => (
  <View className='items-center mt-[25px]'>
    <View className='bg w-4 h-4 rounded-full bg-[#C11B17]' />
    <Text className='font-inter text-xs font-normal text-lm-primary mt-2'>
      {currentValue}
    </Text>
  </View>
);

function PurchasedContentFilter({
  sheetRef,
  handleClose
}: PurchasedContentFilterData) {
  const [selectedStartDate, setSelectedStartDate] = useState<string | null>(
    null
  );
  const [selectedEndDate, setSelectedEndDate] = useState<string | null>(null);
  const [isVisibleCalendar, setIsVisibleCalendar] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [sizeRange, setSizeRange] = useState([0, 1000]);

  function onDayPress(day: { dateString: string; timestamp: number }) {
    if (!selectedStartDate || (selectedStartDate && selectedEndDate)) {
      setSelectedStartDate(day.dateString);
      setSelectedEndDate(null);
    } else {
      if (new Date(day.dateString) > new Date(selectedStartDate)) {
        setSelectedEndDate(day.dateString);
      } else {
        setSelectedStartDate(day.dateString);
      }
    }
  }

  function getMarkedDates() {
    const markedDates: {
      [key: string]: {
        startingDay?: boolean;
        endingDay?: boolean;
        color: string;
        textColor: string;
      };
    } = {};

    if (selectedStartDate) {
      markedDates[selectedStartDate] = {
        startingDay: true,
        color: '#9A2337',
        textColor: 'white'
      };
    }

    if (selectedEndDate) {
      markedDates[selectedEndDate] = {
        endingDay: true,
        color: '#9A2337',
        textColor: 'white'
      };
    }

    if (selectedStartDate && selectedEndDate) {
      let startDate = new Date(selectedStartDate);
      let endDate = new Date(selectedEndDate);

      startDate.setDate(startDate.getDate() + 1);

      while (startDate < endDate) {
        const dateStr = startDate.toISOString().split('T')[0];
        markedDates[dateStr as string] = {
          color: '#522929',
          textColor: 'white'
        };
        startDate.setDate(startDate.getDate() + 1);
      }
    }

    return markedDates;
  }

  function handleOpenCalendar() {
    setIsVisibleCalendar(true);
  }

  function handleCLoseCalendar() {
    setIsVisibleCalendar(false);
    setSelectedStartDate(null);
    setSelectedEndDate(null);
  }

  function handleConfirmCalendar() {
    setIsVisibleCalendar(false);
  }

  return (
    <ActionSheet ref={sheetRef} height={570} isLine bg='rgba(36, 36, 57, 1)'>
      <Text className='font-inter text-xl font-normal text-lm-primary ml-4 mt-5'>
        Filter
      </Text>
      <View className='flex-1'>
        <View className='mx-4 mt-6 relative z-20'>
          <Text className='font-inter text-sm font-normal text-gray-5'>
            Date
          </Text>
          <TouchableOpacity
            className='bg-primary-bg rounded-lg h-12 px-5 flex-row items-center justify-between mt-2'
            onPress={handleOpenCalendar}>
            {selectedStartDate ? (
              <Text className='font-inter text-base font-normal text-lm-primary'>
                {selectedEndDate
                  ? `${formatFilterDate(
                      selectedStartDate
                    )} - ${formatFilterDate(selectedEndDate)}`
                  : formatFilterDate(selectedStartDate)}
              </Text>
            ) : (
              <Text className='font-inter text-base font-normal text-gray-5'>
                Selected date
              </Text>
            )}
            <CallendarIcon />
          </TouchableOpacity>
          {isVisibleCalendar && (
            <View className='flex-1 mt-8 rounded-2xl overflow-hidden absolute left-0 top-[0px] w-full'>
              <View className='bg-primary-bg px-[37px] pt-3'>
                <Calendar
                  markedDates={getMarkedDates()}
                  markingType={'period'}
                  onDayPress={onDayPress}
                  theme={{
                    todayTextColor: '#9A2337',
                    arrowColor: 'white',
                    textDayFontFamily: 'Arial',
                    textDayFontSize: 16,
                    textMonthFontSize: 18,
                    calendarBackground: '#1B1B2A',
                    dayTextColor: 'white',
                    monthTextColor: 'white'
                  }}
                />
              </View>
              <View className=' bg-primary-bg rounded-b-2xl pb-4 pt-2'>
                <View className='flex-row justify-end pt-3 mx-[37px] border-t border-gray-3'>
                  <TouchableOpacity
                    className='px-4 h-8 border border-white rounded justify-center'
                    onPress={handleCLoseCalendar}>
                    <Text className='text-white font-inter text-base font-medium'>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className='px-4 h-8 rounded justify-center bg-red-1 ml-[6px]'
                    onPress={handleConfirmCalendar}>
                    <Text className='text-white'>Done</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </View>
        <View className='mt-6 mx-5 items-center z-10'>
          <Text className='font-inter text-sm font-normal text-gray-5 w-full'>
            Price, $
          </Text>
          <MultiSlider
            values={priceRange}
            min={0}
            max={1000}
            sliderLength={316}
            step={10}
            onValuesChange={setPriceRange}
            selectedStyle={{ backgroundColor: '#9A2337' }}
            unselectedStyle={{ backgroundColor: '#1B1B2A' }}
            customMarker={({ currentValue }) => (
              <CustomMarker currentValue={currentValue} />
            )}
          />
        </View>
        <View className='mt-6 mx-5 items-center z-10'>
          <Text className='font-inter text-sm font-normal text-gray-5 w-full'>
            File size, Mb
          </Text>
          <MultiSlider
            values={sizeRange}
            min={0}
            max={1000}
            sliderLength={316}
            step={10}
            onValuesChange={setSizeRange}
            selectedStyle={{ backgroundColor: '#9A2337' }}
            unselectedStyle={{ backgroundColor: '#1B1B2A' }}
            customMarker={({ currentValue }) => (
              <CustomMarker currentValue={currentValue} />
            )}
          />
        </View>
      </View>
      <TouchableOpacity className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 -z-10'>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          APPLY
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className='rounded-lg justify-center items-center h-[49px] mx-4 mt-2 mb-6 -z-10'
        onPress={handleClose}>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          Cancel
        </Text>
      </TouchableOpacity>
    </ActionSheet>
  );
}

export default PurchasedContentFilter;
