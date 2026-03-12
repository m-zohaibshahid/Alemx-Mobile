import { create } from 'zustand';
import type { User } from 'types/base/User';

type UserState = {
  user: User | null;
  loggedIn: boolean;
};

type UserActions = {
  setUser: (user: User | null) => void;
  updateUserField: <K extends keyof User>(field: K, value: User[K]) => void;
};

type UserStore = UserState & UserActions;

const useUser = create<UserStore>()(set => ({
  user: null,
  loggedIn: false,

  setUser: userData =>
    set(() => ({
      user: userData,
      loggedIn: !!userData,
    })),

  updateUserField: (field, value) =>
    set(state => ({
      user: state.user ? { ...state.user, [field]: value } : null,
    })),
}));

export default useUser;
