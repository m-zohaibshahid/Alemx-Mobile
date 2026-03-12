import React from 'react';
import {
  StyleProp,
  Text,
  TouchableOpacity,
  View,
  ViewStyle
} from 'react-native';

import { MenuSheetButtonProps } from 'components/menu-sheet-button';

const PopupButtons = ({
  isOpen,
  st,
  styles,
  data
}: {
  isOpen: boolean;
  st: string;
  styles?: StyleProp<ViewStyle>;
  data: MenuSheetButtonProps[];
}) => {
  return (
    isOpen && (
      <View
        style={styles ? styles : {}}
        className={`rounded-md bg-blue-1 border border-blue-2 absolute py-4 px-3 flex flex-col gap-0 ${
          isOpen ? 'flex' : 'hidden'
        } ${st} `}>
        {data?.map((item, index) => (
          <TouchableOpacity
            key={index}
            className='flex flex-row gap-2 items-center pt-0 pr-[23px] pb-1 max-h-8 bg-blue-3 rounded'
            onPress={item.onPress}>
            {item.icon}
            <Text className='text-[12px] leading-[12px] font-light color text-lm-primary'>
              {item.text}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    )
  );
};

export default PopupButtons;
