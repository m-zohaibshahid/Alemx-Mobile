import React, { memo, useCallback } from 'react';
import { View, TouchableOpacity, ScrollView, Text, StyleSheet } from 'react-native';
import { Avatar } from 'components/chat/atoms/avatar';
import CloseIcon from 'assets/svgs/close.svg';
import { COLORS } from 'lib/colors';
import type { Contact } from 'navigation/screens/new-message/dummy-contacts';

interface SelectedContactsProps {
  contacts: Contact[];
  onRemove: (contactId: string) => void;
}

export const SelectedContacts = memo(function SelectedContacts({
  contacts,
  onRemove
}: SelectedContactsProps) {
  if (contacts.length === 0) return null;

  return (
    <View className='px-4 py-3'>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 16 }}>
        {contacts.map(contact => {
          const handleRemove = () => onRemove(contact.id);
          const firstName = contact.name.split(' ')[0];
          return (
            <View key={contact.id} className='items-center mr-4'>
              <View className='relative'>
                <Avatar uri={contact.avatar} size={56} name={contact.name} />
                <TouchableOpacity
                  onPress={handleRemove}
                  activeOpacity={0.7}
                  style={styles.closeButton}>
                  <CloseIcon width={12} height={12} />
                </TouchableOpacity>
              </View>
              <Text
                className='text-white text-xs font-inter font-medium mt-1 text-center'
                numberOfLines={1}
                style={{ maxWidth: 56 }}>
                {firstName}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  closeButton: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center'
  }
});

