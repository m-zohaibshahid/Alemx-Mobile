import React, { FC } from 'react';
import {
  AppView,
  AppText,
  AppInput
} from '@app/wallet/common/components';
import { useAppTheme } from '@app/wallet/common/theme';
import { FormData, FormErrors } from '../types';

type AddressFieldsProps = {
  formData: FormData;
  errors: FormErrors;
  touched: Partial<Record<keyof FormData, boolean>>;
  onFieldChange: (name: keyof FormData, value: string | { year: string; month: string; day: string }) => void;
  onBlur: (field: keyof FormData) => void;
};

export const AddressFields: FC<AddressFieldsProps> = ({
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
        Address
      </AppText>
      <AppInput
        value={formData.addressLine1}
        onChangeText={(value) => onFieldChange('addressLine1', value)}
        placeholder="Address Line 1"
        isValid={!errors.addressLine1 || !touched.addressLine1}
        errorMessage={touched.addressLine1 ? errors.addressLine1 : undefined}
        onBlur={() => onBlur('addressLine1')}
        marginBottom={12}
      />
      <AppInput
        value={formData.addressLine2}
        onChangeText={(value) => onFieldChange('addressLine2', value)}
        placeholder="Address Line 2"
        marginBottom={12}
      />
      <AppInput
        value={formData.city}
        onChangeText={(value) => onFieldChange('city', value)}
        placeholder="City"
        isValid={!errors.city || !touched.city}
        errorMessage={touched.city ? errors.city : undefined}
        onBlur={() => onBlur('city')}
      />
    </AppView>
  );
};
