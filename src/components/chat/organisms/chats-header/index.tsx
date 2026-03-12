import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import IconButton from 'components/icon-button';
import EditIcon from 'assets/svgs/edit.svg';
import DeleteIcon from 'assets/svgs/delete-chat.svg';
import PinIcon from 'assets/svgs/pin.svg';
import UnpinIcon from 'assets/svgs/unpin.svg';
import ForwardIcon from 'assets/svgs/forward-icon.svg';

interface ChatsHeaderProps {
  onEditPress?: () => void;
  isSelectionMode?: boolean;
  onCancelSelection?: () => void;
  onDeleteSelected?: () => void;
  onPinUnpinSelected?: () => void;
  onForwardSelected?: () => void;
  selectedCount?: number;
  showDeleteButton?: boolean;
  hasPinnedChats?: boolean;
}

export function ChatsHeader({ 
  onEditPress, 
  isSelectionMode = false, 
  onCancelSelection,
  onDeleteSelected,
  onPinUnpinSelected,
  onForwardSelected,
  selectedCount = 0,
  showDeleteButton = true,
  hasPinnedChats = false
}: ChatsHeaderProps) {
  if (isSelectionMode) {
    return (
      <SafeAreaView edges={['top']} className='bg-primary-bg'>
        <View className='flex-row items-center justify-between px-4 py-3'>
          <TouchableOpacity onPress={onCancelSelection} activeOpacity={0.7}>
            <TextPrimary className='text-base font-inter font-regular text-white'>
              Cancel
            </TextPrimary>
          </TouchableOpacity>
          
          
          
          <View className='flex-row items-center gap-4'>
            {onPinUnpinSelected && (
              <TouchableOpacity 
                onPress={onPinUnpinSelected} 
                activeOpacity={0.7}
                disabled={selectedCount === 0}>
                {hasPinnedChats ? (
                  <UnpinIcon 
                    width={24} 
                    height={24} 
                    color={selectedCount > 0 ? '#FFFFFF' : '#666666'} 
                  />
                ) : (
                  <PinIcon 
                    width={24} 
                    height={24} 
                    color={selectedCount > 0 ? '#FFFFFF' : '#666666'} 
                  />
                )}
              </TouchableOpacity>
            )}
            
            {/* {onForwardSelected && (
              <TouchableOpacity 
                onPress={onForwardSelected} 
                activeOpacity={0.7}
                disabled={selectedCount === 0}>
                <ForwardIcon 
                  width={24} 
                  height={24} 
                  color={selectedCount > 0 ? '#FFFFFF' : '#666666'} 
                />
              </TouchableOpacity>
            )} */}
            
            {showDeleteButton && (
              <TouchableOpacity 
                onPress={onDeleteSelected} 
                activeOpacity={0.7}
                disabled={selectedCount === 0}>
                <DeleteIcon 
                  width={24} 
                  height={24} 
                  color={selectedCount > 0 ? '#FF8000' : '#666666'} 
                />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} className='bg-primary-bg'>
      <View className='flex-row items-center justify-center px-4 py-3 relative'>
        <TextPrimary className='text-xl font-inter font-semibold text-white'>
          Chats
        </TextPrimary>
        
        {onEditPress && (
          <View className='absolute right-4'>
            <IconButton onPress={onEditPress}>
              <EditIcon color='white' />
            </IconButton>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

