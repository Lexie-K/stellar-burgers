import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import {
  configureStore,
  createAction,
  combineReducers
} from '@reduxjs/toolkit';
import { useAuth } from '../../components/hooks/useAuth';

export type TUser = {
  email: string;
  name: string;
};

export type AuthState = {
  user: TUser | null;
  isAuth: boolean;
  authChecked: boolean;
  isLoading: boolean;
};

const mockInitialAuthState = {
  user: null,
  isAuth: false,
  authChecked: false,
  isLoading: false
} satisfies AuthState;

type TSetAuthCheckedAction = {
  type: 'auth/setAuthChecked';
  payload: boolean;
};

type TLoginSuccessAction = {
  type: 'auth/loginSuccess';
  payload: TUser;
};

type TMockAuthActions =
  | TSetAuthCheckedAction
  | TLoginSuccessAction
  | { type: '@@INIT' };

const mockAuthReducer = (
  state: AuthState = mockInitialAuthState,
  action: TMockAuthActions
) => {
  switch (action.type) {
    case 'auth/setAuthChecked':
      return {
        ...state,
        authChecked: (action as TSetAuthCheckedAction).payload
      };
    case 'auth/loginSuccess':
      return {
        ...state,
        user: (action as TLoginSuccessAction).payload,
        isAuth: true
      };
    default:
      return state;
  }
};

const mockRootReducer = combineReducers({
  auth: mockAuthReducer
});

const createTestStore = (initialState?: any) =>
  configureStore({
    reducer: mockRootReducer,
    preloadedState: initialState
  });

const createWrapper = (store: ReturnType<typeof createTestStore>) =>
  function Wrapper({ children }: { children: React.ReactNode }) {
    return <Provider store={store}>{children}</Provider>;
  };

describe('useAuth', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
  });

  it('should return the initial auth state correctly', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(store)
    });

    expect(result.current.isAuth).toBe(false);
    expect(result.current.authChecked).toBe(false);
    expect(result.current.user).toBe(null);
  });

  it('should update state when a loginSuccess action is dispatched', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(store)
    });

    expect(result.current.isAuth).toBe(false);

    const loginSuccess = createAction<TUser>('auth/loginSuccess');
    const testUser: TUser = { email: 'test@user.com', name: 'Test User' };

    act(() => {
      store.dispatch(loginSuccess(testUser));
    });

    expect(result.current.isAuth).toBe(true);
    expect(result.current.user).toEqual(testUser);
  });

  it('should update authChecked state when relevant action is dispatched', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(store)
    });

    expect(result.current.authChecked).toBe(false);

    const setAuthChecked = createAction<boolean>('auth/setAuthChecked');

    act(() => {
      store.dispatch(setAuthChecked(true));
    });

    expect(result.current.authChecked).toBe(true);
  });
});
