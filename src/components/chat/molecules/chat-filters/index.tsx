import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { MotiView } from 'moti';
import { COLORS } from 'lib/colors';

export type ChatFilterType = 'Chats' | 'Media' | 'Links' | 'Voice' | 'Files';

interface ChatFiltersProps {
  activeFilter: ChatFilterType;
  onFilterChange: (filter: ChatFilterType) => void;
}

const filters: ChatFilterType[] = ['Chats', 'Media', 'Links', 'Voice', 'Files'];

export function ChatFilters({ activeFilter, onFilterChange }: ChatFiltersProps) {
  return (
    <View style={styles.container}>
      {filters.map((filter) => {
        const isActive = activeFilter === filter;
        return (
          <TouchableOpacity
            key={filter}
            onPress={() => onFilterChange(filter)}
            style={styles.filterButton}
            activeOpacity={0.7}>
            <Text
              style={[
                styles.filterText,
                isActive && styles.activeFilterText
              ]}>
              {filter}
            </Text>
            {isActive && (
              <MotiView
                from={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ type: 'timing', duration: 200 }}
                style={styles.underline}
              />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingTop: 12,
    gap: 10,
    backgroundColor: COLORS.primaryBg,
    borderBottomWidth: 0.5,
    borderColor: COLORS.brdrPrimaryLm,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingTop: 8
  },
  filterText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: COLORS.gray50,
    includeFontPadding: false
  },
  activeFilterText: {
    color: '#FFFFFF'
  },
  underline: {
    height: 2,
    backgroundColor: '#FFFFFF',
    marginTop: 8,
    borderRadius: 1
  }
});
