import React from 'react';
import { Text, TouchableOpacity, View, ViewProps } from 'react-native';

import Caption from 'components/typography/caption';


interface Props extends ViewProps {
  disabled?: boolean;
  handleResend: () => void;
}

function OTPResend({
  className,
  handleResend,
  disabled = false,
  ...rest
}: Props) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center',justifyContent: 'center' }} className={className} {...rest}>
      <Caption className='text-sm'>
        Didn't receive the code ?
      </Caption>
      <TouchableOpacity
        disabled={disabled}
        onPress={handleResend}
      >
        <Text style={{ color: 'rgba(230, 56, 85, 1)', fontFamily: 'Inter-SemiBold' }}> Send again</Text>
      </TouchableOpacity>
    </View>
  );
}

export default OTPResend;
