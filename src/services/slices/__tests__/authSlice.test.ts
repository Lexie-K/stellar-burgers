import {
  authReducer,
  checkAuth,
  registerUser,
  loginUser,
  updateUser,
  logoutUser,
  forgotPassword,
  resetPassword,
  AuthState
} from '../authSlice';
import * as api from '@api';
import * as cookieUtils from '../../../utils/cookie';
import * as tokenUtils from '../../helpers/getRawToken';
import { configureStore } from '@reduxjs/toolkit';

type TUser = { email: string; name: string };
type TAuthResponse = {
  user: TUser;
  accessToken: string;
  refreshToken: string;
  success: boolean;
};

type TRegisterData = { name: string; email: string; password: string };
type TLoginData = { email: string; password: string };
type TEmailData = { email: string };
type TResetData = { password: string; token: string };
type TUpdateData = Partial<TRegisterData>;

jest.mock('@api');
jest.mock('../../../utils/cookie');
jest.mock('../../helpers/getRawToken');

const mockGetUserApi = api.getUserApi as jest.MockedFunction<
  typeof api.getUserApi
>;
const mockRegisterUserApi = api.registerUserApi as jest.MockedFunction<
  typeof api.registerUserApi
>;
const mockLoginUserApi = api.loginUserApi as jest.MockedFunction<
  typeof api.loginUserApi
>;
const mockUpdateUserApi = api.updateUserApi as jest.MockedFunction<
  typeof api.updateUserApi
>;
const mockLogoutApi = api.logoutApi as jest.MockedFunction<
  typeof api.logoutApi
>;
const mockForgotPasswordApi = api.forgotPasswordApi as jest.MockedFunction<
  typeof api.forgotPasswordApi
>;
const mockResetPasswordApi = api.resetPasswordApi as jest.MockedFunction<
  typeof api.resetPasswordApi
>;
const mockGetRawToken = tokenUtils.getRawToken as jest.MockedFunction<
  typeof tokenUtils.getRawToken
>;
const mockDeleteCookie = cookieUtils.deleteCookie as jest.MockedFunction<
  typeof cookieUtils.deleteCookie
>;

const mockUser: TUser = { email: 'test@user.com', name: 'User' };
const mockInitialState: AuthState = {
  user: null,
  isAuth: false,
  authChecked: false,
  isLoading: false,
  error: null
};

const setupStore = (initialState: AuthState = mockInitialState) =>
  configureStore({
    reducer: {
      auth: authReducer
    },
    preloadedState: {
      auth: initialState
    }
  });

type AppStore = ReturnType<typeof setupStore>;
type AppDispatch = AppStore['dispatch'];

