import React from 'react';
import { Text, TouchableOpacity, TouchableOpacityProps } from 'react-native';


export type NotificationMenuListProps = TouchableOpacityProps & {
  text: string;
  icon: React.JSX.Element;
  textColor?: string;
};

function MenuSheetButton({ text, icon, className, textColor, ...rest }: NotificationMenuListProps) {

  return (
    <TouchableOpacity className={`flex-row items-center ${className}`} {...rest}>
      {icon}
      <Text 
        className='text-base font-normal ml-4'
        style={{ color: textColor || '#FFFFFF' }}
      >
        {text}
      </Text>
    </TouchableOpacity>
  );
}

export default MenuSheetButton;
