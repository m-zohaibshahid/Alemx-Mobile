import React, { forwardRef } from 'react';
import { View, SectionList } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { Avatar } from 'components/chat/atoms/avatar';
import { AlphabeticalIndex } from 'components/chat/organisms/alphabetical-index';

export interface ContactSection {
  title: string;
  data: Array<{
    id: string;
    name: string;
    avatar?: string;
    status?: string;
    lastSeen?: string;
  }>;
}

interface ContactsTabContentProps {
  sections: ContactSection[];
  onLetterPress: (letter: string) => void;
}

export const ContactsTabContent = forwardRef<
  SectionList<ContactSection['data'][0], ContactSection>,
  ContactsTabContentProps
>(function ContactsTabContent({ sections, onLetterPress }, ref) {
  const letters = sections.map((s) => s.title);

  return (
    <View className="flex-1 relative">
      <SectionList
        ref={ref}
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index, section }) => {
          const isLast = index === section.data.length - 1;
          return (
            <View
              className={`flex-row items-center bg-[#0b0d13] px-5 py-3 ${!isLast ? 'border-b border-[#333333]' : ''}`}
            >
              <Avatar
                uri={item.avatar}
                size={40}
                className="mr-3"
                name={item.name}
              />
              <View className="flex-1">
                <TextPrimary className="text-base font-inter font-medium text-white">
                  {item.name}
                </TextPrimary>
                {item.status === 'online' ? (
                  <TextSecondary className="text-sm font-inter font-regular text-green">
                    Online
                  </TextSecondary>
                ) : (
                  item.lastSeen && (
                    <TextSecondary className="text-sm font-inter font-regular">
                      {item.lastSeen}
                    </TextSecondary>
                  )
                )}
              </View>
            </View>
          );
        }}
        renderSectionHeader={({ section: { title } }) => (
          <View className="bg-[#131420] px-5 py-2">
            <TextPrimary className="text-[#8E8E93] text-sm font-semibold">
              {title}
            </TextPrimary>
          </View>
        )}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
      <AlphabeticalIndex sections={letters} onLetterPress={onLetterPress} />
    </View>
  );
});
