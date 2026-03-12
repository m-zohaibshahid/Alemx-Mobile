import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ArrowIcon from 'assets/svgs/arrow-down.svg';

const Accordion = ({
  title,
  children,
  st,
  hiddenLine = false,
  wrapperStyles,
  isLine = false,
}: {
  title: string;
  children: React.ReactNode;
  st?: string;
  hiddenLine?: boolean;
  wrapperStyles?: string;
  isLine?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleAccordion = () => {
    setIsOpen(!isOpen);
  };

  return (
    <View
      className={`${wrapperStyles} ${isLine && isOpen ? `border-red` : ''}`}>
      <TouchableOpacity
        onPress={toggleAccordion}
        className={`flex-row justify-between items-center py-6 ${st} px-4`}>
        <Text className="font-inter text-sm font-normal text-lm-primary">
          {title}
        </Text>
        <ArrowIcon
          className={isOpen ? 'rotate-180' : 'rotate-270'}
          color="#CDD0DB"
        />
      </TouchableOpacity>
      {isOpen && <View>{children}</View>}
      {!hiddenLine && <View className="border-b border-blue-2" />}
    </View>
  );
};

export default Accordion;
