import React, { FC } from 'react';
import {
  AppView,
  AppText,
  AppInput,
  AppErrorText
} from '@app/wallet/common/components';
import { useAppTheme } from '@app/wallet/common/theme';
import { FormData, FormErrors } from '../types';

type DateOfBirthFieldProps = {
  formData: FormData;
  errors: FormErrors;
  touched: Partial<Record<keyof FormData, boolean>>;
  onFieldChange: (name: keyof FormData, value: string | { year: string; month: string; day: string }) => void;
  onBlur: (field: keyof FormData) => void;
};

export const DateOfBirthField: FC<DateOfBirthFieldProps> = ({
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
        Date of Birth
      </AppText>
      <AppView flexDirection="row" alignItems="flex-start" marginTop={0}>
        <AppView flex={1} marginRight={12}>
          <AppInput
            value={formData.dateOfBirth.day}
            onChangeText={(value) => {
              const updatedDob = { ...formData.dateOfBirth, day: value };
              onFieldChange('dateOfBirth', updatedDob);
            }}
            placeholder="DD"
            keyboardType="numeric"
            maxLength={2}
            isValid={!errors.dateOfBirth || !touched.dateOfBirth}
            errorMessage={undefined}
            onBlur={() => onBlur('dateOfBirth')}
          />
        </AppView>
        <AppView flex={1} marginRight={12}>
          <AppInput
            value={formData.dateOfBirth.month}
            onChangeText={(value) => {
              const updatedDob = { ...formData.dateOfBirth, month: value };
              onFieldChange('dateOfBirth', updatedDob);
            }}
            placeholder="MM"
            keyboardType="numeric"
            maxLength={2}
            isValid={!errors.dateOfBirth || !touched.dateOfBirth}
            errorMessage={undefined}
            onBlur={() => onBlur('dateOfBirth')}
          />
        </AppView>
        <AppView flex={1}>
          <AppInput
            value={formData.dateOfBirth.year}
            onChangeText={(value) => {
              const updatedDob = { ...formData.dateOfBirth, year: value };
              onFieldChange('dateOfBirth', updatedDob);
            }}
            placeholder="YYYY"
            keyboardType="numeric"
            maxLength={4}
            isValid={!errors.dateOfBirth || !touched.dateOfBirth}
            errorMessage={undefined}
            onBlur={() => onBlur('dateOfBirth')}
          />
        </AppView>
      </AppView>
      {touched.dateOfBirth && errors.dateOfBirth && (
        <AppView marginTop={4}>
          <AppErrorText>{errors.dateOfBirth}</AppErrorText>
        </AppView>
      )}
    </AppView>
  );
};
