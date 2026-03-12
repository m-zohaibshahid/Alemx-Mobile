import React, { FC } from 'react';
import {
  AppView,
  AppText,
  AppInput
} from '@app/wallet/common/components';
import { useAppTheme } from '@app/wallet/common/theme';
import { FormData, FormErrors } from '../types';

type PersonalInfoFieldsProps = {
  formData: FormData;
  errors: FormErrors;
  touched: Partial<Record<keyof FormData, boolean>>;
  onFieldChange: (name: keyof FormData, value: string | { year: string; month: string; day: string }) => void;
  onBlur: (field: keyof FormData) => void;
};

export const PersonalInfoFields: FC<PersonalInfoFieldsProps> = ({
  formData,
  errors,
  touched,
  onFieldChange,
  onBlur,
}) => {
  const { colors } = useAppTheme();

  return (
    <>
      <AppView marginBottom={20}>
        <AppText
          textStyle="regular_12_18"
          color={colors.inputLabelColor}
          marginBottom={4}>
          First name
        </AppText>
        <AppInput
          value={formData.firstName}
          onChangeText={(value) => onFieldChange('firstName', value)}
          placeholder="First Name"
          isValid={!errors.firstName || !touched.firstName}
          errorMessage={touched.firstName ? errors.firstName : undefined}
          onBlur={() => onBlur('firstName')}
        />
      </AppView>

      <AppView marginBottom={20}>
        <AppText
          textStyle="regular_12_18"
          color={colors.inputLabelColor}
          marginBottom={4}>
          Last name
        </AppText>
        <AppInput
          value={formData.lastName}
          onChangeText={(value) => onFieldChange('lastName', value)}
          placeholder="Last Name"
          isValid={!errors.lastName || !touched.lastName}
          errorMessage={touched.lastName ? errors.lastName : undefined}
          onBlur={() => onBlur('lastName')}
        />
      </AppView>

      <AppView marginBottom={20}>
        <AppText
          textStyle="regular_12_18"
          color={colors.inputLabelColor}
          marginBottom={4}>
          Email
        </AppText>
        <AppInput
          value={formData.email}
          onChangeText={(value) => onFieldChange('email', value)}
          placeholder="Email Address"
          keyboardType="email-address"
          autoCapitalize="none"
          editable={false}
          isValid={!errors.email || !touched.email}
          errorMessage={touched.email ? errors.email : undefined}
          onBlur={() => onBlur('email')}
        />
      </AppView>
    </>
  );
};