beforeAll(() => {
  const localStorageMock = (() => {
    let store: Record<string, string> = {};
    return {
      getItem: jest.fn((key: string) => store[key] || null),
      setItem: jest.fn((key: string, value: string) => {
        store[key] = value.toString();
      }),
      removeItem: jest.fn((key: string) => {
        delete store[key];
      }),
      clear: jest.fn(() => {
        store = {};
      }),
      key: jest.fn(),
      length: 0
    };
  })();
  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock
  });
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe('AuthSlice Reducer', () => {
  const defaultState = mockInitialState;

  it('should return the initial state', () => {
    expect(authReducer(undefined, { type: '@@INIT' })).toEqual(defaultState);
  });

  describe('checkAuth', () => {
    it('should handle pending', () => {
      const action = checkAuth.pending('requestId');
      const newState = authReducer(defaultState, action);

      expect(newState).toEqual({
        ...defaultState,
        authChecked: false,
        isLoading: true
      });
    });

    it('should handle fulfilled', () => {
      const action = checkAuth.fulfilled(mockUser, 'requestId');
      const newState = authReducer(
        { ...defaultState, isLoading: true },
        action
      );

      expect(newState).toEqual({
        ...defaultState,
        user: mockUser,
        isAuth: true,
        authChecked: true,
        isLoading: false
      });
    });

    it('should handle rejected', () => {
      const errorPayload = 'Auth failed';

      const action = checkAuth.rejected(
        new Error('Error'),
        'requestId',
        undefined,
        errorPayload
      );

      const newState = authReducer(
        { ...defaultState, isLoading: true },
        action
      );

      expect(newState).toEqual({
        ...defaultState,
        authChecked: true,
        error: errorPayload,
        isLoading: false
      });
    });
  });

  describe('registerUser', () => {
    const regArg: TRegisterData = {
      name: 'Alexa',
      email: 'alexa_test@test.com',
      password: 'test-password'
    };

    it('should handle pending', () => {
      const action = registerUser.pending('requestId', regArg);
      const newState = authReducer(defaultState, action);
      expect(newState).toEqual({ ...defaultState, isLoading: true });
    });

    it('should handle fulfilled', () => {
      const action = registerUser.fulfilled(mockUser, 'requestId', regArg);
      const newState = authReducer(
        { ...defaultState, isLoading: true },
        action
      );
      expect(newState).toEqual({
        ...defaultState,
        user: mockUser,
        isAuth: true,
        isLoading: false
      });
    });

    it('should handle rejected', () => {
      const errorPayload = 'Reg failed';
      const action = registerUser.rejected(
        new Error('Error'),
        'requestId',
        regArg,
        errorPayload
      );
      const newState = authReducer(
        { ...defaultState, isLoading: true },
        action
      );
      expect(newState).toEqual({
        ...defaultState,
        error: errorPayload,
        isLoading: false
      });
    });
  });

  describe('loginUser', () => {
    const loginArg: TLoginData = {
      email: 'user@test.com',
      password: 'test-password'
    };
    const mockLoginPayload: TAuthResponse = {
      user: mockUser,
      accessToken: 'Bearer mock-access-token',
      refreshToken: 'mock-refresh-token',
      success: true
    };
    const rawToken = 'mock-access-token';

    it('should handle pending', () => {
      const action = loginUser.pending('requestId', loginArg);
      const newState = authReducer(defaultState, action);
      expect(newState).toEqual({ ...defaultState, isLoading: true });
    });

    it('should handle fulfilled', () => {
      mockGetRawToken.mockReturnValue(rawToken);

      const action = loginUser.fulfilled(
        mockLoginPayload,
        'requestId',
        loginArg
      );
      const newState = authReducer(
        { ...defaultState, isLoading: true },
        action
      );

      expect(newState.isLoading).toBe(false);
      expect(newState.isAuth).toBe(true);
      expect(newState.user).toEqual(mockUser);
    });

    it('should handle rejected', () => {
      const errorPayload = 'Login failed';
      const action = loginUser.rejected(
        new Error('Error'),
        'requestId',
        loginArg,
        errorPayload
      );
      const newState = authReducer(
        { ...defaultState, isLoading: true },
        action
      );
      expect(newState).toEqual({
        ...defaultState,
        error: errorPayload,
        isLoading: false
      });
    });
  });

  describe('updateUser', () => {
    const updateArg: TUpdateData = { name: 'New User' };

    it('should handle pending', () => {
      const action = updateUser.pending('requestId', updateArg);
      const newState = authReducer(defaultState, action);
      expect(newState).toEqual({ ...defaultState, isLoading: true });
    });

    it('should handle fulfilled', () => {
      const updatedUser = { ...mockUser, name: 'New User' };
      const action = updateUser.fulfilled(updatedUser, 'requestId', updateArg);
      const newState = authReducer(
        { ...defaultState, isLoading: true, isAuth: true, user: mockUser },
        action
      );
      expect(newState).toEqual({
        ...defaultState,
        user: updatedUser,
        isAuth: true,
        isLoading: false
      });
    });

    it('should handle rejected', () => {
      const errorPayload = 'Update failed';
      const action = updateUser.rejected(
        new Error('Error'),
        'requestId',
        updateArg,
        errorPayload
      );
      const newState = authReducer(
        { ...defaultState, isLoading: true },
        action
      );
      expect(newState).toEqual({
        ...defaultState,
        error: errorPayload,
        isLoading: false
      });
    });
  });

  describe('logoutUser', () => {
    it('should handle pending', () => {
      const action = logoutUser.pending('requestId');
      const newState = authReducer(defaultState, action);
      expect(newState).toEqual({ ...defaultState, isLoading: true });
    });

    it('should handle fulfilled', () => {
      const stateBefore = {
        ...defaultState,
        isAuth: true,
        user: mockUser,
        isLoading: true
      };
      const action = logoutUser.fulfilled(undefined, 'requestId');
      const newState = authReducer(stateBefore, action);

      expect(newState).toEqual({
        ...defaultState,
        isLoading: false,
        user: null,
        isAuth: false
      });
    });

    it('should handle rejected', () => {
      const errorPayload = 'Logout failed';
      const stateBefore = {
        ...defaultState,
        isAuth: true,
        user: mockUser,
        isLoading: true
      };
      const action = logoutUser.rejected(
        new Error('Error'),
        'requestId',
        undefined,
        errorPayload
      );
      const newState = authReducer(stateBefore, action);

      expect(newState).toEqual({
        ...defaultState,
        error: errorPayload,
        isLoading: false,
        user: null,
        isAuth: false
      });
    });
  });

  describe('forgotPassword', () => {
    const forgotArg: TEmailData = { email: 'test@test.com' };

    it('should handle pending', () => {
      const action = forgotPassword.pending('requestId', forgotArg);
      const newState = authReducer(defaultState, action);
      expect(newState).toEqual({ ...defaultState, isLoading: true });
    });
    it('should handle fulfilled', () => {
      const action = forgotPassword.fulfilled(
        undefined,
        'requestId',
        forgotArg
      );
      const newState = authReducer(
        { ...defaultState, isLoading: true },
        action
      );
      expect(newState).toEqual({ ...defaultState, isLoading: false });
    });
    it('should handle rejected', () => {
      const errorPayload = 'Email not found';
      const action = forgotPassword.rejected(
        new Error('Error'),
        'requestId',
        forgotArg,
        errorPayload
      );
      const newState = authReducer(
        { ...defaultState, isLoading: true },
        action
      );
      expect(newState).toEqual({
        ...defaultState,
        error: errorPayload,
        isLoading: false
      });
    });
  });

  describe('resetPassword', () => {
    const resetArg: TResetData = {
      password: 'new-test-password',
      token: 'reset-token'
    };

    it('should handle pending', () => {
      const action = resetPassword.pending('requestId', resetArg);
      const newState = authReducer(defaultState, action);
      expect(newState).toEqual({ ...defaultState, isLoading: true });
    });
    it('should handle fulfilled', () => {
      const action = resetPassword.fulfilled(undefined, 'requestId', resetArg);
      const newState = authReducer(
        { ...defaultState, isLoading: true },
        action
      );
      expect(newState).toEqual({ ...defaultState, isLoading: false });
    });
    it('should handle rejected', () => {
      const errorPayload = 'Invalid token';
      const action = resetPassword.rejected(
        new Error('Error'),
        'requestId',
        resetArg,
        errorPayload
      );
      const newState = authReducer(
        { ...defaultState, isLoading: true },
        action
      );
      expect(newState).toEqual({
        ...defaultState,
        error: errorPayload,
        isLoading: false
      });
    });
  });
});

