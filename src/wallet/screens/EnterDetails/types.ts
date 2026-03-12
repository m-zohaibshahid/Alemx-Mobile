export type FormData = {
  firstName: string;
  lastName: string;
  email: string;
  countryCode: string;
  phoneNumber: string;
  dateOfBirth: {
    year: string;
    month: string;
    day: string;
  };
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
};

export type FormErrors = {
  [K in keyof FormData]?: K extends 'dateOfBirth' ? string : string;
};
