import React from 'react';
import { View, TextInput as RNTextInput, TextInputProps } from 'react-native';

interface CustomTextInputProps extends TextInputProps {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: any;
  inputStyle?: any;
}

const CustomTextInput: React.FC<CustomTextInputProps> = ({
  leftIcon,
  rightIcon,
  containerStyle,
  inputStyle,
  ...props
}) => {
  return (
    <View style={[{
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#2A2B3A',
      borderColor: '#2869c3',
      borderWidth: 1,
      borderRadius: 12,
      height: 56,
      paddingHorizontal: 16,
    }, containerStyle]}>
      {leftIcon && (
        <View style={{ marginRight: 12 }}>
          {leftIcon}
        </View>
      )}
      <RNTextInput
        style={[{
          flex: 1,
          color: '#FFFFFF',
          fontSize: 16,
          fontFamily: 'Inter-Regular',
        }, inputStyle]}
        placeholderTextColor="#717171"
        {...props}
      />
      {rightIcon && (
        <View style={{ marginLeft: 12 }}>
          {rightIcon}
        </View>
      )}
    </View>
  );
};

export default CustomTextInput;
