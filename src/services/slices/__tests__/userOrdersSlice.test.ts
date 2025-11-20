import { configureStore } from '@reduxjs/toolkit';
import {
  userOrdersReducer,
  fetchUserOrders,
  TUserOrdersState
} from '../userOrdersSlice';
import { getOrdersApi } from '@api';
import { TOrder } from '@utils-types';

jest.mock('@api');
const mockGetOrdersApi = getOrdersApi as jest.MockedFunction<
  typeof getOrdersApi
>;

const mockOrders: TOrder[] = [
  {
    ingredients: [
      'Флюоресцентная булка R2-D3',
      'Биокотлета из марсианской Магнолии',
      'Хрустящие минеральные кольца',
      'Плоды Фалленианского дерева',
      'Кристаллы марсианских альфа-сахаридов',
      'Флюоресцентная булка R2-D3'
    ],
    _id: '23ey16756789456t456234',
    status: 'done',
    name: 'Флюоресцентный фалленианский минеральный альфа-сахаридный био-марсианский бургер',
    createdAt: '2025-10-26T13:50:15.048Z',
    updatedAt: '2025-10-26T13:50:16.201Z',
    number: 1000
  },
  {
    ingredients: [
      'Флюоресцентная булка R2-D3',
      'Биокотлета из марсианской Магнолии',
      'Плоды Фалленианского дерева',
      'Кристаллы марсианских альфа-сахаридов',
      'Флюоресцентная булка R2-D3'
    ],
    _id: '23ey16756789456t456235',
    status: 'done',
    name: 'Флюоресцентный фалленианский альфа-сахаридный био-марсианский бургер',
    createdAt: '2025-10-26T15:50:15.048Z',
    updatedAt: '2025-10-26T15:50:16.201Z',
    number: 1500
  }
];

const setupStore = (initialState?: Partial<TUserOrdersState>) => {
  const store = configureStore({
    reducer: {
      userOrders: userOrdersReducer
    },
    preloadedState: initialState
      ? { userOrders: initialState as TUserOrdersState }
      : undefined
  });
  return store;
};

type AppStore = ReturnType<typeof setupStore>;
type RootState = ReturnType<AppStore['getState']>;

describe('userOrdersSlice Integration Tests', () => {
  const getStore = (initialState?: Partial<TUserOrdersState>) =>
    setupStore(initialState);

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Reducer Initial State', () => {
    test('should return the initial state when store is created', () => {
      const store = getStore();
      const state = store.getState().userOrders;

      expect(state).toEqual({
        orders: [],
        isLoading: false,
        error: null
      });
    });
  });

  describe('fetchUserOrders Thunk', () => {
    test('should set isLoading to true and clear existing state when pending', () => {
      const store = getStore({
        orders: mockOrders,
        error: 'Old Error',
        isLoading: false
      });

      store.dispatch(fetchUserOrders.pending('requestId', undefined as any));

      const state = store.getState().userOrders;

      expect(state.isLoading).toBe(true);
      expect(state.error).toBeNull();
      expect(state.orders).toEqual([]);
    });

    test('should load orders correctly when API call is successful', async () => {
      const store = getStore();
      mockGetOrdersApi.mockResolvedValue(mockOrders);

      await store.dispatch(fetchUserOrders());

      const state = store.getState().userOrders;

      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(state.orders).toEqual(mockOrders);
      expect(mockGetOrdersApi).toHaveBeenCalledTimes(1);
    });

    test('should set error message when API throws an Error', async () => {
      const store = getStore();
      const networkError = new Error('Failed to fetch user orders');
      mockGetOrdersApi.mockRejectedValue(networkError);

      await store.dispatch(fetchUserOrders());

      const state = store.getState().userOrders;

      expect(state.isLoading).toBe(false);
      expect(state.orders).toEqual([]);
      expect(state.error).toBe('Failed to fetch user orders');
    });

    test('should set "Unknown error!" when non-Error object is thrown', async () => {
      const store = getStore();
      mockGetOrdersApi.mockRejectedValue('Some error');

      await store.dispatch(fetchUserOrders());

      const state = store.getState().userOrders;

      expect(state.isLoading).toBe(false);
      expect(state.error).toBe('Unknown error!');
      expect(state.orders).toEqual([]);
    });
  });
});
