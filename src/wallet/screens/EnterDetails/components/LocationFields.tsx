import React, { FC } from 'react';
import {
  AppView,
  AppInput
} from '@app/wallet/common/components';
import { FormData, FormErrors } from '../types';
import { DropdownField } from './DropdownField';
import { STATES, COUNTRIES } from '../constants';

type LocationFieldsProps = {
  formData: FormData;
  errors: FormErrors;
  touched: Partial<Record<keyof FormData, boolean>>;
  onFieldChange: (name: keyof FormData, value: string | { year: string; month: string; day: string }) => void;
  onBlur: (field: keyof FormData) => void;
};

export const LocationFields: FC<LocationFieldsProps> = ({
  formData,
  errors,
  touched,
  onFieldChange,
  onBlur,
}) => {
  return (
    <AppView marginBottom={20}>
      <AppView flexDirection="row" alignItems="flex-start" marginTop={0}>
        <AppView flex={1} marginRight={12}>
          <DropdownField
            label=""
            value={formData.state}
            placeholder="State"
            options={STATES}
            onSelect={(value) => onFieldChange('state', value)}
            error={touched.state ? errors.state : undefined}
          />
        </AppView>
        <AppView flex={1} marginRight={12}>
          <AppInput
            value={formData.zipCode}
            onChangeText={(value) => onFieldChange('zipCode', value)}
            placeholder="Zip Code"
            keyboardType="numeric"
            isValid={!errors.zipCode || !touched.zipCode}
            errorMessage={touched.zipCode ? errors.zipCode : undefined}
            onBlur={() => onBlur('zipCode')}
          />
        </AppView>
        <AppView flex={1}>
          <DropdownField
            label=""
            value={formData.country}
            placeholder="Country"
            options={COUNTRIES}
            onSelect={(value) => onFieldChange('country', value)}
            error={touched.country ? errors.country : undefined}
          />
        </AppView>
      </AppView>
    </AppView>
  );
};
