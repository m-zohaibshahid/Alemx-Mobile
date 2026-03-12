import React from 'react';
import {
  Modal,
  Pressable,
  View,
  StyleSheet,
  type ViewStyle,
  Platform,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import IconButton from 'components/icon-button';
import { RadioOptionList } from 'components/chat/molecules/radio-option-list';
import type { RadioOption } from 'components/chat/atoms/radio-option-item';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import { COLORS } from 'lib/colors';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

/** Map API duration (e.g. '1d', '1w') to display label for more menu. Returns undefined when off. */
export function durationApiToDisplayLabel(apiDuration: string | undefined): string | undefined {
  if (!apiDuration || apiDuration === 'off') return undefined;
  const map: Record<string, string> = {
    '1d': '1 day',
    '1w': '1 week',
    '1m': '1 month',
    '3m': '3 months',
    '6m': '6 months',
    '1y': '1 year',
  };
  return map[apiDuration];
}

export const AUTO_DELETE_OPTIONS: RadioOption[] = [
  { label: 'Off', value: 'off' },
  { label: '1 day', value: '1day' },
  { label: '1 week', value: '1week' },
  { label: '1 month', value: '1month' },
  { label: '3 months', value: '3months' },
  { label: '6 months', value: '6months' },
  { label: '1 year', value: '1year' },
];

export interface AutoDeleteModalProps {
  visible: boolean;
  onClose: () => void;
  selectedValue: string;
  onSelect: (value: string) => void;
  containerStyle?: ViewStyle;
  contentStyle?: ViewStyle;
  headerStyle?: ViewStyle;
}

const defaultContainerHeight: ViewStyle =
  Platform.OS === 'ios'
    ? { height: '92%' }
    : { height: SCREEN_HEIGHT * 0.95 };

export function AutoDeleteModal({
  visible,
  onClose,
  selectedValue,
  onSelect,
  containerStyle,
  contentStyle,
  headerStyle,
}: AutoDeleteModalProps) {
  const insets = useSafeAreaInsets();

  if (!visible) {
    return null;
  }

  const handleSelect = (value: string) => {
    onSelect(value);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.container,
            defaultContainerHeight,
            containerStyle,
            { paddingBottom: insets.bottom },
          ]}
          onStartShouldSetResponder={() => true}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={[styles.header, headerStyle]}>
            <IconButton onPress={onClose}>
              <ArrowLeftIcon color="white" width={24} height={24} />
            </IconButton>
            <TextPrimary style={styles.headerTitle}>
              Auto-Delete Messages
            </TextPrimary>
            <View style={styles.headerSpacer} />
          </View>

          <View style={[styles.content, contentStyle]}>
            <RadioOptionList
              options={AUTO_DELETE_OPTIONS}
              selectedValue={selectedValue}
              onSelect={handleSelect}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: COLORS.bottomSheetBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#FFFFFF0D',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: COLORS.white,
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    padding: 16,
    paddingTop: 20,
    paddingBottom: 20,
  },
});
