import React, { useRef, useMemo, forwardRef, useImperativeHandle, useCallback, useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import BottomSheet, { BottomSheetBackdropProps, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import SheetBackrop from 'components/bottom-sheets/sheet-backdrop';
import CloseIcon from 'assets/svgs/close.svg';
import IconButton from 'components/icon-button';
import TextPrimary from 'components/typography/text-primary';
import InfluencerDropdown from 'components/influencer-dashboard/molecules/sort-picker';
import TextSecondary from 'components/typography/text-secondary';
import { ReachType, SortOrder } from 'services/influencer/types';

interface CustomBottomSheetProps {
  handleClose?: () => void;
  sortValue: SortOrder | null;
  matrixValue: ReachType | null;
  onSortChange: (value: SortOrder) => void;
  onMatrixChange: (value: ReachType) => void;
}

interface CustomBottomSheetRef {
    open: () => void;
    close: () => void;
}

const sortOptions = [
    { label: 'Highest', value: 'highest' },
    { label: 'Lowest', value: 'lowest' },
];

const matrixOptions: { label: string; value: ReachType }[] = [
    { label: 'All', value: 'all' },
    { label: 'View', value: 'view' },
    { label: 'Like', value: 'like' },
    { label: 'Comment', value: 'comment' },
    { label: 'Share', value: 'share' },
];

const CustomBottomSheet = forwardRef<CustomBottomSheetRef, CustomBottomSheetProps>(
    ({ handleClose, onSortChange, onMatrixChange }, ref) => {

        const [sortValue, setSortValue] = useState<string | number | null>(null);
        const [matrixValue, setMatrixValue] = useState<string | number | null>(null);

        const bottomSheetRef = useRef<BottomSheet>(null);
        const snapPoints = useMemo(() => ['25%', '45%'], []);

        useImperativeHandle(ref, () => ({
            open: () => bottomSheetRef.current?.expand(),
            close: () => {
                bottomSheetRef.current?.close();
                resetDropdowns();
            },
        }));

        const resetDropdowns = () => {
            setSortValue(null);
            setMatrixValue(null);
        };

        const renderBackdrop = useCallback(
            (props: BottomSheetBackdropProps) => <SheetBackrop {...props} />,
            []
        );

        const handleCloseSheet = () => {
            resetDropdowns();
            handleClose?.();
            bottomSheetRef.current?.close();
        };

        return (
            <BottomSheet
                ref={bottomSheetRef}
                index={-1}
                snapPoints={snapPoints}
                enablePanDownToClose
                backgroundStyle={{ backgroundColor: "#131420" }}
                containerStyle={{ borderTopLeftRadius: 10, borderTopRightRadius: 10 }}
                backdropComponent={renderBackdrop}
                handleComponent={null}
                onClose={resetDropdowns}
            >
                <BottomSheetScrollView >
                    <View className='flex-1 p-5'>

                        <View className='flex-row items-center justify-between mb-6'>
                            <IconButton
                                onPress={handleCloseSheet}
                                className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center"
                            >
                                <CloseIcon width={18} height={18} />
                            </IconButton>
                            <TextPrimary className="text-xl font-medium">Sort & filter</TextPrimary>
                            <TouchableOpacity onPress={handleCloseSheet}>
                                <TextPrimary className="text-base font-normal">Cancel</TextPrimary>
                            </TouchableOpacity>
                        </View>

                        <View>
                            <TextSecondary className='mb-2'>
                                Sort by
                            </TextSecondary>
                            <InfluencerDropdown
                                data={sortOptions}
                                value={sortValue}
                                onChange={onSortChange}
                                placeholder="Sort by"
                            />

                            <TextSecondary className='mb-2 mt-2'>
                                Metrics
                            </TextSecondary>

                            <InfluencerDropdown
                                data={matrixOptions}
                                value={matrixValue}
                                onChange={onMatrixChange}
                                placeholder="Select Metrics"
                            />
                        </View>

                        <TouchableOpacity onPress={handleClose} className='bg-white px-5 py-3 rounded-xl items-center justify-center mt-6'>
                            <TextPrimary style={styles.textPrimary}>Show results</TextPrimary>
                        </TouchableOpacity>
                    </View>
                </BottomSheetScrollView>
            </BottomSheet>
        );
    }
);

export default CustomBottomSheet;

const styles = StyleSheet.create({
    textPrimary: {
        color: '#0A0B13',
    }
})
