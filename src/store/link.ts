import { create } from 'zustand';

type FieldLinkAuthState = {
  fieldLinkAuth: string;
};

type FieldLinkAuthActions = {
  setFieldLinkAuth: (value: string) => void;
  clearFieldLinkAuth: () => void;
};

type FieldLinkAuthStore = FieldLinkAuthState & FieldLinkAuthActions;

const useFieldLinkAuth = create<FieldLinkAuthStore>()(set => ({
  fieldLinkAuth: '',

  setFieldLinkAuth: value => set(() => ({ fieldLinkAuth: value })),

  clearFieldLinkAuth: () => set(() => ({ fieldLinkAuth: '' })),
}));

export default useFieldLinkAuth;