describe('AuthSlice Async Thunks', () => {
  let store: AppStore;
  let dispatch: AppDispatch;

  beforeEach(() => {
    store = setupStore();
    dispatch = store.dispatch;
    jest.clearAllMocks();
  });

  describe('checkAuth thunk', () => {
    it('should succeed and set user on success', async () => {
      mockGetUserApi.mockResolvedValue({
        success: true,
        user: mockUser
      });

      await dispatch(checkAuth());

      expect(mockGetUserApi).toHaveBeenCalledTimes(1);
      expect(store.getState().auth.isAuth).toBe(true);
      expect(store.getState().auth.user).toEqual(mockUser);
    });

    it('should reject, clear tokens, and set authChecked on failure', async () => {
      const errorMessage = 'jwt expired';
      mockGetUserApi.mockRejectedValue(new Error(errorMessage));

      await dispatch(checkAuth());

      expect(mockGetUserApi).toHaveBeenCalledTimes(1);
      expect(localStorage.removeItem).toHaveBeenCalledWith('refreshToken');
      expect(mockDeleteCookie).toHaveBeenCalledWith('accessToken');

      expect(store.getState().auth.isAuth).toBe(false);
      expect(store.getState().auth.authChecked).toBe(true);
      expect(store.getState().auth.error).toBe(errorMessage);
    });
  });

  describe('loginUser thunk', () => {
    const loginData = { email: 'user@test.com', password: 'test-password' };
    const mockAuthResponse: TAuthResponse = {
      user: mockUser,
      accessToken: 'Bearer mock-access-token',
      refreshToken: 'mock-refresh-token',
      success: true
    };

    it('should call login API and dispatch fulfilled on success', async () => {
      mockLoginUserApi.mockResolvedValue(mockAuthResponse);

      await dispatch(loginUser(loginData));

      expect(mockLoginUserApi).toHaveBeenCalledWith(loginData);
      expect(store.getState().auth.isAuth).toBe(true);
      expect(store.getState().auth.user).toEqual(mockUser);
    });

    it('should dispatch rejected on API failure', async () => {
      const errorMessage = 'Unauthorized';
      mockLoginUserApi.mockRejectedValue(new Error(errorMessage));

      await dispatch(loginUser(loginData));

      expect(mockLoginUserApi).toHaveBeenCalledTimes(1);
      expect(store.getState().auth.isAuth).toBe(false);
      expect(store.getState().auth.error).toBe(errorMessage);
    });
  });

  describe('registerUser thunk', () => {
    const registrationData = {
      name: 'New User',
      email: 'new@user.com',
      password: 'test-password'
    };

    it('should call register then getUser API and succeed', async () => {
      mockRegisterUserApi.mockResolvedValue({
        success: true,
        user: mockUser,
        refreshToken: '',
        accessToken: ''
      });
      mockGetUserApi.mockResolvedValue({
        success: true,
        user: mockUser
      });

      await dispatch(registerUser(registrationData));

      expect(mockRegisterUserApi).toHaveBeenCalledWith(registrationData);
      expect(mockGetUserApi).toHaveBeenCalledTimes(1);
      expect(store.getState().auth.isAuth).toBe(true);
      expect(store.getState().auth.user).toEqual(mockUser);
    });

    it('should reject if registration fails', async () => {
      const errorMessage = 'Registration failed.';
      mockRegisterUserApi.mockRejectedValue(new Error(errorMessage));

      await dispatch(registerUser(registrationData));

      expect(mockRegisterUserApi).toHaveBeenCalledWith(registrationData);
      expect(mockGetUserApi).not.toHaveBeenCalled();
      expect(store.getState().auth.isAuth).toBe(false);
      expect(store.getState().auth.error).toBe(errorMessage);
    });
  });

  describe('updateUser thunk', () => {
    const updateData = { name: 'Updated Name' };

    it('should call updateUser API and dispatch fulfilled', async () => {
      const updatedUser = { ...mockUser, ...updateData };
      mockUpdateUserApi.mockResolvedValue({
        success: true,
        user: updatedUser
      });

      store = setupStore({
        ...mockInitialState,
        isAuth: true,
        user: mockUser
      });
      dispatch = store.dispatch;

      await dispatch(updateUser(updateData));

      expect(mockUpdateUserApi).toHaveBeenCalledWith(updateData);
      expect(store.getState().auth.user).toEqual(updatedUser);
      expect(store.getState().auth.error).toBe(null);
    });

    it('should dispatch rejected on API failure', async () => {
      const errorMessage = 'Could not update';
      mockUpdateUserApi.mockRejectedValue(new Error(errorMessage));

      await dispatch(updateUser(updateData));

      expect(mockUpdateUserApi).toHaveBeenCalledTimes(1);
      expect(store.getState().auth.error).toBe(errorMessage);
    });
  });

  describe('logoutUser thunk', () => {
    it('should call logout API and clear tokens (finally block)', async () => {
      mockLogoutApi.mockResolvedValue({ success: true });

      store = setupStore({
        ...mockInitialState,
        isAuth: true,
        user: mockUser
      });
      dispatch = store.dispatch;

      await dispatch(logoutUser());

      expect(mockLogoutApi).toHaveBeenCalledTimes(1);
      expect(localStorage.removeItem).toHaveBeenCalledWith('refreshToken');
      expect(mockDeleteCookie).toHaveBeenCalledWith('accessToken');

      expect(store.getState().auth.isAuth).toBe(false);
      expect(store.getState().auth.user).toBe(null);
    });

    it('should still clear tokens even if logout API fails', async () => {
      const errorMessage = 'Server failed logout';
      mockLogoutApi.mockRejectedValue(new Error(errorMessage));

      await dispatch(logoutUser());

      expect(mockLogoutApi).toHaveBeenCalledTimes(1);
      expect(localStorage.removeItem).toHaveBeenCalledWith('refreshToken');
      expect(mockDeleteCookie).toHaveBeenCalledWith('accessToken');

      expect(store.getState().auth.isAuth).toBe(false);
      expect(store.getState().auth.user).toBe(null);
      expect(store.getState().auth.error).toBe(errorMessage);
    });
  });

  describe('forgotPassword thunk', () => {
    const emailData = { email: 'test@test.com' };

    it('should call forgotPassword API and dispatch fulfilled', async () => {
      mockForgotPasswordApi.mockResolvedValue({ success: true });

      await dispatch(forgotPassword(emailData));

      expect(mockForgotPasswordApi).toHaveBeenCalledWith(emailData);
      expect(store.getState().auth.error).toBe(null);
    });

    it('should dispatch rejected on API failure', async () => {
      const errorMessage = 'Email not found';
      mockForgotPasswordApi.mockRejectedValue(new Error(errorMessage));

      await dispatch(forgotPassword(emailData));

      expect(mockForgotPasswordApi).toHaveBeenCalledTimes(1);
      expect(store.getState().auth.error).toBe(errorMessage);
    });
  });

  describe('resetPassword thunk', () => {
    const passwordData = {
      password: 'new-test-password',
      token: 'reset-token'
    };

    it('should call resetPassword API and dispatch fulfilled', async () => {
      mockResetPasswordApi.mockResolvedValue({ success: true });

      await dispatch(resetPassword(passwordData));

      expect(mockResetPasswordApi).toHaveBeenCalledWith(passwordData);
      expect(store.getState().auth.error).toBe(null);
    });

    it('should dispatch rejected on API failure', async () => {
      const errorMessage = 'Invalid token';
      mockResetPasswordApi.mockRejectedValue(new Error(errorMessage));

      await dispatch(resetPassword(passwordData));

      expect(mockResetPasswordApi).toHaveBeenCalledTimes(1);
      expect(store.getState().auth.error).toBe(errorMessage);
    });
  });
});
