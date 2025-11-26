import { configureStore } from '@reduxjs/toolkit';
import {
  userOrdersReducer,
  fetchUserOrders,
  TUserOrdersState
} from '../userOrdersSlice';
import { getOrdersApi } from '@api';
import { TOrder } from '@utils-types';

jest.mock('@api', () => ({
  getOrdersApi: jest.fn()
}));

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

const initialState = userOrdersReducer(undefined, { type: '@@INIT' });

const createTestStore = (
  preloadedState: {
    userOrders: TUserOrdersState;
  } = { userOrders: initialState }
) =>
  configureStore({
    reducer: {
      userOrders: userOrdersReducer
    },
    preloadedState
  });

type AppStore = ReturnType<typeof createTestStore>;
type RootState = ReturnType<AppStore['getState']>;

let store: AppStore;

describe('userOrdersSlice Integration Tests', () => {
  beforeEach(() => {
    store = createTestStore();
    mockGetOrdersApi.mockClear();
  });

  describe('Reducer Initial State', () => {
    test('should return the initial state when store is created', () => {
      const state = store.getState().userOrders;
      expect(state).toEqual(initialState);
    });
  });

  describe('fetchUserOrders Thunk', () => {
    test('should set isLoading to true and clear existing state when pending', () => {
      const stateWithOldData: TUserOrdersState = {
        orders: mockOrders,
        error: 'Old Error',
        isLoading: false
      };

      const newState = userOrdersReducer(
        stateWithOldData,
        fetchUserOrders.pending('requestId', undefined)
      );

      expect(newState.isLoading).toBe(true);
      expect(newState.error).toBeNull();
      expect(newState.orders).toEqual([]);
    });

    test('should load orders correctly when API call is successful', async () => {
      mockGetOrdersApi.mockResolvedValue(mockOrders);

      await store.dispatch(fetchUserOrders());

      const state = store.getState().userOrders;

      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(state.orders).toEqual(mockOrders);
      expect(mockGetOrdersApi).toHaveBeenCalledTimes(1);
    });

    test('should set error message when API throws an Error', async () => {
      const networkError = new Error('Failed to fetch user orders');
      mockGetOrdersApi.mockRejectedValue(networkError);

      await store.dispatch(fetchUserOrders());

      const state = store.getState().userOrders;

      expect(state.isLoading).toBe(false);
      expect(state.orders).toEqual([]);
      expect(state.error).toBe('Failed to fetch user orders');
    });

    test('should set "Unknown error!" when non-Error object is thrown', async () => {
      mockGetOrdersApi.mockRejectedValue('Some error');

      await store.dispatch(fetchUserOrders());

      const state = store.getState().userOrders;

      expect(state.isLoading).toBe(false);
      expect(state.error).toBe('Unknown error!');
      expect(state.orders).toEqual([]);
    });
  });
});
