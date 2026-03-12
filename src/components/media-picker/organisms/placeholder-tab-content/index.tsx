import React from 'react';
import { PlaceholderState } from 'components/media-picker/atoms/placeholder-state';

interface PlaceholderTabContentProps {
  message: string;
}

export function PlaceholderTabContent({ message }: PlaceholderTabContentProps) {
  return <PlaceholderState message={message} />;
}
