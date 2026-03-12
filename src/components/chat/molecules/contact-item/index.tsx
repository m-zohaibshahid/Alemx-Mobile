import React, { memo, useCallback } from 'react';
import { View, TouchableOpacity, Pressable } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { Avatar } from 'components/chat/atoms/avatar';
import Checkbox from 'components/checkbox';
import { RadioButton } from 'components/chat/atoms/radio-button';
import { COLORS } from 'lib/colors';
import type { Contact } from 'navigation/screens/new-message/dummy-contacts';

interface ContactItemProps {
  contact: Contact;
  onPress: (contact: Contact) => void;
  isSelected?: boolean;
  showCheckbox?: boolean;
  useRadioButton?: boolean;
  showUsernameBelowName?: boolean;
}

export const ContactItem = memo(function ContactItem({
  contact,
  onPress,
  isSelected = false,
  showCheckbox = false,
  useRadioButton = false,
  showUsernameBelowName = false,
}: ContactItemProps) {
  const handlePress = useCallback(() => {
    onPress(contact);
  }, [contact, onPress]);
  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      style={{
        backgroundColor: isSelected ? COLORS.secondaryBg : COLORS.bottomSheetBg
      }}
      className='flex-row items-center px-4 py-3 border-b border-brdr-primary-dm'>
      {showCheckbox && (
        <View className='mr-3'>
          {useRadioButton ? (
            <RadioButton checked={isSelected} onPress={handlePress} />
          ) : (
            <Checkbox checked={isSelected} borderColor='#FFFFFF' checkColor='#FFFFFF' />
          )}
        </View>
      )}

      <View className='relative mr-3'>
        <Avatar uri={contact.avatar} size={32} name={contact.name} />
        {contact.status === 'online' && (
          <View
            style={{ borderColor: COLORS.bottomSheetBg }}
            className='absolute bottom-0 right-0 w-2.5 h-2.5 bg-green rounded-full border-2' />
        )}
      </View>

      <View className='flex-1'>
        <TextPrimary className='text-base font-inter font-medium text-white mb-0.5'>
          {contact.name}
        </TextPrimary>
        {showUsernameBelowName ? (
          contact.username && (
            <TextSecondary className='text-sm font-inter font-regular text-txt-dm-secondary'>
              @{contact.username}
            </TextSecondary>
          )
        ) : contact.status === 'online' ? (
          <TextSecondary className='text-sm font-inter font-regular text-green'>
            Online
          </TextSecondary>
        ) : (
          contact.lastSeen && (
            <TextSecondary className='text-sm font-inter font-regular'>
              {contact.lastSeen}
            </TextSecondary>
          )
        )}
      </View>
    </TouchableOpacity>
  );
});

