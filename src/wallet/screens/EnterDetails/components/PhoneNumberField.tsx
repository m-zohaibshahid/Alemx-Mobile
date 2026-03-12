import React, { FC } from 'react';
import {
  AppView,
  AppText,
  AppInput
} from '@app/wallet/common/components';
import { useAppTheme } from '@app/wallet/common/theme';
import { FormData, FormErrors } from '../types';
import { DropdownField } from './DropdownField';
import { COUNTRY_CODES } from '../constants';

type PhoneNumberFieldProps = {
  formData: FormData;
  errors: FormErrors;
  touched: Partial<Record<keyof FormData, boolean>>;
  onFieldChange: (name: keyof FormData, value: string | { year: string; month: string; day: string }) => void;
  onBlur: (field: keyof FormData) => void;
};

export const PhoneNumberField: FC<PhoneNumberFieldProps> = ({
  formData,
  errors,
  touched,
  onFieldChange,
  onBlur,
}) => {
  const { colors } = useAppTheme();

  return (
    <AppView marginBottom={20}>
      <AppText
        textStyle="regular_12_18"
        color={colors.inputLabelColor}
        marginBottom={4}>
        Phone number
      </AppText>
      <AppView flexDirection="row" alignItems="flex-start" marginTop={0}>
        <AppView width="30%" marginRight={12}>
          <DropdownField
            label=""
            value={formData.countryCode}
            placeholder="+XX"
            options={COUNTRY_CODES.map(cc => ({ code: cc.code, name: cc.name }))}
            onSelect={(value) => onFieldChange('countryCode', value)}
            error={touched.countryCode ? errors.countryCode : undefined}
          />
        </AppView>
        <AppView flex={1}>
          <AppInput
            value={formData.phoneNumber}
            onChangeText={(value) => onFieldChange('phoneNumber', value)}
            placeholder={formData.countryCode === '+92' ? '3XX-XXXXXXX' : 'XXX XXX XXXX'}
            keyboardType="phone-pad"
            isValid={!errors.phoneNumber || !touched.phoneNumber}
            errorMessage={touched.phoneNumber ? errors.phoneNumber : undefined}
            onBlur={() => onBlur('phoneNumber')}
          />
        </AppView>
      </AppView>
    </AppView>
  );
};
