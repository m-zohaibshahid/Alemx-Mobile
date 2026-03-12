import React from 'react';
import { Modal, View, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import GalleryIcon from 'assets/svgs/gallery.svg';
import FileIcon from 'assets/svgs/file.svg';
import LocationIcon from 'assets/svgs/location.svg';
import SearchIcon from 'assets/svgs/search.svg';
import { BackButton } from 'components/media-picker/atoms/back-button';
import { SelectedImageChip } from 'components/media-picker/molecules/selected-image-chip';
import SendIcon from 'assets/svgs/send.svg';
import type { MediaItem } from 'components/media-picker/types';
import type { MediaPickerTab } from 'components/media-picker/types';
import { Platform, Dimensions } from 'react-native';

const SCREEN_HEIGHT = Dimensions.get('window').height;

interface MediaPickerSheetProps {
  visible: boolean;
  onClose: () => void;
  /** Header: either search UI or title + optional search button */
  headerLeft: React.ReactNode;
  headerCenter: React.ReactNode;
  headerRight: React.ReactNode;
  /** When selectedTab === 'Gallery', show instruction strip */
  showInstruction?: boolean;
  instructionText?: string;
  /** Main content (tab content) */
  children: React.ReactNode;
  /** Selected images strip - only when Gallery and has selection */
  selectedItems: MediaItem[];
  onDeselectItem: (id: string) => void;
  /** Bottom bar: Preview + Send - only when Gallery and has selection */
  onPreviewPress: () => void;
  onSendNowPress: () => void;
  /** Tabs */
  selectedTab: MediaPickerTab;
  onTabChange: (tab: MediaPickerTab) => void;
  visibleTabs: MediaPickerTab[];
}

export function MediaPickerSheet({
  visible,
  onClose,
  headerLeft,
  headerCenter,
  headerRight,
  showInstruction = false,
  instructionText = 'You can choose which photos or videos will be accessible to the app.',
  children,
  selectedItems,
  onDeselectItem,
  onPreviewPress,
  onSendNowPress,
  selectedTab,
  onTabChange,
  visibleTabs,
}: MediaPickerSheetProps) {
  const hasSelection = selectedItems.length > 0;
  const isGallery = selectedTab === 'Gallery';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <View
          className="rounded-t-[20px]"
          style={{
            backgroundColor: COLORS.bottomSheetBg,
            height: SCREEN_HEIGHT * 0.92,
          }}
        >
          <View className="flex-row items-center justify-between px-5 py-3">
            {headerLeft}
            {headerCenter}
            {headerRight}
          </View>

          {showInstruction && isGallery && (
            <View className="px-5 py-2.5">
              <TextPrimary className="text-white text-sm text-left opacity-80">
                {instructionText}
              </TextPrimary>
            </View>
          )}

          <View className="flex-1">{children}</View>

          {isGallery && hasSelection && (
            <View
              className="py-4 px-5"
              style={{ backgroundColor: COLORS.bottomSheetBg }}
            >
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingRight: 20 }}
              >
                {selectedItems.map((item) => (
                  <SelectedImageChip
                    key={item.id}
                    uri={item.uri}
                    onDeselect={() => onDeselectItem(item.id)}
                  />
                ))}
              </ScrollView>
            </View>
          )}

          {isGallery && hasSelection && (
            <View className="flex-row items-center gap-3 px-5 py-1.5 z-10">
              <TouchableOpacity
                className="flex-1 bg-white py-3.5 rounded-2xl flex-row items-center justify-center"
                style={Platform.select({
                  ios: {
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.25,
                    shadowRadius: 4,
                  },
                  android: { elevation: 4 },
                })}
                onPress={onPreviewPress}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <TextPrimary
                  className="text-black text-base font-semibold mr-2"
                  style={Platform.select({ ios: { fontFamily: 'System' } })}
                >
                  Preview
                </TextPrimary>
                <View className="bg-black w-5 h-5 rounded-full justify-center items-center">
                  <TextPrimary className="text-white text-xs font-bold">
                    {selectedItems.length}
                  </TextPrimary>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 rounded-2xl flex-row items-center justify-center py-3.5"
                style={{ backgroundColor: COLORS.primary ?? '#8B5CF6' }}
                onPress={onSendNowPress}
                activeOpacity={0.7}
              >
                <SendIcon width={20} height={20} color="#FFFFFF" />
                <TextPrimary
                  className="text-white ml-2 font-semibold"
                  style={Platform.select({ ios: { fontFamily: 'System' } })}
                >
                  Send {selectedItems.length}{' '}
                  {selectedItems.length === 1 ? 'item' : 'items'}
                </TextPrimary>
              </TouchableOpacity>
            </View>
          )}

          <View
            className="flex-row justify-around items-center py-3 px-4"
            style={{ backgroundColor: COLORS.bottomSheetBg }}
          >
            {visibleTabs.map((tab) => {
              const isSelected = selectedTab === tab;
              const color = isSelected ? '#FFFFFF' : '#8E8E93';
              const iconColor =
                tab === 'Gallery' && isSelected ? '#FFFFFF' : color;
              return (
                <TouchableOpacity
                  key={tab}
                  className="flex-1 items-center justify-center py-2"
                  onPress={() => onTabChange(tab)}
                  activeOpacity={0.7}
                >
                  {tab === 'Gallery' && (
                    <GalleryIcon width={24} height={24} color={iconColor} />
                  )}
                  {tab === 'Files' && (
                    <FileIcon width={24} height={24} color={color} />
                  )}
                  {tab === 'Location' && (
                    <LocationIcon width={24} height={24} color={color} />
                  )}
                  <TextPrimary
                    className="text-xs font-medium mt-1"
                    style={{ color }}
                  >
                    {tab}
                  </TextPrimary>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}
