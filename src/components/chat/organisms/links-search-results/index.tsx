import React, { useMemo } from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { LinkSearchItem } from 'components/chat/molecules/link-search-item';
import TextPrimary from 'components/typography/text-primary';
import { COLORS } from 'lib/colors';

interface LinkResult {
  id: string;
  title: string;
  url: string;
  sender?: string;
  timestamp: string;
  icon?: string;
}

// Dummy data for links


interface LinksSearchResultsProps {
  searchText: string;
  onLinkPress?: (link: { id: string; title: string; url: string; sender?: string; icon?: string }) => void;
  onLinkLongPress?: (link: { id: string; title: string; url: string; sender?: string; icon?: string }, position: { x: number; y: number; width: number }) => void;
  isSelectionMode?: boolean;
  selectedLinks?: Set<string>;
  onToggleSelection?: (linkId: string) => void;
}

export function LinksSearchResults({ 
  searchText, 
  onLinkPress, 
  onLinkLongPress,
  isSelectionMode = false,
  selectedLinks = new Set(),
  onToggleSelection
}: LinksSearchResultsProps) {
  const filteredLinks = useMemo(() => {
    if (!searchText || !searchText.trim()) {
      return [];
    }

    const searchLower = (searchText || '').toLowerCase();
    return []
  }, [searchText]);

  if (!searchText || !searchText.trim()) {
    return (
      <View className='flex-1 items-center justify-center px-4'>
        <TextPrimary className='text-txt-dm-secondary text-center'>
          Enter a search term to find links
        </TextPrimary>
      </View>
    );
  }

  if (filteredLinks?.length === 0) {
    return (
      <View className='flex-1 items-center justify-center px-4'>
        <TextPrimary className='text-txt-dm-secondary text-center'>
          No links found
        </TextPrimary>
      </View>
    );
  }

  const hasSelection = selectedLinks.size > 0;
  const bottomPadding = isSelectionMode && hasSelection ? 100 : 20;

  return (
    <View className='flex-1' style={{ backgroundColor: COLORS.primaryBg }}>
      <FlashList
        data={filteredLinks}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <LinkSearchItem
            link={item}
            onPress={() => {
              if (isSelectionMode && onToggleSelection) {
                onToggleSelection(item.id);
              } else {
                onLinkPress?.(item);
              }
            }}
            onLongPress={(position) => onLinkLongPress?.(item, position)}
            showRadioButton={isSelectionMode}
            isSelected={selectedLinks.has(item.id)}
          />
        )}
        contentContainerStyle={{ paddingBottom: bottomPadding }}
        estimatedItemSize={100}
      />
    </View>
  );
}

