import { configureStore } from '@reduxjs/toolkit';
import {
  orderDetailsReducer,
  fetchOrderById,
  IngredientDetailState as OrderDetailState
} from '../orderDetailsSlice';
import * as api from '@api';
import { TOrder } from '@utils-types';

jest.mock('@api', () => ({
  getFeedsApi: jest.fn()
}));

const mockGetFeedsApi = api.getFeedsApi as jest.MockedFunction<
  typeof api.getFeedsApi
>;

const mockOrder = {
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
  number: 1000
} as TOrder;

const initialState = orderDetailsReducer(undefined, { type: '@@INIT' });

const createTestStore = (
  preloadedState: {
    orderDetails: OrderDetailState;
  } = { orderDetails: initialState }
) =>
  configureStore({
    reducer: { orderDetails: orderDetailsReducer },
    preloadedState
  });

type AppStore = ReturnType<typeof createTestStore>;
let store: AppStore;

describe('orderDetailsSlice Integration Tests', () => {
  beforeEach(() => {
    store = createTestStore();
    mockGetFeedsApi.mockClear();
  });

  describe('Reducer Initial State', () => {
    test('should return the initial state when store is created', () => {
      const state = store.getState().orderDetails;
      expect(state).toEqual(initialState);
    });
  });

  describe('fetchOrderById Thunk', () => {
    const orderNumber = '1000';

    test('should set isLoading to true when action is pending', () => {
      const newState = orderDetailsReducer(
        initialState,
        fetchOrderById.pending('requestId', orderNumber)
      );

      expect(newState.isLoading).toBe(true);
      expect(newState.error).toBeNull();
    });

    test('should set order and remove loading when API call is successful', async () => {
      mockGetFeedsApi.mockResolvedValue({
        success: true,
        orders: [mockOrder],
        total: 1500,
        totalToday: 1
      });

      await store.dispatch(fetchOrderById(orderNumber));

      const state = store.getState().orderDetails;

      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(state.order).toEqual(mockOrder);
      expect(mockGetFeedsApi).toHaveBeenCalledTimes(1);
    });

    test('should set error when order is not found in the feed', async () => {
      const nonMatchingOrderNumber = '11111';

      mockGetFeedsApi.mockResolvedValue({
        success: true,
        orders: [{ ...mockOrder, number: Number(nonMatchingOrderNumber) }],
        total: 1,
        totalToday: 1
      });

      await store.dispatch(fetchOrderById(orderNumber));

      const state = store.getState().orderDetails;

      expect(state.isLoading).toBe(false);
      expect(state.order).toBeNull();
      expect(state.error).toBe('Order not found');
      expect(mockGetFeedsApi).toHaveBeenCalledTimes(1);
    });

    test('should set error when API throws an exception', async () => {
      const networkError = new Error('Network Error');
      mockGetFeedsApi.mockRejectedValue(networkError);

      await store.dispatch(fetchOrderById(orderNumber));

      const state = store.getState().orderDetails;

      expect(state.isLoading).toBe(false);
      expect(state.order).toBeNull();
      expect(state.error).toBe(networkError.message);
    });

    test('should set "Unknown error!" when non-Error object is thrown', async () => {
      mockGetFeedsApi.mockRejectedValue('Some error');

      await store.dispatch(fetchOrderById(orderNumber));

      const state = store.getState().orderDetails;

      expect(state.isLoading).toBe(false);
      expect(state.error).toBe('Unknown error!');
    });
  });
});
