import React, { FC, useState, useCallback, useMemo, useEffect } from 'react';
import {
  AppScreen,
  AppView
} from '@app/wallet/common/components';
import { AppButton } from '@app/wallet/common/components/AppButton/AppButton';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import { WalletRoute } from '@app/wallet/navigation/constants';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { createStrigaUser } from '@app/wallet/WalletApi';
import { getAccessToken } from 'lib/utils/user';
import { FormData, FormErrors } from './types';
import useUser from 'store/user';
import {
  PersonalInfoFields,
  DateOfBirthField,
  PhoneNumberField,
  AddressFields,
  LocationFields
} from './components';

const EnterDetailsScreenComponent: FC = () => {
  const { navigate } = useNavigation<NavigationProp<WalletParamList>>();
  const { showError, showSuccess } = useAppToast();
  const user = useUser(state => state.user);
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    countryCode: '',
    phoneNumber: '',
    dateOfBirth: {
      year: '',
      month: '',
      day: '',
    },
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormData, boolean>>>({});
  const [isLoading, setIsLoading] = useState(false);

  // Prefill email from user store (from login/register) when component mounts
  useEffect(() => {
    if (user?.email && !formData.email) {
      console.log('📧 Prefilling email from user store:', user.email);
      setFormData(prev => ({
        ...prev,
        email: user.email
      }));
    }
  }, [user?.email]);

  const validateField = useCallback((name: keyof FormData, value: any) => {
    let error = '';

    switch (name) {
      case 'firstName':
        if (!value.trim()) {
          error = 'First name is required';
        } else if (value.trim().length < 2) {
          error = 'First name must be at least 2 characters';
        }
        break;
      case 'lastName':
        if (!value.trim()) {
          error = 'Last name is required';
        } else if (value.trim().length < 2) {
          error = 'Last name must be at least 2 characters';
        }
        break;
      case 'email':
        if (!value.trim()) {
          error = 'Email is required';
        } else {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value.trim())) {
            error = 'Please enter a valid email address';
          }
        }
        break;
      case 'dateOfBirth':
        const dob = value as { year: string; month: string; day: string };
        if (!dob.year || !dob.month || !dob.day) {
          error = 'Date of birth is required';
        } else {
          const year = parseInt(dob.year, 10);
          const month = parseInt(dob.month, 10);
          const day = parseInt(dob.day, 10);
          const currentYear = new Date().getFullYear();
          const minYear = currentYear - 120;

          if (year < minYear || year > currentYear) {
            error = 'Please enter a valid year';
          } else if (month < 1 || month > 12) {
            error = 'Please enter a valid month (1-12)';
          } else if (day < 1 || day > 31) {
            error = 'Please enter a valid day (1-31)';
          } else {
            const date = new Date(year, month - 1, day);
            if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
              error = 'Please enter a valid date';
            } else if (year > currentYear - 18) {
              error = 'You must be at least 18 years old';
            }
          }
        }
        break;
      case 'countryCode':
        if (!value) {
          error = 'Country code is required';
        }
        break;
      case 'phoneNumber':
        if (!value.trim()) {
          error = 'Phone number is required';
        } else {
          const digitsOnly = value.replace(/\D/g, '');
          const cleanedDigits = formData.countryCode === '+92' && digitsOnly.startsWith('0')
            ? digitsOnly.substring(1)
            : digitsOnly;
          if (formData.countryCode === '+92') {
            if (cleanedDigits.length !== 10) {
              error = 'Please enter a valid Pakistan phone number (10 digits)';
            } else if (!cleanedDigits.startsWith('3')) {
              error = 'Pakistan phone number must start with 3';
            }
          } else if (formData.countryCode) {
            if (!/^\d{9,13}$/.test(cleanedDigits)) {
              error = 'Please enter a valid phone number (9-13 digits)';
            }
          } else {
            if (!/^\d{9,13}$/.test(cleanedDigits)) {
              error = 'Please enter a valid phone number (9-13 digits)';
            }
          }
        }
        break;
      case 'addressLine1':
        if (!value.trim()) {
          error = 'Address is required';
        }
        break;
      case 'city':
        if (!value.trim()) {
          error = 'City is required';
        }
        break;
      case 'state':
        if (!value) {
          error = 'State is required';
        }
        break;
      case 'zipCode':
        if (!value.trim()) {
          error = 'Zip code is required';
        } else {
          const zipCode = value.trim();
          if (formData.country === 'PK') {
            if (!/^\d{5}$/.test(zipCode)) {
              error = 'Please enter a valid Pakistan postal code (5 digits)';
            }
          } else {
            if (!/^\d{5,10}$/.test(zipCode)) {
              error = 'Please enter a valid zip code (5-10 digits)';
            }
          }
        }
        break;
      case 'country':
        if (!value) {
          error = 'Country is required';
        }
        break;
    }

    return error;
  }, []);

  const formatPhoneNumber = useCallback((value: string, countryCode: string) => {
    const digitsOnly = value.replace(/\D/g, '');
    if (countryCode === '+92') {
      const cleaned = digitsOnly.replace(/^0+/, '');
      if (cleaned.length <= 3) {
        return cleaned;
      } else if (cleaned.length <= 10) {
        return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
      } else {
        return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 10)}`;
      }
    }
    return digitsOnly;
  }, []);

  const handleFieldChange = useCallback((name: keyof FormData, value: string | { year: string; month: string; day: string }) => {
    let processedValue: any = value;
    if (name === 'phoneNumber') {
      const currentCountryCode = formData.countryCode;
      if (currentCountryCode === '+92') {
        processedValue = formatPhoneNumber(value as string, currentCountryCode);
      } else {
        processedValue = (value as string).replace(/\D/g, '');
      }
    } else if (name === 'countryCode') {
      processedValue = value;
      if (formData.phoneNumber) {
        const currentPhone = formData.phoneNumber.replace(/\D/g, '');
        const formattedPhone = value === '+92'
          ? formatPhoneNumber(currentPhone, value as string)
          : currentPhone;
        setFormData(prev => ({
          ...prev,
          [name]: processedValue,
          phoneNumber: formattedPhone
        }));
        setTouched(prev => ({ ...prev, [name]: true, phoneNumber: true }));
        const countryCodeError = validateField(name, processedValue);
        const phoneError = validateField('phoneNumber', formattedPhone);
        setErrors(prev => ({
          ...prev,
          [name]: countryCodeError,
          phoneNumber: phoneError
        }));
        return;
      }
    } else if (name === 'dateOfBirth') {
      const dobValue = value as { year: string; month: string; day: string };
      setFormData(prev => ({
        ...prev,
        dateOfBirth: dobValue
      }));
      setTouched(prev => ({ ...prev, dateOfBirth: true }));
      const error = validateField('dateOfBirth', dobValue);
      setErrors(prev => ({ ...prev, dateOfBirth: error }));
      return;
    }
    setFormData(prev => ({ ...prev, [name]: processedValue }));
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, processedValue);
    setErrors(prev => ({ ...prev, [name]: error }));
  }, [validateField, formatPhoneNumber, formData]);

  const validateForm = useCallback(() => {
    const newErrors: FormErrors = {};
    let isValid = true;

    (Object.keys(formData) as Array<keyof FormData>).forEach((key) => {
      if (key === 'dateOfBirth') {
        const error = validateField(key, formData[key]);
        if (error) {
          newErrors[key] = error;
          isValid = false;
        }
      } else {
        const error = validateField(key, formData[key] as string);
        if (error) {
          newErrors[key] = error;
          isValid = false;
        }
      }
    });

    setErrors(newErrors);
    setTouched(
      Object.keys(formData).reduce(
        (acc, key) => ({ ...acc, [key]: true }),
        {} as Partial<Record<keyof FormData, boolean>>
      )
    );

    return isValid;
  }, [formData, validateField]);

  const handleContinue = useCallback(async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Check if user is authenticated
      const accessToken = getAccessToken();
      console.log(' Access token check:', accessToken ? 'Token exists' : 'Token not found');

      if (!accessToken) {
        showError('Authentication required. Please log in and try again.');
        setIsLoading(false);
        return;
      }

      if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.email.trim() ||
        !formData.countryCode || !formData.phoneNumber.trim() ||
        !formData.dateOfBirth.year || !formData.dateOfBirth.month || !formData.dateOfBirth.day ||
        !formData.addressLine1.trim() || !formData.city.trim() || !formData.state ||
        !formData.zipCode.trim() || !formData.country) {
        showError('Please fill in all required fields');
        setIsLoading(false);
        return;
      }

      const cleanPhoneNumber = formData.phoneNumber.replace(/\D/g, '');
      const finalPhoneNumber = formData.countryCode === '+92' && cleanPhoneNumber.startsWith('0')
        ? cleanPhoneNumber.substring(1)
        : cleanPhoneNumber;
      if (!finalPhoneNumber || finalPhoneNumber.length === 0) {
        showError('Please enter a valid phone number');
        setIsLoading(false);
        return;
      }

      const year = parseInt(formData.dateOfBirth.year, 10);
      const month = parseInt(formData.dateOfBirth.month, 10);
      const day = parseInt(formData.dateOfBirth.day, 10);
      if (isNaN(year) || isNaN(month) || isNaN(day)) {
        showError('Please enter a valid date of birth');
        setIsLoading(false);
        return;
      }

      const addressLine2 = formData.addressLine2.trim();

      const strigaUserData: {
        firstName: string;
        lastName: string;
        email: string;
        mobile: {
          countryCode: string;
          number: string;
        };
        dateOfBirth: {
          year: number;
          month: number;
          day: number;
        };
        address: {
          addressLine1: string;
          addressLine2?: string;
          city: string;
          state: string;
          postalCode: string;
          country: string;
        };
      } = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        mobile: {
          countryCode: formData.countryCode,
          number: finalPhoneNumber,
        },
        dateOfBirth: {
          year: year,
          month: month,
          day: day,
        },
        address: {
          addressLine1: formData.addressLine1.trim(),
          ...(addressLine2 ? { addressLine2: addressLine2 } : {}),
          city: formData.city.trim(),
          state: formData.state,
          postalCode: formData.zipCode.trim(),
          country: formData.country,
        },
      };

      console.log('🚀 ~ handleContinue ~ strigaUserData:', JSON.stringify(strigaUserData, null, 2));

      const response = await createStrigaUser(strigaUserData);

      if (response?.success !== false) {
        showSuccess('User details saved successfully');
        navigate(WalletRoute.OTPVerification, {
          phoneNumber: formData.phoneNumber,
          countryCode: formData.countryCode,
          email: formData.email
        });
      } else {
        showError(response?.message || 'Failed to create user. Please try again.');
      }
    } catch (error: any) {
      console.error('❌ Error creating Striga user:', {
        error,
        message: error?.message,
        response: error?.response,
        status: error?.response?.status,
        data: error?.response?.data,
        fullError: JSON.stringify(error, null, 2)
      });

      let errorMessage = 'Failed to create user. Please try again.';

      if (error?.response?.data) {
        const errorData = error.response.data;

        // Handle TokenNotFound error specifically
        if (errorData.error === 'TokenNotFound' || errorData.message === 'TokenNotFound') {
          errorMessage = 'Authentication required. Please log in and try again.';
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (Array.isArray(errorData)) {
          errorMessage = errorData.map((err: any) =>
            err.message || err.msg || JSON.stringify(err)
          ).join(', ');
        } else if (typeof errorData === 'object') {
          const firstKey = Object.keys(errorData)[0];
          if (firstKey) {
            errorMessage = `${firstKey}: ${errorData[firstKey]}`;
          }
        }
      } else if (error?.message) {
        errorMessage = error.message;
      }

      console.error('📋 Error message to display:', errorMessage);
      showError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [validateForm, navigate, formData, showError, showSuccess]);

  const isFormValid = useMemo(() => {
    const requiredFields: Array<keyof FormData> = [
      'firstName', 'lastName', 'email', 'countryCode', 'phoneNumber', 'dateOfBirth',
      'addressLine1', 'city', 'state', 'zipCode', 'country'
    ];
    const hasNoErrors = requiredFields.every(field => !errors[field]);
    const allRequiredFieldsFilled = requiredFields.every(field => {
      if (field === 'dateOfBirth') {
        const dob = formData.dateOfBirth;
        return dob.year && dob.month && dob.day;
      }
      const value = formData[field];
      return value && (typeof value === 'string' ? value.trim() !== '' : true);
    });
    return hasNoErrors && allRequiredFieldsFilled;
  }, [errors, formData]);

  const handleBlur = useCallback((field: keyof FormData) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  }, []);

  return (
    <AppScreen title="Enter details">
      <AppView flex={1} paddingTop={20}>
        <PersonalInfoFields
          formData={formData}
          errors={errors}
          touched={touched}
          onFieldChange={handleFieldChange}
          onBlur={handleBlur}
        />

        <DateOfBirthField
          formData={formData}
          errors={errors}
          touched={touched}
          onFieldChange={handleFieldChange}
          onBlur={handleBlur}
        />

        <PhoneNumberField
          formData={formData}
          errors={errors}
          touched={touched}
          onFieldChange={handleFieldChange}
          onBlur={handleBlur}
        />

        <AddressFields
          formData={formData}
          errors={errors}
          touched={touched}
          onFieldChange={handleFieldChange}
          onBlur={handleBlur}
        />

        <LocationFields
          formData={formData}
          errors={errors}
          touched={touched}
          onFieldChange={handleFieldChange}
          onBlur={handleBlur}
        />

        <AppView marginTop={20} marginBottom={40}>
          <AppButton
            title={isLoading ? "Creating..." : "Continue"}
            onPress={handleContinue}
            disabled={!isFormValid || isLoading}
            type="primary"
          />
        </AppView>
      </AppView>
    </AppScreen>
  );
};

EnterDetailsScreenComponent.displayName = 'EnterDetailsScreen';

export const EnterDetailsScreen = EnterDetailsScreenComponent;
