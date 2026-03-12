import React, { useMemo } from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { FileSearchItem } from 'components/chat/molecules/file-search-item';
import TextPrimary from 'components/typography/text-primary';
import { COLORS } from 'lib/colors';

export interface FileResult {
  id: string;
  name: string;
  type: string;
  size: string;
  sender?: string;
  timestamp: string;
  icon?: string;
  iconType?: 'video' | 'document' | 'image' | 'spreadsheet';
}

// Dummy data for files - matching the image description
// const dummyFiles: FileResult[] = [
//   {
//     id: '1',
//     name: 'Clip from marketing session',
//     type: 'MP4',
//     size: '4.2 MB',
//     sender: 'Ava Bennett',
//     timestamp: '15:09',
//     iconType: 'video'
//   },
//   {
//     id: '2',
//     name: '3D Render Draft - Final Edits',
//     type: 'BLEND',
//     size: '7.8 MB',
//     sender: 'Eli Navarro',
//     timestamp: '12:18',
//     iconType: 'document'
//   },
//   {
//     id: '3',
//     name: 'Beach shoot preview 2',
//     type: 'IMG',
//     size: '12.1 MB',
//     sender: 'Mira Alston',
//     timestamp: 'Wed',
//     iconType: 'image',
//     icon: 'https://i.pravatar.cc/150?img=10'
//   },
//   {
//     id: '4',
//     name: 'Q2 Budget Overview',
//     type: 'PDF',
//     size: '3.9 MB',
//     sender: 'Sofia Park',
//     timestamp: 'Wed',
//     iconType: 'document'
//   },
//   {
//     id: '5',
//     name: 'Intern welcome guide',
//     type: 'PDF',
//     size: '6.3 MB',
//     sender: 'Avery Collins',
//     timestamp: 'Tue',
//     iconType: 'document'
//   },
//   {
//     id: '6',
//     name: 'UI Animation demo 01',
//     type: 'MP4',
//     size: '1.5 GB',
//     sender: 'Sofia Park',
//     timestamp: 'Mon',
//     iconType: 'video'
//   },
//   {
//     id: '7',
//     name: 'Team brief - Monday update',
//     type: 'DOCX',
//     size: '5,4 MB',
//     sender: 'Adrian Walker',
//     timestamp: '05.05',
//     iconType: 'document'
//   },
//   {
//     id: '8',
//     name: 'Leads export - April',
//     type: 'XLS',
//     size: '24,1 MB',
//     sender: 'Keira Holt',
//     timestamp: '03.05',
//     iconType: 'spreadsheet'
//   },
//   {
//     id: '9',
//     name: 'Outreach ad - test version',
//     type: 'MP4',
//     size: '909,5 MB',
//     sender: 'Ava Bennett',
//     timestamp: '20.04',
//     iconType: 'video'
//   },
//   {
//     id: '10',
//     name: 'Lab - workspace photo',
//     type: 'IMG',
//     size: '2,6 MB',
//     sender: 'Mason Rivera',
//     timestamp: '11.04',
//     iconType: 'image',
//     icon: 'https://i.pravatar.cc/150?img=15'
//   }
// ];

const dummyFiles: FileResult[] = [];

interface FilesSearchResultsProps {
  searchText: string;
  onFilePress?: (file: { id: string; name: string; type: string; size: string; sender?: string; icon?: string }) => void;
  onFileLongPress?: (file: { id: string; name: string; type: string; size: string; sender?: string; icon?: string }, position: { x: number; y: number; width: number }) => void;
  isSelectionMode?: boolean;
  selectedFiles?: FileResult[];
  // onToggleSelection?: (fileId: string) => void;
  onToggleSelection?: (file: FileResult) => void;
}

export function FilesSearchResults({
  searchText,
  onFilePress,
  onFileLongPress,
  isSelectionMode = false,
  selectedFiles = [],
  onToggleSelection
}: FilesSearchResultsProps) {

  const filteredFiles = useMemo(() => {
    if (!searchText || !searchText.trim()) {
      return dummyFiles;
    }

    const searchLower = (searchText || '').toLowerCase();
    return dummyFiles.filter(
      file =>
        (file.name || '').toLowerCase().includes(searchLower) ||
        (file.type || '').toLowerCase().includes(searchLower) ||
        (file.sender || '').toLowerCase().includes(searchLower)
    );
  }, [searchText]);


  if (filteredFiles.length === 0) {
    return (
      <View className='flex-1 items-center justify-center px-4'>
        <TextPrimary className='text-txt-dm-secondary text-center'>
          No files found
        </TextPrimary>
      </View>
    );
  }

  const hasSelection = selectedFiles.length > 0;
  const bottomPadding = isSelectionMode && hasSelection ? 100 : 20;

  return (
    <View className='flex-1' style={{ backgroundColor: COLORS.primaryBg }}>
      <FlashList
        data={filteredFiles}
        keyExtractor={item => item.id}
        style={{ flex: 1 }}
        renderItem={({ item }) => (
          <FileSearchItem
            file={item}
            onPress={() => {
              if (isSelectionMode && onToggleSelection) {
                onToggleSelection(item);
              } else {
                onFilePress?.(item);
              }
            }}
            onLongPress={(position) => onFileLongPress?.(item, position)}
            showRadioButton={isSelectionMode}
            isSelected={selectedFiles.some(f => f.id === item.id)}
          />
        )}
        contentContainerStyle={{ paddingBottom: bottomPadding }}
        estimatedItemSize={100}
      />
    </View>
  );
}

