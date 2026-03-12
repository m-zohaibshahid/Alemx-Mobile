import React from 'react';
import { View, FlatList } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { Avatar } from 'components/chat/atoms/avatar';
import type { Contact } from 'navigation/screens/new-message/dummy-contacts';

interface ParticipantsListProps {
  participants: Contact[];
}

export function ParticipantsList({ participants }: ParticipantsListProps) {
  return (
    <View className='px-4 py-4'>
      <TextPrimary className='text-base font-inter font-medium text-white mb-4'>
        Participants
      </TextPrimary>
      <FlatList
        data={participants}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View className='flex-row items-center mb-4'>
            <View className='relative mr-3'>
              <Avatar uri={item.avatar} size={48} name={item.name} />
            </View>
            <View className='flex-1'>
              <TextPrimary className='text-base font-inter font-medium text-white mb-0.5'>
                {item.name}
              </TextPrimary>
              {item.status === 'online' ? (
                <TextSecondary className='text-sm font-inter font-regular text-green'>
                  Online
                </TextSecondary>
              ) : (
                item.lastSeen && (
                  <TextSecondary className='text-sm font-inter font-regular text-txt-dm-secondary'>
                    {item.lastSeen}
                  </TextSecondary>
                )
              )}
            </View>
          </View>
        )}
        scrollEnabled={false}
      />
    </View>
  );
}

