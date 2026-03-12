import store, { rootReducer } from '@app/store/redux/store';

export type CoreReduxState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;

export type ThunkApiConfig<E = string> = {
  rejectValue: E;
  state: CoreReduxState;
  dispatch: AppDispatch;
};
